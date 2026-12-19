"""仅监听本机。仅在用户点击发送时向其指定的服务提交本次提示词。"""
import argparse
import json
import mimetypes
import os
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib import error, parse, request

ROOT = Path(__file__).resolve().parent
STATIC = {"/": "index.html", "/index.html": "index.html", "/app.js": "app.js",
          "/styles.css": "styles.css", "/vendor/lucide.min.js": "vendor/lucide.min.js"}
LIMIT = 1024 * 1024


class NoRedirect(request.HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None


def build_request(config, prompt):
    url = str(config.get("url") or "").strip().rstrip("/")
    token = str(config.get("token") or "").strip()
    model = str(config.get("model") or "").strip()
    protocol = config.get("protocol") or "openai"
    if not url or not model or not prompt.strip():
        raise ValueError("请先填写服务地址、模型和要发送的内容。")
    parsed = parse.urlsplit(url)
    if not parsed.hostname or parsed.username or parsed.password or parsed.query or parsed.fragment:
        raise ValueError("请填写不含账号、查询参数和片段的服务地址。")
    if parsed.scheme != "https" and not (parsed.scheme == "http" and parsed.hostname in {"localhost", "127.0.0.1", "::1"}):
        raise ValueError("外部服务需用 HTTPS。仅本机可用 HTTP。")
    if any(c in url + token for c in "\r\n"):
        raise ValueError("地址或令牌格式不正确。")
    headers = {"Content-Type": "application/json", "Accept": "application/json"}
    msg = [{"role": "user", "content": prompt}]
    if protocol == "anthropic":
        suffix = "/messages"
        headers["anthropic-version"] = "2023-06-01"
        if token:
            headers["x-api-key"] = token
        body = {"model": model, "messages": msg, "max_tokens": 4096}
    elif protocol in ("openai", "responses"):
        suffix = "/responses" if protocol == "responses" else "/chat/completions"
        if token:
            headers["Authorization"] = "Bearer " + token
        body = {"model": model, "input": prompt} if protocol == "responses" else {"model": model, "messages": msg, "stream": False}
    else:
        raise ValueError("暂不支持这一协议。")
    if not url.endswith(suffix):
        url += ("" if parsed.path.strip("/") else "/v1") + suffix
    return request.Request(url, data=json.dumps(body, ensure_ascii=False).encode(), headers=headers)


def chat(data):
    config = data.get("config") or {}
    if not isinstance(config, dict) or not isinstance(data.get("prompt"), str):
        raise ValueError("请检查请求格式。")
    if not config.get("url") and not config.get("token") and not config.get("model"):
        config = dict(url=os.getenv("AI_BASE_URL"), model=os.getenv("AI_MODEL"),
                      token=os.getenv("AI_API_KEY"), protocol=os.getenv("AI_PROTOCOL"))
    outbound = build_request(config, data["prompt"])
    with request.build_opener(NoRedirect()).open(outbound, timeout=120) as reply:
        result = json.loads(reply.read(8 * LIMIT))
    if not isinstance(result, dict):
        raise ValueError("服务返回了无法识别的格式。")
    text = result.get("output_text")
    if result.get("choices"):
        text = result["choices"][0]["message"]["content"]
    if result.get("content"):
        text = "\n".join(p.get("text", "") for p in result["content"] if isinstance(p, dict))
    if not text and result.get("output"):
        text = "\n".join(p.get("text", "") for item in result["output"] for p in item.get("content", []))
    if not isinstance(text, str) or not text.strip():
        raise ValueError("服务没有返回文本。请核对接口协议和模型。")
    return text


class LocalApp(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def send_bytes(self, status, data, mime):
        self.send_response(status)
        self.send_header("Content-Type", mime)
        self.send_header("Content-Length", str(len(data)))
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Content-Security-Policy", "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; frame-ancestors 'none'; base-uri 'none'")
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(data)

    def result(self, status, **data):
        self.send_bytes(status, json.dumps(data, ensure_ascii=False).encode(), "application/json; charset=utf-8")

    def local(self):
        expected = {"127.0.0.1:" + str(self.server.server_port), "localhost:" + str(self.server.server_port)}
        host = self.headers.get("Host", "")
        origin = self.headers.get("Origin", "http://" + host)
        return host in expected and origin == "http://" + host

    def do_GET(self):
        path = parse.urlsplit(self.path).path
        if not self.local():
            return self.result(403, error="仅允许本地同源访问。")
        if path == "/api/status":
            return self.result(200, ready=bool(os.getenv("AI_BASE_URL") and os.getenv("AI_MODEL")))
        if path not in STATIC:
            return self.result(404, error="没有此文件。")
        name = STATIC[path]
        mime = "text/javascript" if name.endswith(".js") else mimetypes.guess_type(name)[0] or "text/plain"
        self.send_bytes(200, (ROOT / name).read_bytes(), mime + "; charset=utf-8")

    def do_POST(self):
        if not self.local() or self.headers.get_content_type() != "application/json":
            return self.result(403, error="请使用本机页面提交。")
        if self.path != "/api/chat":
            return self.result(404, error="没有此操作。")
        try:
            size = int(self.headers.get("Content-Length", "0"))
            if not 0 < size <= LIMIT:
                return self.result(413, error="单次请求不超过 1 MiB。")
            data = json.loads(self.rfile.read(size))
            if not isinstance(data, dict):
                raise ValueError("格式错误。")
            self.result(200, text=chat(data))
        except error.HTTPError as exc:
            self.result(502, error=f"所选服务返回 HTTP {exc.code}。请检查协议、模型和访问权限。")
        except (error.URLError, TimeoutError, OSError):
            self.result(502, error="无法连接到所选服务。请检查地址或网络。")
        except json.JSONDecodeError:
            self.result(400, error="无法读取 JSON 数据。请检查协议和请求内容。")
        except ValueError as exc:
            self.result(400, error=str(exc) if str(exc).startswith(("请", "暂不", "服务", "外部", "地址")) else "请检查配置。")
        except Exception:
            self.result(502, error="未收到可用的模型回复。请检查接口设置。")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", type=int, default=5173)
    args = parser.parse_args()
    with ThreadingHTTPServer(("127.0.0.1", args.port), LocalApp) as server:
        print(f"浏览器打开 http://127.0.0.1:{server.server_port} ，按 Ctrl+C 退出。", flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass

