import json
import os
import threading
import unittest
from unittest.mock import patch
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.request import Request, urlopen
from urllib.error import HTTPError
from server import chat, build_request, LocalApp


class Mock(BaseHTTPRequestHandler):
    def log_message(self,*args):
        pass

    def do_POST(self):
        data = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
        result = {"choices":[{"message":{"content":"本地回复"}}]}
        if self.path.endswith("/messages"):
            result = {"content":[{"text":data["messages"][0]["content"]}]}
        elif self.path.endswith("/responses"):
            result = {"output":[{"content":[{"text":data["input"]}]}]}
        raw = json.dumps(result).encode()
        self.send_response(200)
        self.send_header("Content-Length",str(len(raw)))
        self.end_headers()
        self.wfile.write(raw)


class ServerTest(unittest.TestCase):
    def start(self, handler):
        server = ThreadingHTTPServer(("127.0.0.1",0), handler)
        self.addCleanup(server.server_close)
        self.addCleanup(server.shutdown)
        threading.Thread(target=server.serve_forever,daemon=True).start()
        return "http://127.0.0.1:" + str(server.server_port)

    def test_protocols(self):
        base = self.start(Mock)
        for protocol in ("openai","anthropic","responses"):
            payload = dict(prompt="本地回复", config=dict(url=base,model="local-demo",protocol=protocol))
            self.assertEqual(chat(payload), "本地回复")

    def test_missing(self):
        with patch.dict(os.environ,AI_BASE_URL="",AI_MODEL=""):
            with self.assertRaises(ValueError):
                chat({"prompt":"仅测试"})
        with self.assertRaises(ValueError):
            build_request({"url":"file:///local","model":"demo"},"test")

    def test_site(self):
        local = self.start(LocalApp)
        with urlopen(local) as response:
            self.assertEqual(response.status,200)
        for route in ["/server.py","/.env","/../.git/config","/api/auth/status"]:
            with self.assertRaises(HTTPError) as error:
                urlopen(local+route)
            self.assertEqual(error.exception.code,404)
        req = Request(local+"/api/chat",data=b"{}",headers={"Content-Type":"application/json","Origin":"https://example.invalid"})
        with self.assertRaises(HTTPError) as error:
            urlopen(req)
        self.assertEqual(error.exception.code,403)
