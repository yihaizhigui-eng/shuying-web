const navGroups = [
  {
    title: "基础处理",
    items: [
      { key: "benchmark", label: "寻找对标", icon: "crosshair" },
      { key: "video", label: "视频提取", icon: "scissors" },
      { key: "subtitle", label: "提取字幕", icon: "captions" },
      { key: "proof", label: "字幕校对", icon: "badge-check" },
    ],
  },
  {
    title: "文案创作",
    items: [
      { key: "model-official", label: "AI 对话", icon: "brain-circuit" },
      { key: "recognition", label: "视频识别文案", icon: "file-text" },
      { key: "rewrite", label: "爆款重构", icon: "flame" },
      { key: "selected", label: "精选作品", icon: "star" },
      { key: "merge", label: "二合一", icon: "git-merge" },
    ],
  },
  {
    title: "媒体工具",
    items: [
      { key: "feedback", label: "数据反馈", icon: "audio-lines" },
      { key: "transcode", label: "视频转码", icon: "grid-2x2" },
      { key: "voice", label: "声音克隆", icon: "audio-waveform" },
      { key: "source", label: "原片素材网", icon: "cloud" },
    ],
  },
  {
    title: "资源中心",
    items: [
      { key: "skill-review", label: "能力库", icon: "table-2" },
      { key: "resource", label: "学习库", icon: "folder-open" },
      { key: "settings", label: "全局设置", icon: "settings-2" },
    ],
  },
];

const pages = {
  home: { label: "软件首页", title: "软件首页" },
  benchmark: { label: "寻找对标", title: "寻找对标" },
  video: { label: "视频提取", title: "视频提取" },
  subtitle: { label: "提取字幕", title: "提取字幕" },
  proof: { label: "字幕校对", title: "字幕校对" },
  "model-official": { label: "AI 对话", title: "AI 对话" },
  recognition: { label: "视频识别文案", title: "视频识别文案" },
  rewrite: { label: "爆款重构", title: "爆款重构" },
  selected: { label: "精选作品", title: "精选作品（签约前）" },
  merge: { label: "二合一", title: "二合一" },
  feedback: { label: "数据反馈", title: "数据反馈" },
  transcode: { label: "视频转码", title: "视频转码" },
  voice: { label: "声音克隆", title: "声音克隆" },
  source: { label: "原片素材网", title: "原片素材网" },
  "skill-review": { label: "能力库", title: "能力库" },
  resource: { label: "学习库", title: "学习库" },
  settings: { label: "全局设置", title: "全局设置" },
};

const app = document.querySelector("#app");
const state = {
  page: "home",
  messages: [], prompt: "", busy: false,
  provider: {url:"", token:"", model:"", protocol:"openai"},
  settingsTab: "API 设置",
  sidebarCollapsed: false,
  navCustomizeOpen: false,
  toast: null,
};

