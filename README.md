# 述影 AI 网页端

在浏览器中使用视频创作与文案工作区。包含页面、样式和本机 Python 服务，适合修改交互与对接自己的模型。

**分类**　浏览器工具　·　公开源码　·　主分支 `main`

[旧版网页工作区的启动问题](docs/engineering-history/README.md) · [更新说明](更新说明.md)

## 获取代码

在准备存放项目的目录打开 PowerShell。已安装 Git 就能克隆。只想读源码，可在仓库首页点 Code → Download ZIP。

```powershell
git clone https://github.com/yihaizhigui-eng/shuying-web.git
cd shuying-web
```

## 五分钟跑起来

需要 Python 3.11 或更高版本和现代浏览器，基础服务只用 Python 标准库。Windows 也可双击 `启动网页端.cmd`。

```powershell
python server.py
```

打开 http://127.0.0.1:5173 。端口被占用时运行 `python server.py --port 5174`，然后按终端提示打开新地址。请从本地服务访问，直接打开 HTML 文件无法使用对话接口。

## 实际可用的功能

左侧可以切换 16 个创作栏目。进入设置，填写自己的服务地址、模型名和密钥，选择和上游一致的协议，再在对话区发送一段短文。编辑界面和本地对话服务可独立开发。素材处理、发布和统计等栏目保留了原型交互，页面标记为预览的按钮没有连接业务后台。

支持 OpenAI 对话、Responses 和 Anthropic 消息协议。远程地址使用 HTTPS，本机服务可用 HTTP。兼容 OpenAI 的地址例如 `https://example.invalid/v1`，请替换成自己的地址。可以在启动前设置 `AI_BASE_URL`、`AI_MODEL`、`AI_PROTOCOL` 和 `AI_API_KEY`，变量名见 `.env.example`。示例文件不会自动加载。页面输入放在当前页面内存中，重载即清空。

## 修改与验证

导航、栏目和事件在 `app.js`，入口在 `index.html`，布局与主题在 `styles.css`。`server.py` 负责允许访问的静态文件、对话请求和错误处理。新增协议时先补本机测试，再用自己的测试服务验证。停止服务按 Ctrl+C。

```powershell
python -m unittest discover -s tests
```

## 怎么继续开发

可以先在 GitHub 上点 **Fork** 建立自己的副本，再将下方拉取命令中的账号换成你的账号。向原项目提交修改时，从自己的分支发起 Pull Request。

```powershell
git switch main
git pull --ff-only
git switch -c dev/my-change
```

改完后运行上面的测试，确认实际修改，再提交本次需要的文件。下面用修改说明书举例，改代码时把文件名换成对应的源码路径。

```powershell
git status --short
git add -- README.md
git diff --cached
git commit -m "补充中文开发步骤"
git push -u origin HEAD
```

`git pull --ff-only` 只会在能直接前进时更新。遇到本地修改或分支分叉先保留自己的工作，避免覆盖。从 ZIP 下载的文件没有 Git 历史，长期开发建议一开始使用 git clone。

[六项目入口与批量拉取](https://github.com/yihaizhigui-eng/shuying-desktop/tree/main/tools/workspace) · [参与开发](CONTRIBUTING.md) · [更新说明](更新说明.md) · [安全说明](SECURITY.md)

## 使用许可

本项目自有代码按 [MIT 许可证](LICENSE) 开放。Lucide 图标按 [原许可](vendor/LICENSE) 分发。