function escapeHtml(value = "") {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function icon(name) {
  return `<i data-lucide="${escapeHtml(name)}"></i>`;
}

function sidebar() {
  const toggleLabel = state.sidebarCollapsed ? "展开左侧栏" : "收起左侧栏";
  const toggleIcon = state.sidebarCollapsed ? "arrow-right" : "arrow-left";
  const member = {sidebar:"本机工作区 · 仅当前标签页"};
  return `
    <aside class="sidebar">
      <button class="sidebar-toggle" type="button" data-action="toggle-sidebar" aria-label="${toggleLabel}" title="${toggleLabel}" aria-expanded="${!state.sidebarCollapsed}">
        ${icon(toggleIcon)}
      </button>
      <div class="brand brand-static">
        <div class="brand-mark">述</div>
        <div>
          <div class="brand-name">述影AI</div>
          <div class="brand-sub">本地创作工作台</div>
        </div>
      </div>
      <div class="nav-scroll">
        ${navGroups.map(group => `
          <section class="nav-section">
            <div class="nav-title">${escapeHtml(group.title)}</div>
            ${group.items.map(item => `
              <button class="nav-item ${state.page === item.key ? "active" : ""} " type="button" data-action="nav" data-page="${escapeHtml(item.key)}" aria-current="${state.page === item.key ? "page" : "false"}" aria-label="${escapeHtml(item.label)}" title="${escapeHtml(item.label)}">
                ${icon(item.icon)} <span>${escapeHtml(item.label)}</span>
              </button>
            `).join("")}
          </section>
        `).join("")}
      </div>
      <div class="sidebar-layout-actions">
        <button class="nav-customize-trigger" type="button" data-action="toast" aria-label="自定义布局" title="自定义布局">
          ${icon("sliders-horizontal")}<span>自定义布局</span>
        </button>
      </div>
      <div class="sidebar-foot">
        <div class="credit-box">${escapeHtml(member.sidebar)}</div>
      </div>
    </aside>`;
}

function topbar(page) {
  if (state.page === "model-official") return "";
  const planText = "模型设置";
  return `
    <header class="topbar">
      <div class="top-title">
        <div class="crumb"><span>述影工作台</span><span>/</span><b>${escapeHtml(page.label)}</b></div>
      </div>
      <div class="top-actions">
        <button class="plan-pill" type="button" data-action="configure">${escapeHtml(planText)}</button>
        <button class="avatar icon-btn notify-entry no-message" type="button" data-action="toast" aria-label="通知中心：暂无新消息" title="通知中心：暂无新消息">${icon("bell")}</button>
      </div>
    </header>`;
}

function pageChrome(body, modifier = "") {
  return `<div class="page ${modifier}">${body}</div>`;
}

function benchmarkIntroView() {
  return `
    <div class="workspace single">
      <div class="surface interactive hero-workbench">
        <div class="hero-bg-fx" aria-hidden="true">
          <span class="hero-grid-plane"></span>
          <span class="hero-scan-band"></span>
          <span class="hero-route-line one"></span>
          <span class="hero-route-line two"></span>
          <span class="hero-float-card one">抖音热榜 · 悬疑反转</span>
          <span class="hero-float-card two">豆瓣片库 · 高分片段</span>
          <span class="hero-float-card three">素材链接 · 待粘贴</span>
        </div>
        <div class="hero-copy">
          <div class="hero-copy-main">
            <span class="hero-kicker">${icon("radar")}素材入口</span>
            <h2>打开素材平台<br><span class="gradient-word">找到合适片段</span></h2>
            <p>先跳转到抖音或豆瓣，找到合适的影片、账号或爆款片段。复制链接后回到述影，再粘贴回来做后续识别和文案分析。</p>
            <div class="hero-actions">
              <button class="btn primary" type="button" data-action="toast">${icon("link")}跳转抖音</button>
              <button class="btn" type="button" data-action="toast">${icon("link")}跳转豆瓣</button>
            </div>
          </div>
          <div class="hero-signal-row" aria-label="素材处理路径">
            <span><b>01</b> 找片段</span>
            <span><b>02</b> 复制链接</span>
            <span><b>03</b> 视频提取</span>
          </div>
        </div>
        <div class="orbit-board">
          <span class="film-ring"></span><span class="film-ring"></span>
          <div class="film-card a">${icon("captions")}字幕</div>
          <div class="film-card b">${icon("audio-lines")}音频</div>
          <div class="film-card c">${icon("sparkles")}文案</div>
          <div class="film-card d">${icon("scan-search")}识别</div>
        </div>
      </div>
    </div>`;
}

function videoExtractView() {
  const qualities = ["1080P", "720P", "480P", "原始清晰度"];
  return `
    <div class="workspace extract-lab video-download-workbench">
      <section class="surface interactive download-command-panel">
        <div class="surface-inner">
          <div class="download-command-head">
            <div>
              <div class="panel-title">${icon("download")}链接解析台</div>
              <p>粘贴抖音分享口令会自动剥离标题、时间、话题和链接等杂字，只把真实视频链接交给本机下载后台。</p>
            </div>
            <div class="extract-mode-tabs" role="group" aria-label="导入方式">
              <button class="active" type="button" data-action="toast">${icon("link")}单链接</button>
              <button type="button" data-action="toast">${icon("file-text")}上传 TXT</button>
              <button type="button" data-action="toast">${icon("clipboard")}剪贴板</button>
            </div>
          </div>

          <div class="download-command-grid">
            <div class="download-input-stack">
              <label class="link-capture">
                <span>视频链接</span>
                <textarea aria-label="视频链接输入框" spellcheck="false" placeholder="粘贴抖音分享文案或公开视频链接"></textarea>
                <em>${icon("info")}整段分享口令可以直接粘贴，这里会自动去掉多余文字。</em>
              </label>
              <div class="link-source-strip" aria-label="链接识别状态">
                <span>${icon("link")}<b>0 条真实链接</b><em>等待用户输入</em></span>
                <span>${icon("plug")}<b>后台已接入</b><em>使用复制版真实下载器</em></span>
                <span>${icon("folder-down")}<b>下载后保存</b><em>视频不会写入学习库</em></span>
              </div>
            </div>

            <aside class="download-current-panel" aria-label="当前任务">
              <div class="panel-title">${icon("list-checks")}当前任务</div>
              <div class="current-download-card pending">
                <div class="download-state-mark">${icon("file-search")}</div>
                <div class="download-card-copy">
                  <b title="等待粘贴分享口令">等待粘贴分享口令</b>
                  <p>粘贴抖音分享文案后，会自动只保留真实视频链接。</p>
                </div>
                <div class="download-progress">
                  <span><b>0%</b><strong>未开始</strong></span>
                  <i><em style="width:0%"></em></i>
                </div>
              </div>
              <div class="side-download-stats">
                <span><b>0</b> 队列任务</span>
                <span><b>0</b> 可下载</span>
                <span><b>0</b> 需重试</span>
              </div>
            </aside>
          </div>

          <div class="download-console-footer">
            <div class="extract-quality-group">
              <span>清晰度</span>
              <div class="extract-quality-grid" role="group" aria-label="下载清晰度">
                ${qualities.map((quality, index) => `<button class="${index === 0 ? "active" : ""}" type="button" data-action="toast">${escapeHtml(quality)}</button>`).join("")}
              </div>
            </div>
            <div class="download-action-row">
              <button class="btn primary" type="button" data-action="toast">${icon("download")}开始下载</button>
              <button class="btn" type="button" data-action="toast">${icon("upload")}上传 TXT</button>
              <button class="btn" type="button" data-action="toast">${icon("folder-open")}保存位置</button>
            </div>
          </div>
        </div>
      </section>

      <section class="surface interactive download-task-board extract-task-board">
        <div class="surface-inner">
          <div class="download-board-head">
            <div>
              <div class="panel-title">${icon("hard-drive-download")}下载队列</div>
              <p>批量链接会按顺序解析，失败链接保留真实原因，方便重新提交。</p>
            </div>
            <div class="head-buttons">
              <button class="btn" type="button" data-action="toast">${icon("refresh-cw")}刷新</button>
            </div>
          </div>
          <div class="extract-task-rows">
            <div class="download-empty-state">
              ${icon("inbox")}
              <b>暂无真实下载队列</b>
              <p>粘贴分享口令并开始下载后，这里会显示任务、进度、输出路径和失败原因。</p>
            </div>
          </div>
        </div>
      </section>
    </div>`;
}

function subtitleExtractView() {
  return `
    <div class="workspace subtitle-studio">
      <aside class="surface interactive subtitle-import-panel subtitle-model-only-panel">
        <div class="surface-inner">
          <div class="subtitle-model-card model-only">
            <div class="subtitle-model-only-head">
              <div class="panel-title">${icon("brain-circuit")}识别模型</div>
            </div>
            <label class="model-select model-select-native" aria-label="识别模型">
              <i></i>
              <span class="model-select-value" aria-hidden="true">gpt-5.5</span>
              <select aria-label="选择识别模型">
                <option>gpt-5.5</option>
                <option>gpt-5</option>
              </select>
              ${icon("chevron-down")}
            </label>
          </div>
          <div class="subtitle-left-actions">
            <div class="mini-head"><b>${icon("captions")}字幕任务</b><span>左侧执行</span></div>
            <div class="subtitle-left-action-stack subtitle-left-action-list">
              <button class="btn primary full-btn" type="button" data-action="toast">${icon("scan-text")}开始提取</button>
              <button class="btn full-btn success" type="button" data-action="toast">${icon("badge-alert")}开始提取+标注</button>
              <button class="btn full-btn danger stop-task-btn" type="button" data-action="toast" disabled>${icon("square")}停止任务</button>
              <button class="btn primary full-btn" type="button" data-action="toast">${icon("download")}导出字幕</button>
              <button class="btn full-btn" type="button" data-action="toast">${icon("history")}历史记录</button>
              <button class="btn full-btn" type="button" data-action="toast">${icon("sliders-horizontal")}目录管理</button>
            </div>
          </div>
        </div>
      </aside>

      <section class="surface interactive subtitle-review-panel empty">
        <div class="surface-inner">
          <div class="subtitle-review-head">
            <div>
              <div class="panel-title">${icon("upload-cloud")}导入视频</div>
              <p>拖拽视频到中间区域，或选择本地视频后开始提取。</p>
            </div>
            <span class="subtitle-live-chip pending">${icon("clock")}<span>等待导入素材</span></span>
          </div>
          <div class="subtitle-upload-stage">
            <div class="subtitle-upload-inner">
              <span class="subtitle-upload-icon">${icon("upload-cloud")}</span>
              <h3>拖拽视频到这里</h3>
              <p>支持 MP4、MOV、MKV。上传后可先预览视频，再开始提取字幕。</p>
              <div class="subtitle-upload-actions">
                <button class="btn primary" type="button" data-action="toast">${icon("folder-open")}选择视频</button>
              </div>
              <div class="subtitle-upload-meta">
                <span>${icon("captions")}硬字幕 OCR</span>
                <span>${icon("scan-line")}字幕区可调</span>
                <span>${icon("badge-alert")}低置信标注</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <aside class="surface interactive subtitle-result-panel empty">
        <div class="surface-inner">
          <div class="subtitle-result-head">
            <div class="panel-title">${icon("captions")}字幕列表</div>
            <div class="result-counts"><span>待导入</span></div>
          </div>
          <div class="subtitle-result-empty">
            <span>${icon("captions")}</span>
            <b>上传视频后显示字幕片段</b>
            <p>中间拖入视频后，这里会同步列出 OCR 文本、任务状态和输出路径。</p>
          </div>
        </div>
      </aside>
    </div>`;
}

function proofView() {
  return `
    <div class="workspace proofing">
      <aside class="surface interactive proof-queue-panel">
        <div class="surface-inner">
          <div class="panel-title proof-queue-title">${icon("list-checks")}待校对字幕</div>
          <div class="proof-queue-status">
            ${icon("file-text")}
            <span>上传 TXT 字幕后进入校对。</span>
          </div>
          <div class="subtitle-result-empty">
            <span>${icon("file-search")}</span>
            <b>没有原始字幕</b>
            <p>这里不会加载示例文案。上传 TXT 字幕文件后，内容会出现在这里。</p>
          </div>
        </div>
      </aside>
      <div class="surface interactive">
        <div class="surface-inner proof-workbench">
          <div class="proof-stage-head">
            <div>
              <div class="panel-title">${icon("badge-check")}原视频 / TXT 字幕校对</div>
              <p>把原视频和 TXT 字幕放进同一条校对链路，系统会修错字、补缺漏，并给原声对白自动加角色名标记。</p>
            </div>
          </div>

          <div class="proof-source-grid">
            <article class="proof-source-card">
              <div class="source-icon">${icon("film")}</div>
              <div><b>原视频</b><span>未选择视频</span></div>
              <button class="btn compact" type="button" data-action="toast">${icon("upload")}上传原视频</button>
            </article>
            <article class="proof-source-card">
              <div class="source-icon">${icon("file-text")}</div>
              <div><b>TXT 字幕文件</b><span>未上传 TXT 字幕</span></div>
              <button class="btn compact success" type="button" data-action="toast">${icon("file-up")}上传 TXT 文件</button>
            </article>
          </div>

          <div class="proof-control-bar">
            <label class="proof-model-select">
              <span>模型</span>
              <span class="model-select model-select-native proof-model-field">
                <i></i>
                <span class="model-select-value" aria-hidden="true">gpt-5.5</span>
                <select aria-label="选择字幕校对模型"><option>gpt-5.5</option></select>
                ${icon("chevron-down")}
              </span>
            </label>
            <button class="btn primary" type="button" data-action="toast" disabled>${icon("play")}开始校对</button>
            <button class="btn muted" type="button" data-action="toast" disabled>${icon("square")}终止</button>
            <button class="btn muted" type="button" data-action="toast" disabled>${icon("save")}保存成品</button>
          </div>

          <div class="proof-progress-panel">
            <div class="progress-copy">
              <span>校对任务状态</span>
              <b>等待输入</b>
              <em>请上传原视频和 TXT 字幕文件。</em>
            </div>
            <div class="proof-progress-detail">
              ${icon("file-text")}
              <p>上传完成后，校对任务会把原视频和 TXT 放进同一条校对链路。</p>
            </div>
            <div class="proof-progress-bar" aria-label="字幕校对进度"><i style="width:0%"></i></div>
            <div class="proof-step-track" aria-label="校对步骤">
              ${["上传原视频", "上传 TXT", "视频 OCR", "音频 ASR", "AI 分段核对", "成品保存"].map(label => `<span><i></i>${label}</span>`).join("")}
            </div>
          </div>

          <div class="proof-lower-grid">
            <article class="proof-log-panel">
              <div class="proof-block-head"><b>${icon("activity")}校对日志</b><span>实时记录</span></div>
              <div class="proof-log-list">
                <div class="proof-log-row waiting"><time>等待</time><p>上传完成后，校对任务会把原视频和 TXT 放进同一条校对链路。</p></div>
              </div>
            </article>
            <article class="proof-preview-panel">
              <div class="proof-block-head"><b>${icon("captions")}结果预览</b><span>暂无结果</span></div>
              <div class="subtitle-result-empty">
                <span>${icon("file-search")}</span>
                <b>等待校对</b>
                <p>开始校对后，这里显示生成的修正版 TXT。</p>
              </div>
              <div class="proof-note">${icon("badge-alert")}<span>完成校对后，这里会显示生成的修正版 TXT。</span></div>
            </article>
          </div>
        </div>
      </div>
    </div>`;
}

function modelOfficialView() {
  return `
    <div class="workspace single model-official-board model-official-minimal model-official-codex model-official-restored">
      <aside class="model-official-history" aria-label="AI 对话任务历史">
        <header class="model-official-history-head">
          <button type="button" data-action="new-chat">${icon("plus")}<span>新建任务</span></button>
        </header>
          <div class="model-official-history-label">本次会话</div>
          <div class="model-official-history-empty"><span>${state.messages.length} 条消息</span>
            <em>只发送你本次填写的内容，刷新后清空会话。</em>
            <button type="button" class="btn" data-action="configure">模型设置</button>
          </div>
        </aside>
        <section class="model-official-workspace local-chat">
          <div class="chat-thread model-official-thread" aria-live="polite">
            ${!state.messages.length ? '<h2>今天想写什么？</h2><p>先在模型设置中选择自己的服务，再输入文案。</p>' : ""}
            ${state.messages.map(m => `<article class="local-turn"><b>${m.speaker}</b><div>${escapeHtml(m.text)}</div></article>`).join("")}
          </div>
          <div class="chat-composer model-official-composer">
            <textarea data-input="prompt" aria-label="输入 AI 对话要求" placeholder="输入文案，按 Ctrl + Enter 发送">${escapeHtml(state.prompt)}</textarea>
            <div class="local-actions"><button class="btn" data-action="configure">${escapeHtml(state.provider.model || "模型设置")}</button>
              <button type="button" class="btn primary" data-action="send" ${state.busy?"disabled":""}>${state.busy?"等待回复…":"发送"}</button>
            </div>
          </div>
        </section>
      </div>`;
}
function recognitionView() {
  return `
    <div class="workspace recognition-board">
      <div class="surface interactive recognition-source">
        <div class="surface-inner">
          <div class="panel-title">${icon("scan-search")}视频内容识别</div>
          <div class="recognition-file-card">
            <button class="recognition-drop recognition-upload-stage" type="button" data-action="toast">
              <span>${icon("upload-cloud")}</span>
              <b>拖拽视频到这里</b>
              <small>支持 MP4、MOV、MKV、AVI、FLV、WMV、M4V、WebM</small>
            </button>
            <div class="recognition-file-meta">
              <span>当前素材</span>
              <strong>等待选择视频</strong>
              <button class="btn compact" type="button" data-action="toast">${icon("upload")}选择视频</button>
            </div>
          </div>
          <div class="recognition-model-card">
            <div class="recognition-model-card-top">
              <p>识别会保留场景、画面、字幕、音频和证据包。</p>
              <button class="btn compact recognition-proxy-action" type="button" data-action="toast">${icon("route")}桶代理设置</button>
            </div>
            <button class="btn primary recognition-start-action" type="button" data-action="toast" disabled>${icon("scan-text")}开始识别</button>
          </div>
          <div class="recognition-progress-card">
            <div class="recognition-progress-head"><b>识别进度</b><span>未开始 · 0%</span></div>
            <div class="mini-progress" aria-label="识别进度"><i style="width:0%"></i></div>
            <p>等待选择视频</p>
          </div>
        </div>
      </div>
      <div class="surface interactive recognition-chat-panel">
        <div class="surface-inner">
          <div class="chat-panel-head">
            <div><div class="panel-title">${icon("messages-square")}AI 对话</div></div>
            <div class="chat-head-actions">
              <button class="btn compact" type="button" data-action="toast" disabled>${icon("download")}导出文案</button>
              <button class="btn compact primary" type="button" data-action="toast" disabled>${icon("copy")}复制文案</button>
            </div>
          </div>
          <div class="chat-thread-wrap">
            <div class="chat-thread">
              <article class="chat-message assistant welcome">
                <div class="message-avatar">${icon("sparkles")}</div>
                <div class="message-body">
                  <header><b>述影 AI</b><span>等待素材</span></header>
                  <p>先选择视频，识别完成后可以继续提要求，比如开头更抓人、压缩到 60 秒、保留原片对白 30%。</p>
                </div>
              </article>
            </div>
          </div>
          <div class="chat-composer">
            <textarea aria-label="输入对话要求" placeholder="继续提要求，比如：开头更抓人、压缩到 60 秒、保留原片对白 30%"></textarea>
            <div class="composer-actions">
              <button class="btn primary" type="button" data-action="toast" disabled>${icon("send")}发送要求</button>
            </div>
          </div>
        </div>
      </div>
    </div>`;
}

function optionList(options, selected = "") {
  return options.map(item => `<option ${item === selected ? "selected" : ""}>${escapeHtml(item)}</option>`).join("");
}

function rewriteChoiceCard(label, iconName, helper, note, checked = false) {
  return `
    <label class="rewrite-choice-card">
      <input type="checkbox" ${checked ? "checked" : ""} />
      <span class="rewrite-choice-check"></span>
      <span class="rewrite-choice-copy">
        <b>${icon(iconName)}${escapeHtml(label)}</b>
        <small>${escapeHtml(helper)}</small>
        <small class="rewrite-choice-note">${escapeHtml(note)}</small>
      </span>
    </label>`;
}

function scriptWorkbenchView(kind) {
  if (kind === "selected") return selectedWorksView();
  if (kind === "merge") return mergeView();
  return rewriteView();
}

function rewriteView() {
  return `
    <div class="workspace rewrite-workbench">
      <section class="surface interactive rewrite-main-panel">
        <div class="surface-inner rewrite-main">
          <div class="rewrite-command-head">
            <div>
              <div class="panel-title">${icon("flame")}爆款重构</div>
              <p>AI 自动识别作品并检索剧情资料，从原稿爆款内核出发重新建立观看角度，生成 25% 硬增量成稿。</p>
            </div>
            <span class="rewrite-state-chip">${icon("badge-check")}签约后可用</span>
          </div>

          <div class="rewrite-step-strip" aria-label="爆款重构流程">
            <button type="button" data-action="toast">${icon("upload")}<span>导入 TXT 文案</span></button>
            <button class="primary-step" type="button" data-action="toast">${icon("sparkles")}<span>开始 AI 生成</span></button>
            <button type="button" data-action="toast" disabled>${icon("file-output")}<span>导出成品 TXT</span></button>
          </div>

          <div class="rewrite-meta-grid">
            <label class="rewrite-field">
              <span>电影名</span>
              <input class="text-input" aria-label="电影名" placeholder="自动识别或手动填写" />
            </label>
            <label class="rewrite-field">
              <span>署名</span>
              <input class="text-input" aria-label="署名" placeholder="留空则不添加署名" />
            </label>
          </div>

          <div class="rewrite-compare-head">
            <span>修改前：0 行 / 0 字</span>
            <span>修改后：0 行 / 0 字</span>
          </div>

          <div class="rewrite-editor-grid">
            <label class="rewrite-editor-panel rewrite-drop-target" data-dropzone>
              <span>${icon("file-text")}原稿 / 爆款参考</span>
              <textarea aria-label="重构前文案" placeholder="拖入 TXT 文案，或直接粘贴要原创重构的原稿。"></textarea>
            </label>
            <label class="rewrite-editor-panel generated">
              <span>${icon("pen-line")}原创重构结果</span>
              <div class="rewrite-generated-field">
                <textarea aria-label="修改后文案" placeholder="完成生成后，这里显示原创重构成稿。"></textarea>
              </div>
            </label>
          </div>

          <div class="rewrite-run-bar">
            <div class="rewrite-run-status" role="status" aria-live="polite">
              <b>0 行 / 0 字 / 待生成</b>
              <span>导入 TXT 后，AI 自动完成后台处理。</span>
            </div>
            <div class="rewrite-run-actions">
              <button class="rewrite-model" type="button" data-action="toast">
                <i></i><span>模型</span><b>gpt-5.5</b>${icon("bot")}
              </button>
            </div>
          </div>
        </div>
      </section>

      <aside class="surface interactive rewrite-control-panel">
        <div class="surface-inner">
          <div class="panel-title">${icon("sliders-horizontal")}生成控制</div>
          <div class="rewrite-choice-stack" aria-label="补全选项">
            ${rewriteChoiceCard("电影分集识别", "scan-search", "自动联网识别片名，并定位对标稿剧情节点。", "生成时只使用本集范围，不补后续剧情。")}
            ${rewriteChoiceCard("电影补开头", "film", "为完整电影建立总钩子", "约 190-225 字，按所选入口自然衔接正文", true)}
            ${rewriteChoiceCard("电影专用结尾", "clapperboard", "自然收住整部电影", "约 320-460 字，含情感升华与 IP 追更")}
            ${rewriteChoiceCard("电视剧补开头", "corner-up-left", "为当前一集补三秒钩子", "按本集剧情动态生成")}
            ${rewriteChoiceCard("电视剧专用结尾", "tv", "总结升华与个人见解", "正文外另加约 90-110 字")}
          </div>
          <div class="rewrite-control-list">
            <label class="field rewrite-control-select-field">
              <span>开头风格</span>
              <span class="rewrite-control-select">
                <select aria-label="开头风格选择">${optionList(["强冲突", "悬疑误判", "人物反差", "情绪代入"], "强冲突")}</select>
                ${icon("chevron-down")}
              </span>
            </label>
            <label class="field"><span>目标字数</span><strong>跟随原稿</strong></label>
            <label class="field"><span>旁白相似度</span><strong>待审计</strong></label>
            <label class="field"><span>增量占比</span><strong>目标 25%</strong></label>
            <label class="field rewrite-dialogue-ratio-field"><span>对白保留</span><strong>自动判断</strong></label>
          </div>
          <div class="score-row rewrite-score-row">
            <span>冲突强度 <b>待生成</b></span>
            <span>节奏密度 <b>待生成</b></span>
            <span>去重风险 <b>待生成</b></span>
          </div>
          <div class="selected-four-elements-grid" aria-label="爆款四要素审计">
            <span>获得感 <b>待审计</b></span>
            <span>惊喜感 <b>待审计</b></span>
            <span>表达力 <b>待审计</b></span>
            <span>感染力 <b>待审计</b></span>
          </div>
          <div class="rewrite-side-actions">
            <button class="btn" type="button" data-action="toast">${icon("message-square")}对话修改</button>
            <button class="btn rewrite-word-trigger" type="button" data-action="toast">${icon("type")}设置字数</button>
            <button class="btn muted" type="button" data-action="toast" disabled>${icon("square")}停止</button>
            <button class="btn primary" type="button" data-action="toast">${icon("refresh-cw")}重新生成</button>
          </div>
        </div>
      </aside>
    </div>`;
}

function selectedWorksView() {
  return `
    <div class="workspace rewrite-workbench selected-workbench">
      <section class="surface interactive rewrite-main-panel">
        <div class="surface-inner rewrite-main">
          <div class="rewrite-command-head">
            <div>
              <div class="panel-title">${icon("star")}精选原创重构</div>
              <p>与爆款采用同一套原创重构方法，自动研究剧情并加入 35%-40% 硬增量；质检结果用于提示风险，不限制导出。</p>
            </div>
            <span class="rewrite-state-chip">${icon("badge-check")}精选链路已接入</span>
          </div>

          <div class="rewrite-step-strip" aria-label="精选文案生成流程">
            <button type="button" data-action="toast">${icon("upload")}<span>导入 TXT 文案</span></button>
            <button class="primary-step" type="button" data-action="toast">${icon("sparkles")}<span>开始 AI 生成</span></button>
            <button type="button" data-action="toast" disabled>${icon("file-output")}<span>导出成品 TXT</span></button>
          </div>

          <div class="rewrite-meta-grid">
            <label class="rewrite-field">
              <span>电影名</span>
              <input class="text-input" aria-label="电影名" placeholder="自动识别或手动填写" />
            </label>
            <label class="rewrite-field">
              <span>署名</span>
              <input class="text-input" aria-label="署名" placeholder="留空则不添加署名" />
            </label>
          </div>

          <div class="rewrite-compare-head">
            <span>原文：0 行 / 0 字</span>
            <span>精选稿：0 行 / 0 字</span>
          </div>

          <div class="rewrite-editor-grid">
            <label class="rewrite-editor-panel rewrite-drop-target" data-dropzone>
              <span>${icon("file-text")}原稿 / 爆款参考</span>
              <textarea aria-label="精选原创重构原稿" placeholder="拖入 TXT 文案，或粘贴原稿。系统会自动研究作品并重新建立观看角度。"></textarea>
            </label>
            <label class="rewrite-editor-panel generated">
              <span>${icon("pen-line")}精选生成结果</span>
              <div class="rewrite-generated-field">
                <textarea aria-label="精选生成结果" placeholder="完成生成后，这里显示精选成稿。"></textarea>
              </div>
            </label>
          </div>

          <div class="rewrite-run-bar">
            <div class="rewrite-run-status" role="status" aria-live="polite">
              <b>0 行 / 0 字 / 待生成</b>
              <span>AI 自动识别作品并检索剧情资料；原稿事实充分则继续生成。</span>
            </div>
            <div class="rewrite-run-actions">
              <button class="rewrite-model" type="button" data-action="toast">
                <i></i><span>模型</span><b>gpt-5.5</b>${icon("bot")}
              </button>
            </div>
          </div>
        </div>
      </section>

      <aside class="surface interactive rewrite-control-panel">
        <div class="surface-inner">
          <div class="panel-title">${icon("sliders-horizontal")}生成控制</div>
          <div class="rewrite-choice-stack" aria-label="补全选项">
            ${rewriteChoiceCard("电影分集识别", "scan-search", "自动识别片名和分集剧情节点。", "只使用当前集范围，避免补后续剧情。")}
            ${rewriteChoiceCard("电影补开头", "film", "为完整电影建立总钩子", "约 190-225 字，按入口自然衔接", true)}
            ${rewriteChoiceCard("电影专用结尾", "clapperboard", "自然收住整部电影", "约 320-460 字，含退场衔接")}
            ${rewriteChoiceCard("电视剧补开头", "corner-up-left", "补强当前集前三秒入口", "按本集剧情动态生成")}
            ${rewriteChoiceCard("电视剧专用结尾", "tv", "总结升华与个人见解", "正文外另加约 280-320 字")}
          </div>
          <div class="rewrite-control-list">
            <label class="field rewrite-control-select-field">
              <span>AI 模型</span>
              <span class="rewrite-control-select">
                <select aria-label="AI 模型选择">${optionList(["gpt-5.5", "gpt-5", "gpt-4.1"], "gpt-5.5")}</select>
                ${icon("chevron-down")}
              </span>
            </label>
            <label class="field"><span>目标字数</span><strong>跟随精选档位</strong></label>
            <label class="field"><span>旁白相似度</span><strong>待审计</strong></label>
            <label class="field"><span>增量占比</span><strong>35%-40%</strong></label>
            <label class="field"><span>自动剧情研究</span><strong>开启</strong></label>
          </div>
          <div class="score-row rewrite-score-row">
            <span>冲突强度 <b>待生成</b></span>
            <span>节奏密度 <b>待生成</b></span>
            <span>去重风险 <b>待生成</b></span>
          </div>
          <div class="selected-four-elements-grid" aria-label="精选四要素审计">
            <span>获得感 <b>待审计</b></span>
            <span>惊喜感 <b>待审计</b></span>
            <span>表达力 <b>待审计</b></span>
            <span>感染力 <b>待审计</b></span>
          </div>
          <div class="rewrite-side-actions">
            <button class="btn" type="button" data-action="toast">${icon("message-square")}对话修改</button>
            <button class="btn rewrite-word-trigger" type="button" data-action="toast">${icon("type")}设置字数</button>
            <button class="btn muted" type="button" data-action="toast" disabled>${icon("square")}停止</button>
            <button class="btn primary" type="button" data-action="toast">${icon("refresh-cw")}重新生成</button>
          </div>
        </div>
      </aside>
    </div>`;
}

function mergeGateDetail(tone, iconName, title, copy) {
  return `
    <div class="merge-gate-detail ${tone}">
      <i>${icon(iconName)}</i>
      <span><b>${escapeHtml(title)}</b><small>${escapeHtml(copy)}</small></span>
    </div>`;
}

function mergeView() {
  return `
    <div class="workspace single merge-board">
      <div class="merge-board-content">
        <section class="surface interactive merge-briefing">
          <div class="surface-inner">
            <div class="merge-briefing-main">
              <span class="merge-tool-mark">${icon("git-merge")}</span>
              <div>
                <div class="panel-title">${icon("git-merge")}二合一</div>
                <p>A 稿控结构，B 稿用途由本次要求决定；一次成稿后进入质量审计，输出可交付文案。</p>
              </div>
            </div>
            <div class="merge-briefing-actions">
              <button class="btn compact" type="button" data-action="toast">${icon("file-up")}导入主稿</button>
              <button class="btn compact primary" type="button" data-action="toast">${icon("sparkles")}一次成稿</button>
            </div>
          </div>
        </section>

        <section class="surface interactive merge-gate-panel">
          <div class="surface-inner">
            <div class="merge-section-head">
              <div>
                <div class="panel-title">${icon("list-checks")}成稿门槛</div>
                <p>先确认内容类型、增量档位、证据强度和模型状态。</p>
              </div>
              <span class="merge-gate-status warn">${icon("circle-dashed")}等待设置</span>
            </div>
            <div class="merge-config-grid">
              <label class="merge-select-field">
                <span>内容类型</span>
                <span class="merge-select"><select aria-label="内容类型">${optionList(["电影解说", "电视剧解说"], "电影解说")}</select>${icon("chevron-down")}</span>
              </label>
              <label class="merge-select-field">
                <span>稿件用途</span>
                <span class="merge-select"><select aria-label="稿件用途">${optionList(["爆款结构参考", "事实补充", "精选融合"], "爆款结构参考")}</select>${icon("chevron-down")}</span>
              </label>
              <button class="btn muted merge-word-button" type="button" data-action="toast">${icon("type")}跟随主稿字数</button>
              <label class="merge-select-field merge-movie-signature">
                <span>IP / 署名</span>
                <input class="text-input" aria-label="结尾 IP 或署名" placeholder="留空则不添加署名" />
              </label>
            </div>
            <div class="merge-supplement-block">
              <div class="merge-supplement-head"><span>${icon("blocks")}补全组件</span><small>电影解说</small></div>
              <div class="merge-supplement-grid" role="group" aria-label="补全组件">
                <label class="merge-select-field merge-supplement-toggle is-relevant"><span><input type="checkbox" checked />电影补开头</span><small>约 190-225 字，按入口衔接正文</small></label>
                <label class="merge-select-field merge-supplement-toggle is-relevant"><span><input type="checkbox" />电影专用结尾</span><small>约 320-460 字，完成情感收束</small></label>
                <label class="merge-select-field merge-supplement-toggle"><span><input type="checkbox" />电视剧补开头</span><small>按当前剧情动态规划</small></label>
                <label class="merge-select-field merge-supplement-toggle"><span><input type="checkbox" />电视剧补结尾</span><small>精简收住人物选择与主题</small></label>
              </div>
            </div>
            <div class="merge-evidence-summary">
              <span><b>增量档位 · 35%</b><small>固定使用精选/爆款标准，不接受文字比例覆盖。</small></span>
              <em>证据强度：等待字幕或识别时间线</em>
            </div>
          </div>
        </section>

        <section class="surface interactive merge-sequence-panel">
          <div class="surface-inner">
            <div class="merge-section-head">
              <div>
                <div class="panel-title">${icon("captions")}剧情证据</div>
                <p>SRT、字幕、识别时间线是强证据，但不是二合一的通用必填项。</p>
              </div>
              <button class="btn compact muted" type="button" data-action="toast">${icon("file-up")}导入</button>
            </div>
            <label class="merge-timeline-card" data-dropzone>
              <span class="merge-source-head"><b>${icon("clock")}SRT / 字幕 / 时间线</b><em>0 行 / 0 字</em></span>
              <textarea aria-label="剧情顺序证据" placeholder="可粘贴 SRT、字幕或识别时间线。长篇电影/电视剧建议提供，用来降低一次成稿风险。"></textarea>
            </label>
            <div class="merge-timeline-preview">
              <div class="merge-timeline-preview-head"><span>${icon("list-ordered")}锚点预览</span><b>等待导入</b></div>
              <div class="merge-timeline-empty">${icon("captions")}<b>可选增强证据</b><p>导入时间线后会显示剧情锚点。</p></div>
            </div>
          </div>
        </section>

        <section class="surface interactive merge-intake-panel">
          <div class="surface-inner">
            <div class="merge-section-head">
              <div>
                <div class="panel-title">${icon("panel-left")}稿件投放</div>
                <p>主文案作为爆款结构参考，辅文案按本次要求决定用途。</p>
              </div>
              <label class="merge-title-field"><span>片名 / 项目名</span><input class="text-input" aria-label="片名或项目名" /></label>
            </div>
            <div class="merge-source-stack">
              <label class="merge-source-card primary" data-dropzone>
                <span class="merge-source-head"><b>${icon("file-text")}主文案</b><em>0 行 / 0 字</em></span>
                <textarea aria-label="主文案" placeholder="粘贴主文案。它只作为爆款结构参考：开头、段落推进、转场和收束方式，不照抄原句。"></textarea>
              </label>
              <label class="merge-source-card secondary" data-dropzone>
                <span class="merge-source-head"><b>${icon("copy-plus")}辅文案 / B 稿</b><em>0 行 / 0 字</em></span>
                <textarea aria-label="辅文案" placeholder="粘贴 B 稿。可作为事实补充、角度参考或对照材料。"></textarea>
              </label>
            </div>
            <label class="merge-requirement-field">
              <span>${icon("message-square-text")}本次要求</span>
              <textarea aria-label="本次二合一要求" placeholder="可写目标：比如电影约 7000 字、保留悬疑感、少用对白、不要二次反转等。"></textarea>
            </label>
          </div>
        </section>

        <section class="surface interactive merge-output-panel">
          <div class="surface-inner">
            <div class="merge-section-head">
              <div>
                <div class="panel-title">${icon("pen-line")}成稿区</div>
                <p>设置就绪后点击一次成稿，并在后台完成受控质量审计。</p>
              </div>
              <div class="merge-output-actions">
                <button class="btn muted" type="button" data-action="toast" disabled>${icon("square")}停止</button>
                <button class="btn muted" type="button" data-action="toast" disabled>${icon("file-output")}导出 TXT</button>
              </div>
            </div>
            <label class="merge-result">
              <span class="merge-source-head"><b>${icon("file-check-2")}整合结果</b><em>0 行 / 0 字 / 待生成</em></span>
              <textarea aria-label="二合一整合结果" placeholder="这里显示二合一成稿。完成设置后点击一次成稿。"></textarea>
            </label>
            <div class="merge-output-stats">
              <span>独家标准 <b>增量 35%</b></span>
              <span>证据强度 <b>等待证据</b></span>
              <span>B稿策略 <b>结构参考</b></span>
              <span>字数状态 <b>跟随主稿</b></span>
              <span>AI只读增量审计 <b>待审计</b></span>
              <span>相似度硬门 <b>待审计</b></span>
              <span>受控修复 <b>最多 2 轮</b></span>
              <span>有效字数 <b>0</b></span>
            </div>
            <div class="merge-preflight-list" aria-label="二合一检查">
              ${["主稿", "辅稿", "要求", "模型", "字数", "证据"].map((label, index) => `<li class="${index < 2 ? "warn" : ""}"><i>${icon(index < 2 ? "circle-alert" : "circle-dashed")}</i><span><b>${label}</b></span></li>`).join("")}
            </div>
          </div>
        </section>
      </div>
    </div>`;
}

function dashboardView() {
  const metricFields = [
    ["平台", ""], ["当前粉丝数", ""], ["播放量", ""], ["完播率", "%"],
    ["平均观看时长", ""], ["五秒完播率", "%"], ["两秒完播率", "%"], ["点赞", ""],
    ["评论", ""], ["分享", ""], ["收藏", ""], ["关注", ""],
  ];
  const libraryStats = [
    ["当前账号", "默认账号"], ["样本数", "0 条"], ["平均反馈分", "暂无"], ["平均完播率", "暂无"],
    ["平均 5 秒完播率", "暂无"], ["平均 2 秒完播率", "暂无"], ["平均播放量", "暂无"], ["播放/粉丝倍数", "暂无"],
    ["体量档位", "未知体量"], ["爆款判断", "等待真实反馈"],
  ];
  return `
    <div class="workspace feedback-workbench">
      <section class="surface interactive feedback-input-panel">
        <div class="surface-inner">
          <div class="feedback-head">
            <div>
              <div class="panel-title">${icon("table-2")}反馈录入</div>
              <p>录入账号发布后的真实表现，系统会把这些数据作为下一次文案生成和爆款判断的参考。</p>
            </div>
            <div class="feedback-head-actions">
              <button class="btn primary" type="button" data-action="toast">${icon("save")}保存反馈</button>
              <button class="btn" type="button" data-action="toast">${icon("refresh-cw")}刷新</button>
              <button class="btn" type="button" data-action="toast">${icon("history")}历史数据</button>
              <button class="btn" type="button" data-action="toast">${icon("user-plus")}添加账号</button>
              <button class="btn danger" type="button" data-action="toast" disabled>${icon("trash-2")}删除账号</button>
            </div>
          </div>

          <div class="feedback-toolbar">
            <label class="feedback-select-row">
              <span>账号</span>
              <select class="text-input feedback-account-select" aria-label="选择反馈账号"><option>默认账号</option></select>
            </label>
            <div class="feedback-period-wrap">
              <div class="feedback-period" role="group" aria-label="反馈时间">
                ${["今天数据", "昨天数据", "两天数据", "自定义"].map((item, index) => `<button class="${index === 0 ? "active" : ""}" type="button" data-action="toast">${item}</button>`).join("")}
              </div>
            </div>
            <span class="feedback-sync">${icon("database")}已接入本机反馈库，等待录入真实反馈</span>
          </div>

          <div class="feedback-public-learning-row">
            <div><span>${icon("cloud-upload")}公共学习增强</span><em>已强制开启，禁止关闭</em></div>
            <button class="switch on locked" type="button" aria-pressed="true" disabled><span></span></button>
          </div>

          <div class="feedback-metric-grid">
            <div class="feedback-field feedback-media-type-field">
              <span id="feedbackMediaTypeLabel">作品类型</span>
              <div class="feedback-choice feedback-media-type" role="group" aria-labelledby="feedbackMediaTypeLabel">
                ${["电影解说", "电视剧解说", "短剧混剪", "其他"].map((item, index) => `<button class="${index === 0 ? "active" : ""}" type="button" data-action="toast">${item}</button>`).join("")}
              </div>
            </div>
            ${metricFields.map(([label, suffix]) => `
              <label class="feedback-field ${suffix ? "has-suffix" : ""}">
                <span>${label}</span>
                ${suffix ? `
                  <span class="feedback-input-with-suffix">
                    <input class="text-input" placeholder="待录入" aria-label="${label}" />
                    <em class="feedback-metric-suffix" aria-hidden="true">${suffix}</em>
                  </span>` : `<input class="text-input" placeholder="待录入" aria-label="${label}" />`}
              </label>`).join("")}
          </div>

          <div class="feedback-note-row">
            <label class="feedback-field">
              <span>备注</span>
              <input class="text-input" placeholder="填写真实发布后的表现备注" aria-label="备注" />
            </label>
          </div>

          <label class="script-capture">
            <span>文案内容 <em>与上方数据一起保存</em></span>
            <textarea aria-label="文案内容" placeholder="可以粘贴已经发布的完整文案；如果暂时没有文案，只填上方数据也会保存到账号画像。"></textarea>
          </label>
        </div>
      </section>

      <aside class="surface interactive feedback-library-panel">
        <div class="surface-inner">
          <div class="feedback-library-head">
            <div class="panel-title">${icon("database")}反馈库画像</div>
            <span>已学习 0 条</span>
          </div>
          <p class="feedback-library-copy">下次生成文案时会读取这里的经验，避免反复踩同样的节奏和题材问题。</p>
          <div class="feedback-score-card"><span>平均反馈分</span><b>暂无</b><em>录入真实反馈后再计算账号画像</em></div>
          <div class="feedback-stat-list">${libraryStats.map(([label, value]) => `<div><span>${label}</span><b>${value}</b></div>`).join("")}</div>
          <div class="feedback-distribution">
            <div class="feedback-block-title">${icon("pie-chart")}来源分布</div>
            <div class="distribution-bars">
              ${["软件提取", "用户上传", "数据反馈"].map(label => `<span style="--w:0%"><b>${label}</b><em>0 条</em></span>`).join("")}
            </div>
          </div>
          <div class="feedback-samples">
            <div class="feedback-block-title">${icon("quote")}高分样本参考</div>
            <div class="empty-panel compact">${icon("inbox")}暂无真实高分样本。保存带完整文案的数据反馈后，会自动参与画像计算。</div>
          </div>
        </div>
      </aside>
    </div>`;
}

function transcodeView() {
  return `
    <div class="workspace single transcode-simple-layout">
      <section class="surface interactive transcode-workbench">
        <div class="surface-inner">
          <div class="transcode-simple-head">
            <div>
              <div class="transcode-tool-mark">${icon("disc-3")}</div>
              <div>
                <div class="panel-title">${icon("grid-2x2")}视频转码工具</div>
                <p>MKV 无损转 MP4，批量处理，默认保留原画质和原音频。</p>
              </div>
            </div>
            <div class="transcode-status-controls">
              <div class="transcode-simple-tabs" role="tablist" aria-label="转码状态">
                <button class="active" type="button" data-action="toast">正在转换 <b>0</b></button>
                <button type="button" data-action="toast">转换完成 <b>0</b></button>
                <button type="button" data-action="toast">需处理 <b>0</b></button>
              </div>
              <button class="btn compact muted transcode-clear-records" type="button" data-action="toast" disabled>${icon("trash-2")}清理记录</button>
            </div>
          </div>

          <div class="transcode-steps" aria-label="转码操作步骤">
            <label class="transcode-step output-step">
              <span><b>1</b>输出文件夹</span>
              <span class="transcode-select">
                <select aria-label="输出文件夹"><option>桌面 / 最近导出目录</option><option>与源文件夹相同</option></select>
                ${icon("chevron-down")}
              </span>
            </label>
            <div class="transcode-step"><span><b>2</b>添加 MKV 文件</span><button class="btn compact" type="button" data-action="toast">${icon("upload")}添加文件</button></div>
            <div class="transcode-step"><span><b>3</b>开始转换</span><button class="btn compact primary" type="button" data-action="toast">${icon("play")}开始转换</button></div>
          </div>

          <button class="transcode-dropzone" type="button" data-dropzone data-action="toast">
            <span>${icon("disc-3")}</span>
            <b>点击选择 MKV 文件</b>
            <small>支持批量添加，默认无损封装为 MP4</small>
          </button>

          <div class="transcode-queue-empty">
            <span>${icon("list-checks")}待机 · 0%</span>
            <p>等待添加文件</p>
          </div>

          <div class="transcode-action-bar">
            <div><b>待机</b><span>输出：桌面 / 最近导出目录 · 保留原音频 · 队列 0 个</span></div>
            <button class="btn" type="button" data-action="toast">${icon("plus")}添加文件</button>
            <button class="btn" type="button" data-action="toast">${icon("folder-open")}输出目录</button>
            <button class="btn muted" type="button" data-action="toast" disabled>${icon("trash-2")}清理记录</button>
            <button class="btn primary" type="button" data-action="toast">${icon("play")}开始转换</button>
          </div>
        </div>
      </section>
    </div>`;
}

function voiceStep(stateName, index, iconName, title, detail) {
  return `
    <span class="voice-step ${stateName}">
      <span class="voice-step-mark">${icon(iconName)}<em>${index}</em></span>
      <span class="voice-step-copy"><b>${escapeHtml(title)}</b><small>${escapeHtml(detail)}</small></span>
    </span>`;
}

function voiceBars() {
  return Array.from({ length: 48 }).map((unused, index) => {
    const peak = 8 + ((index * 13 + 7) % 27);
    const delay = -((index % 12) * 0.07);
    const tempo = 0.82 + ((index % 5) * 0.08);
    return `<i style="--bar:${peak}; --delay:${delay.toFixed(2)}s; --tempo:${tempo.toFixed(2)}s;"></i>`;
  }).join("");
}

function voiceCloneView() {
  return `
    <div class="workspace voice-layout voice-redesign">
      <section class="surface interactive voice-workbench">
        <div class="surface-inner voice-workbench-inner">
          <header class="voice-command-strip" aria-label="声音克隆任务轨道">
            <div class="voice-command-copy">
              <span class="voice-kicker">${icon("audio-waveform")}声音克隆</span>
              <h2>述影声音克隆</h2>
              <p aria-live="polite">等待上传样本与文案</p>
              <div class="voice-engine-strip" aria-label="当前声音与引擎">
                <span>${icon("cpu")}声音克隆 · 待启动</span>
                <span>${icon("mic-2")}未选择客户声音</span>
              </div>
            </div>
            <div class="voice-step-rail" aria-label="克隆流程档位">
              ${voiceStep("active", "01", "upload-cloud", "上传样本", "把客户原声放进工位")}
              ${voiceStep("waiting", "02", "sparkles", "声音克隆", "等待上传样本")}
              ${voiceStep("waiting", "03", "folder-plus", "满意入库", "从用户库选择声音")}
              ${voiceStep("waiting", "04", "audio-waveform", "生成配音", "填文案后生成")}
            </div>
            <div class="voice-command-actions">
              <button class="btn compact" type="button" data-action="toast">${icon("upload")}上传样本</button>
              <button class="btn primary" type="button" data-action="toast" disabled>${icon("sparkles")}声音克隆</button>
            </div>
          </header>

          <div class="voice-flow-grid">
            <section class="voice-script-studio" aria-label="解说文案与生成参数">
              <div class="voice-script-topline">
                <div class="panel-title">${icon("message-square-text")}解说文案</div>
                <div class="voice-script-metrics"><span>0 字</span><span>约 00:00</span><span>标准语速</span></div>
              </div>
              <textarea class="voice-script-input" rows="13" aria-label="解说文案" placeholder="粘贴要配音的解说文案。试听会截取前 120 字，完整生成会使用全文。"></textarea>
              <footer class="voice-script-toolbar">
                <div class="voice-script-actions">
                  <button class="btn compact" type="button" data-action="toast">${icon("clipboard")}粘贴文案</button>
                  <button class="btn compact voice-punctuate-btn" type="button" data-action="toast" disabled>${icon("sparkles")}一键添加标点</button>
                  <button class="btn compact muted" type="button" data-action="toast">${icon("trash-2")}清空</button>
                  <button class="btn compact muted" type="button" data-action="toast">${icon("rotate-ccw")}恢复语速</button>
                </div>
                <label class="voice-speed-strip" style="--voice-speed-position:50%;">
                  <span class="voice-speed-head"><b>语速</b><em>标准语速</em></span>
                  <div class="voice-speed-control">
                    <output class="voice-speed-bubble" aria-hidden="true">标准语速</output>
                    <input type="range" min="0" max="100" step="1" value="50" aria-label="语速" />
                  </div>
                  <div class="voice-speed-ticks" aria-hidden="true">
                    <span class="voice-speed-tick labelled"></span><span class="voice-speed-tick"></span><span class="voice-speed-tick current"></span><span class="voice-speed-tick"></span><span class="voice-speed-tick labelled"></span>
                  </div>
                </label>
              </footer>
            </section>

            <aside class="voice-side-rail" aria-label="客户声音克隆与用户库">
              <section class="voice-clone-station" aria-label="克隆工位">
                <div class="voice-drawer-head">
                  <div><div class="panel-title">${icon("map-pin")}克隆工位</div><p>先上传客户原声到这里</p></div>
                  <span class="voice-state-pill">空工位</span>
                </div>
                <button class="voice-clone-drop" type="button" data-dropzone data-action="toast">
                  <span>${icon("upload-cloud")}</span>
                  <b>上传待克隆声音</b>
                  <small>WAV、MP3、M4A、FLAC、OGG、AAC · 单个 80MB 内</small>
                </button>
                <div class="voice-clone-slot">
                  <span class="voice-slot-icon muted">${icon("mic-2")}</span>
                  <div class="voice-slot-copy"><small>克隆位置</small><b>等待客户原声</b><em>上传后先停在这里，不会直接混进用户库。</em></div>
                </div>
                <div class="voice-station-actions">
                  <button class="btn compact" type="button" data-action="toast" disabled>${icon("play")}试听样本</button>
                  <button class="btn compact" type="button" data-action="toast" disabled>${icon("circle-play")}试听候选</button>
                  <button class="btn compact muted" type="button" data-action="toast" disabled>${icon("trash-2")}清空工位</button>
                  <button class="voice-clone-submit" type="button" data-action="toast" disabled>${icon("sparkles")}<span><b>声音克隆</b><small>先上传客户声音</small></span></button>
                  <button class="voice-clone-submit approve" type="button" data-action="toast" disabled>${icon("folder-plus")}<span><b>满意入库</b><small>先生成候选</small></span></button>
                </div>
              </section>

              <section class="voice-library-drawer" aria-label="用户声库">
                <div class="voice-drawer-head">
                  <div><div class="panel-title">${icon("folder-open")}用户声库</div><p>满意入库后会保存到这里</p></div>
                  <span class="voice-state-pill">空库</span>
                </div>
                <div class="voice-library-list" aria-label="已保存客户声音">
                  <div class="voice-library-empty">${icon("mic-2")}<b>还没有客户声音</b><small>先在克隆工位生成候选，试听满意后保存到本机。</small></div>
                </div>
                <div class="voice-library-actions">
                  <button class="btn compact" type="button" data-action="toast" disabled>${icon("play")}试听当前声音</button>
                  <button class="btn compact" type="button" data-action="toast" disabled>${icon("audio-lines")}检测声音</button>
                </div>
              </section>
            </aside>
          </div>

          <section class="voice-listen-deck" aria-label="成品监听台">
            <div class="voice-deck-head">
              <div><div class="panel-title">${icon("headphones")}成品监听台</div><p>生成试听或完整配音后，可在这里播放和拖动进度。</p></div>
              <span>待生成</span>
            </div>
            <div class="voice-transport">
              <button class="voice-play-main" type="button" data-action="toast" disabled aria-label="播放生成音频">${icon("play")}</button>
              <div class="voice-timeline-wrap">
                <div class="voice-track-title"><b>等待生成音频</b><em>声音克隆</em></div>
                <div class="voice-time-row"><time>00:00</time><span>00:00</span><time>--:--</time></div>
                <input class="voice-audio-range" type="range" min="0" max="1" value="0" aria-label="拖动试听进度" disabled />
                <div class="voice-wave-rail is-empty" aria-hidden="true" style="--voice-wave-progress:0%">${voiceBars()}<span style="width:0%"></span></div>
              </div>
              <button class="voice-icon-action" type="button" data-action="toast" disabled aria-label="打开生成音频所在位置" title="打开音频">${icon("folder-open")}</button>
            </div>
            <div class="voice-generate-rail" aria-label="配音操作">
              <button class="voice-action-card voice-start" type="button" data-action="toast">${icon("power")}<span><b>启动声音克隆</b><small>检测并预热声音克隆</small></span></button>
              <button class="voice-action-card" type="button" data-action="toast" disabled>${icon("play")}<span><b>生成试听</b><small>先选择声音并填写文案</small></span></button>
              <button class="voice-action-card primary" type="button" data-action="toast" disabled>${icon("audio-waveform")}<span><b>生成完整配音</b><small>先选择声音并填写文案</small></span></button>
            </div>
          </section>
        </div>
      </section>
    </div>`;
}

function sourceMaterialView() {
  const links = [
    ["素材站入口", "source.example"],
    ["网盘素材库", "pan.example"],
    ["原片资料夹", "folder.local"],
  ];
  return `
    <div class="workspace source-link-workbench">
      <section class="surface interactive source-link-panel">
        <div class="surface-inner">
          <header class="source-link-head">
            <div>
              <div class="panel-title">${icon("cloud")}原片素材网</div>
              <p>这里放用户自己的素材网站入口。添加 URL 后会生成一个方框，点击方框跳转到对应网页。</p>
            </div>
            <span>${links.length} 个网址</span>
          </header>

          <div class="source-link-add" data-stop>
            <label><span>方框名字</span><input class="text-input" placeholder="例如：VJ 视频素材" aria-label="方框名字" /></label>
            <label><span>网址 URL</span><input class="text-input" placeholder="粘贴百度网盘或素材站 URL" aria-label="网址 URL" inputmode="url" /></label>
            <button class="btn primary" type="button" data-action="toast">${icon("plus")}添加网址</button>
          </div>

          <div class="source-link-grid" aria-label="素材网站入口">
            ${links.map(([name, host]) => `
              <article class="source-link-card">
                <button class="source-link-delete-trigger" type="button" data-action="toast" aria-label="删除 ${escapeHtml(name)}">${icon("trash-2")}</button>
                <button class="source-link-jump" type="button" data-action="toast" aria-label="打开 ${escapeHtml(name)}">
                  <span>${icon("external-link")}</span>
                  <b>${escapeHtml(name)}</b>
                  <em>${escapeHtml(host)}</em>
                </button>
              </article>`).join("")}
          </div>
        </div>
      </section>
    </div>`;
}

function resourceCenterView() {
  const tabs = ["全部", "内置对标", "软件提取", "用户上传", "数据反馈", "文案", "字幕"];
  const rows = [
    ["内置对标分析 · 电影悬疑", "九项只读对标分析之一，用于查看全文和拆解结构。", "内置对标", "文案", "只读", "安装内置"],
    ["视频提取字幕草稿", "视频字幕和识别定稿会沉淀到这里。", "软件提取", "字幕", "需确认", "刚刚"],
    ["用户上传文案样本", "TXT/MD 文案可手动添加，供后续创作参考。", "用户上传", "文案", "可学习", "今天"],
  ];
  return `
    <div class="workspace resource-layout learning-library">
      <section class="surface interactive learning-main">
        <div class="surface-inner">
          <header class="learning-head">
            <div>
              <div class="panel-title">${icon("library")}学习库</div>
              <p>沉淀用户真实文案与字幕，并随首次安装提供九项只读对标分析资料。内置对标可查看全文，但不参与个人训练，也不能编辑或删除。</p>
            </div>
            <div class="learning-head-actions">
              <button class="btn" type="button" data-action="toast">${icon("file-plus-2")}添加资料</button>
              <button class="btn primary" type="button" data-action="toast">${icon("package-check")}一键导出</button>
            </div>
          </header>

          <div class="learning-metrics" aria-label="学习库概览">
            <article><span>总资料</span><b>3</b><em>含 1 项只读内置对标</em></article>
            <article><span>软件提取</span><b>1</b><em>视频字幕和识别定稿</em></article>
            <article><span>用户上传</span><b>1</b><em>TXT/MD 文案可手动添加</em></article>
            <article><span>数据反馈</span><b>0</b><em>用户保存的发布文案</em></article>
          </div>

          <div class="learning-toolbar">
            <label class="learning-search">${icon("search")}<input aria-label="搜索学习库" placeholder="搜索标题、类型、状态或标签" /></label>
            <button class="btn compact" type="button" data-action="toast">${icon("search-check")}搜索</button>
            <button class="btn compact" type="button" data-action="toast">${icon("check-square")}全选当前</button>
            <button class="btn compact muted" type="button" data-action="toast">${icon("square")}取消选择</button>
            <button class="btn compact" type="button" data-action="toast" disabled>${icon("trash-2")}删除选中</button>
          </div>

          <div class="resource-tabs learning-tabs" role="group" aria-label="学习库筛选">
            ${tabs.map((tab, index) => `<button class="${index === 0 ? "active" : ""}" type="button" data-action="toast">${tab}</button>`).join("")}
          </div>

          <div class="learning-selection-bar">
            <span>${icon("check-circle-2")}已选 <b>0</b> 项</span>
            <em>内置对标不参与选择、编辑或删除，只允许打开查看全文。</em>
          </div>

          <div class="learning-table" role="table" aria-label="学习库资料列表">
            <div class="learning-row learning-row-head" role="row"><span>选择</span><span>资料</span><span>来源</span><span>状态</span><span>更新</span><span>操作</span></div>
            ${rows.map(([title, detail, source, type, status, updated], index) => {
              const readonly = index === 0;
              const danger = status === "需确认";
              return `
                <article class="learning-row ${danger ? "attention" : ""} ${readonly ? "readonly" : ""}" role="row">
                  ${readonly ? `<span class="learn-check readonly">${icon("lock-keyhole")}</span>` : `<label class="learn-check"><input type="checkbox" /><span>${icon("check")}</span></label>`}
                  <div class="learn-asset">
                    <i>${icon(type === "字幕" ? "captions" : "file-text")}</i>
                    <div>
                      <div class="learn-title-line"><b>${escapeHtml(title)}</b>${readonly ? `<span class="learn-readonly-badge">${icon("lock-keyhole")}内置对标 · 只读</span>` : ""}</div>
                      <p>${escapeHtml(detail)}</p>
                      <div class="learn-tags"><em>${escapeHtml(type)}</em><em>${escapeHtml(source)}</em></div>
                    </div>
                  </div>
                  <span class="learn-source">${escapeHtml(source)}<small>${escapeHtml(type)} · TXT</small></span>
                  <span class="learn-status ${danger ? "warn" : ""} ${readonly ? "readonly" : ""}">${icon(readonly ? "lock-keyhole" : danger ? "triangle-alert" : "badge-check")}${escapeHtml(status)}</span>
                  <time>${escapeHtml(updated)}</time>
                  <div class="learn-actions ${readonly ? "readonly" : ""}">
                    <button type="button" data-action="toast">${icon("eye")}${readonly ? "查看全文" : "打开"}</button>
                    ${readonly ? "" : `<button type="button" data-action="toast">${icon("pencil")}编辑</button><button type="button" data-action="toast">${icon("trash-2")}删除</button>`}
                  </div>
                </article>`;
            }).join("")}
          </div>
        </div>
      </section>

      <aside class="surface interactive learning-side">
        <div class="surface-inner">
          <section class="learning-side-block import-block">
            <div class="panel-title">${icon("upload-cloud")}添加到学习库</div>
            <div class="learning-drop">${icon("file-up")}<b>拖入或选择资料</b><p>支持 TXT/MD 文案。视频、成片和音频只保留在对应任务输出，不写入学习库。</p><button class="btn primary full-btn" type="button" data-action="toast">${icon("folder-plus")}选择文件</button></div>
            <div class="learning-import-list"><button type="button" data-action="toast">${icon("clipboard")}粘贴文案</button><button type="button" data-action="toast">${icon("folder-plus")}新建资料夹</button></div>
          </section>
          <section class="learning-side-block export-block">
            <div class="panel-title">${icon("download")}导出与备份</div>
            <div class="export-choice active"><b>一键导出全库</b><span>ZIP · 含索引 JSON、TXT/MD 文案和字幕</span></div>
            <div class="export-choice"><b>只导出选中 0 项</b><span>适合交给另一台电脑或当前项目复用</span></div>
            <button class="btn primary full-btn" type="button" data-action="toast">${icon("package-check")}开始导出</button>
          </section>
          <section class="learning-side-block">
            <div class="panel-title">${icon("history")}最近动作</div>
            <div class="learning-log"><span><b>刚刚</b> 软件提取：视频提取字幕草稿</span><span><b>今天</b> 用户上传：用户上传文案样本</span></div>
          </section>
        </div>
      </aside>
    </div>`;
}

function skillReviewView() {
  const filters = [
    ["全部", "layout-list", "3"], ["系统内置", "shield-check", "2"], ["用户导入", "folder-plus", "1"], ["自动匹配", "workflow", "2"],
    ["安全模式", "shield-check", "2"], ["已停用", "pause", "0"], ["禁止自动匹配", "eye-off", "0"], ["只读保护", "lock", "1"], ["已拦截", "shield-alert", "0"],
  ];
  const skills = [
    ["视频识别文案", "系统内置", "读取视频画面、字幕、音频和证据包后生成可追问文案。", "安全模式", "识别文案"],
    ["爆款重构", "系统内置", "按原稿结构重新建立观看角度，生成硬增量解说稿。", "自动匹配", "重构"],
    ["口播文案增强", "用户导入", "用户安装的文案补强能力，已通过结构审查。", "安全模式", "文案"],
  ];
  return `
    <div class="skill-review-screen" data-dropzone="skill">
      <header class="skill-review-hero">
        <div><h1>Skill 能力库</h1><p>安装视频识别文案、爆款改写和口播文案能力。选中能力包后，述影会自动审查；坏包不会进入生成流程。</p></div>
      </header>

      <section class="surface interactive skill-manager-panel">
        <div class="surface-inner">
          <div class="skill-manager-head">
            <div class="skill-manager-title">
              <span class="skill-manager-mark">${icon("table-2")}</span>
              <div><h2>能力管理</h2><p>查看用途、审查结果、调用状态和用户安装的 Skill。</p></div>
            </div>
            <div class="skill-manager-actions">
              <button class="btn compact" type="button" data-action="toast">${icon("refresh-cw")}刷新</button>
              <button class="btn compact success" type="button" data-action="toast">${icon("package-plus")}安装 Skill</button>
              <button class="btn compact muted" type="button" data-action="toast">${icon("folder-open")}导入目录</button>
            </div>
          </div>

          <div class="skill-scan-strip">
            ${[["全部能力", "3"], ["系统内置", "2"], ["用户导入", "1"], ["已拦截", "0"]].map(([label, value]) => `<div class="skill-stat"><span>${label}</span><b>${value}</b></div>`).join("")}
            <div class="skill-stat review-status"><span>状态</span><b>能力管理器已接入</b></div>
          </div>

          <div class="skill-review-toolbar">
            <label class="skill-search-box">${icon("search")}<input aria-label="搜索能力" placeholder="搜索名称、说明、触发词或拦截原因" /></label>
            <button class="btn compact" type="button" data-action="toast">${icon("search-check")}搜索</button>
            <button class="btn compact muted" type="button" data-action="toast" disabled>${icon("x")}清空</button>
          </div>

          <div class="skill-filter-tabs" role="tablist" aria-label="能力筛选">
            ${filters.map(([label, iconName, count], index) => `<button class="${index === 0 ? "active" : ""}" type="button" data-action="toast">${icon(iconName)}<span>${label}</span><b>${count}</b></button>`).join("")}
          </div>

          <div class="skill-explain-grid">
            <div>${icon("shield-check")}<span>安全审查 Agent</span><b>每个上传包都要过结构、全包内容和权限检查。</b></div>
            <div>${icon("shield-alert")}<span>坏包拦截</span><b>校验失败的用户包不会进入可调用能力列表。</b></div>
            <div>${icon("workflow")}<span>调度 Agent</span><b>先检查关键词和适用流程，再把命中的 Skill 装进本次生成。</b></div>
          </div>

          <div class="skill-gate-grid">
            <div>${icon("badge-check")}<span>直接选择</span><b>支持 SKILL.md、整个 Skill 文件夹和 ZIP 压缩包。</b></div>
            <div>${icon("lock")}<span>权限隔离</span><b>外部权限会被忽略，不会拿到系统权限。</b></div>
            <div>${icon("shield-alert")}<span>坏包拦截</span><b>提示注入、密钥外传、高危命令和恶意附件不会入库。</b></div>
            <div>${icon("file-check-2")}<span>安全清理</span><b>缓存自动删除，只保留文案规则和静态资料。</b></div>
          </div>

          <div class="skill-section-head">
            <div>${icon("list-checks")}<span>可用能力</span><b>3</b></div>
          </div>

          <div class="skill-card-list">
            ${skills.map(([title, source, desc, tag, asset], index) => `
              <article class="skill-card ${index < 2 ? "active" : ""}">
                <div class="skill-card-icon">${icon(index < 2 ? "shield-check" : "clapperboard")}</div>
                <div class="skill-card-body">
                  <div class="skill-card-head">
                    <div><h3>${title}</h3><div class="skill-tags"><span>${source}</span><span>${tag}</span></div></div>
                    <span class="skill-asset-pill">${asset}</span>
                  </div>
                  <p>${desc}</p>
                  <div class="skill-review-meta"><span>${icon("shield-check")}<b>审查通过</b><em>96 分</em></span><span>${icon("tag")}<b>版本</b><em>v1.0</em></span></div>
                  <div class="skill-source-note">${icon("shield-check")}<span>来源说明：${source === "用户导入" ? "用户导入的能力，可通过导入目录管理文件。" : "系统内置能力，安装位置已隐藏。"}</span></div>
                  <div class="skill-reason">${icon("workflow")}<span>调用说明：根据任务语义判断是否装入本次生成。</span></div>
                  <div class="skill-card-actions">
                    <button class="btn compact" type="button" data-action="toast">${icon("panel-right-open")}查看详情</button>
                    ${source === "用户导入" ? `<button class="btn compact muted" type="button" data-action="toast">${icon("pause")}停用</button><button class="btn compact danger" type="button" data-action="toast">${icon("trash-2")}删除</button>` : ""}
                  </div>
                </div>
              </article>`).join("")}
          </div>
        </div>
      </section>
    </div>`;
}

function settingsView() {
  const cfg = state.provider;
  return `<section class="local-settings">
    <h2>模型设置</h2>
    <p>可接入自己的聚合服务或本机推理服务。三个输入框都留空时，读取启动服务时提供的环境变量。</p>
    <form id="provider-settings" autocomplete="off">
      <label>接口协议<select name="protocol">${[["openai","OpenAI 兼容对话"],["responses","OpenAI Responses"],["anthropic","Anthropic Messages"]].map(([key,name])=>`<option value="${key}" ${cfg.protocol===key?"selected":""}>${name}</option>`).join("")}</select></label>
      <label>服务地址<input type="url" name="url" value="${escapeHtml(cfg.url)}" placeholder="服务商提供的基础地址，含版本路径"></label>
      <label>模型名<input name="model" value="${escapeHtml(cfg.model)}" placeholder="服务列表中的模型标识"></label>
      <label>访问令牌<input type="password" name="token" autocomplete="new-password" placeholder="${cfg.token?"已在当前标签页填写，留空保留":"仅按需填写，不写入文件"}"></label>
      <p>页面中的设置仅保存在当前标签页内存。切换服务地址时请重新填写令牌。</p>
      <div class="local-actions"><button type="button" class="btn" data-action="clear-provider">清空设置</button>
      <button type="submit" class="btn primary">保存并打开对话</button></div>
    </form>
  </section>`;
}
function toolView(type) {
  if (type === "feedback") return dashboardView();
  if (type === "transcode") return transcodeView();
  if (type === "voice") return voiceCloneView();
  if (type === "source") return sourceMaterialView();
  if (type === "skill-review") return skillReviewView();
  if (type === "resource") return resourceCenterView();
  if (type === "settings") return settingsView();
  return dashboardView();
}

function pageContent(page) {
  if (state.page === "home") return pageChrome(settingsView());
  if (state.page === "benchmark") return pageChrome(benchmarkIntroView());
  if (state.page === "video") return pageChrome(videoExtractView());
  if (state.page === "subtitle") return pageChrome(subtitleExtractView());
  if (state.page === "proof") return pageChrome(proofView());
  if (state.page === "model-official") return pageChrome(modelOfficialView(), "model-official-page");
  if (state.page === "recognition") return pageChrome(recognitionView());
  if (["rewrite", "selected", "merge"].includes(state.page)) return pageChrome(scriptWorkbenchView(state.page));
  return pageChrome(toolView(state.page));
}

function renderToast() {
  if (!state.toast) return "";
  const toast = typeof state.toast === "object" ? state.toast : { title: "述影提示", copy: state.toast };
  return `
    <div class="toast-stack" aria-live="polite">
      <div class="toast">
        ${icon("info")}
        <div>
          <b>${escapeHtml(toast.title || "述影提示")}</b>
          <p>${escapeHtml(toast.copy || "")}</p>
        </div>
      </div>
    </div>`;
}

function render() {
  const page = pages[state.page] || pages.benchmark;
  document.title = `述影AI - ${page.title || page.label}`;
  app.innerHTML = `
    <div class="app-stage">
      <section class="client-window ${state.page === "model-official" ? "model-official-window" : ""}" aria-label="述影网页工作台">
        <div class="app-shell ${state.sidebarCollapsed ? "sidebar-collapsed" : ""} ${state.page === "model-official" ? "page-model-official" : ""}">
          ${sidebar()}
          <main class="main ${state.page === "model-official" ? "model-official-main" : ""}">
            ${topbar(page)}
            <section class="content">
              ${pageContent(page)}
            </section>
          </main>
        </div>
        
        ${renderToast()}
      </section>
    </div>`;
  if (window.lucide) {
    window.lucide.createIcons({ attrs: { "stroke-width": 1.9 } });
  }
}

function showToast(copy = "此操作只展示原型界面，尚未连接处理模块。", title = "述影提示") {
  state.toast = { title, copy };
  render();
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => {
    state.toast = null;
    render();
  }, 1800);
}

app.addEventListener("click", event => {
  const target = event.target.closest("[data-action]");
  if (!target) return;
  const action = target.dataset.action;
  if (action === "nav" || action === "configure") {
    state.page = action === "configure" ? "settings" : target.dataset.page;
    state.toast = null;
    render();
  } else if (action === "toggle-sidebar") {
    state.sidebarCollapsed = !state.sidebarCollapsed;
    render();
  } else if (action === "clear-provider") {
    state.provider = {url:"",model:"",token:"",protocol:"openai"};
    render();
  } else if (action === "new-chat" && !state.busy) {
    state.messages = []; state.prompt = ""; render();
  } else if (action === "send") {
    void sendMessage();
  } else if (action === "toast") {
    showToast();
  }
});

app.addEventListener("input", event => {
  if (event.target.dataset.input === "prompt") state.prompt = event.target.value;
});
app.addEventListener("keydown", event => {
  if (event.target.dataset.input === "prompt" && event.ctrlKey && event.key === "Enter") {
    event.preventDefault(); void sendMessage();
  }
});
app.addEventListener("submit", event => {
  event.preventDefault();
  if (event.target.id !== "provider-settings") return;
  const values = Object.fromEntries(new FormData(event.target));
  for (const key of Object.keys(values)) values[key] = values[key].trim();
  if (values.url === state.provider.url && !values.token) values.token = state.provider.token;
  state.provider = values; state.page = "model-official"; render();
});

async function sendMessage(){
  if (state.busy || !state.prompt.trim()) return;
  const prompt = state.prompt.trim();
  state.busy = true; state.prompt = "";
  state.messages.push({speaker:"我", text:prompt}); render();
  try {
    const response = await fetch("/api/chat", {method:"POST", headers:{"Content-Type":"application/json"},
      body:JSON.stringify({config:state.provider, prompt})});
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "请求失败，请检查设置。");
    state.messages.push({speaker:"模型", text:data.text});
  } catch (error) {
    state.messages.push({speaker:"提示", text:error.message});
    if (!state.prompt) state.prompt = prompt;
  } finally {
    state.busy = false; render();
    const thread = document.querySelector(".local-chat .chat-thread");
    if (thread) thread.scrollTop = thread.scrollHeight;
  }
}
render();
