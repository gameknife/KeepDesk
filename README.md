# Personal Dashboard

随时打开的个人信息聚合台。支持编译成 **Windows 单文件绿色桌面应用 (`PersonalDashboard.exe`)**（基于 Tauri 2 + 系统 WebView2，双击即用、随身携带），同时保留原有的 Go 网页服务与 Docker 部署方式。

## 桌面绿色版（推荐）

Windows 10/11 x64 可直接双击根目录的 **`PersonalDashboard.exe`** 启动，无需打开浏览器或终端，关闭窗口即退出。应用使用系统内置的 [Microsoft Edge WebView2 Runtime](https://developer.microsoft.com/microsoft-edge/webview2/)。

- **开箱即用**：把 `PersonalDashboard.exe` 复制到任意可写空目录双击，首次运行会自动用内置模板生成 `config.json`。
- **随身携带**：把 `PersonalDashboard.exe` 和同目录的 `config.json` 一起拷贝到 U 盘或新电脑，所有项目、入口、股票与 RSS 订阅原样保留；分发给他人只需单个 `PersonalDashboard.exe`。
- **本地数据**：配置保存在 EXE 同目录的 `config.json`（含自动备份 `config.json.bak`），WebView2 缓存保存在 `.private/webview/`。点击服务入口、新闻和项目链接会自动用系统默认浏览器打开。

### 构建 Windows 绿色版

需要安装 Rust stable（MSVC x64）、Visual Studio C++ 构建工具和 Windows SDK。在项目根目录执行：

```powershell
.\scripts\build-app.ps1
```

产物为根目录的 `PersonalDashboard.exe`。

## 四大板块

- **项目进度**（重点）— 手填进度 / 状态 / 待办 / 里程碑；填上 `repo` 字段还会实时拉 GitHub 的最近提交、Issues、Stars。点卡片看详情（纯黑背景），支持直接勾选/编辑待办与里程碑。
- **服务入口**（重点）— 常用服务的快捷入口，按分类分组，支持搜索与全屏启动台。
- **投资行情** — 股票/指数/加密走 Yahoo Finance 实时行情（免费、无需 key）。
- **最新消息** — 你关注的 RSS/Atom 源，后台实时抓取、合并、按时间排序。

视觉：总览页是流动渐变背景（内置多套配色，夜间自动切换深色系）；详情页是纯黑背景，专注看文字。

## 网页 / Go 服务模式（可选）

仍可用 Go 1.21+ 运行原有网页版：

```bash
cd personal-dashboard
go run .
```

然后浏览器打开 http://localhost:8787

编译成单个可执行文件（之后双击或命令行直接运行，不再需要 Go）：

```bash
# Windows
go build -o personal-dashboard.exe .
# macOS / Linux
go build -o personal-dashboard .
```

自定义端口：`go run . -addr :9000`

## 配置

所有内容在 `config.json` 里编辑（首次从 `config.example.json` 复制而来）。改完点页面右上角的 ↻ 即可热重载，无需重启。

字段说明：

- `title` / `subtitle` — 顶栏标题。
- `github_token` — 可选。填上 GitHub Personal Access Token 可提高拉取频率上限（私有仓库必填）。留空也能用公开仓库。
- `projects[]` — `name`、`description`、`progress`(0-100)、`status`、`repo`("owner/name"，可选，填了就拉实时数据)、`url`、`todos[{text,done}]`、`milestones[{label,done}]`。
- `services[]` — `name`、`url`、`description`、`category`、`icon`(emoji)。
- `investments.holdings[]` — `type` 为 `"crypto"`（填 `coingecko_id` 走实时行情）或 `"manual"`（填 `price` 手动价格）；`amount` 持仓量，`cost_basis` 每单位成本。CoinGecko ID 见 https://api.coingecko.com/api/v3/coins/list 。
- `news.feeds[]` — `name` + RSS/Atom `url`；`max_items` 控制总条数。

> `config.json` 已加入 `.gitignore`（可能含 token / 私人持仓），提交到 git 时不会带上。

## 数据刷新

页面每 5 分钟自动刷新一次实时数据，也可随时点 ↻。后端对 GitHub / CoinGecko / RSS 都有 2–5 分钟缓存，避免频繁打接口。

## 页面内设置与背景

右上角三个按钮：

- 🎨 换背景配色 — 内置多套 OpenAI 风格的流动渐变（蔚蓝 / 珊瑚 / 青碧 / 天青 / 霞紫 / 暮粉 / 翠绿 / 暖阳 / 靛蓝）。每次打开页面随机一套，点按钮随机切到下一套。想加配色就改 `web/app.js` 里的 `PALETTES`。
- ⚙ 设置 — 直接在页面上配置所有数据源（基本信息、项目、服务入口、投资持仓、新闻源），保存后写回 `config.json` 并立即生效，无需手动改文件或重启。
- ↻ 刷新 — 重新拉取全部实时数据。

## Docker 部署

镜像为多阶段构建，最终是一个 Alpine + 静态二进制（含 ca-certificates，HTTPS 行情/新闻可用）。前端和配置模板都已 `go:embed` 进二进制。

### 配置：模板 vs 实际

- `config.example.json` —— **模板**，随代码提交，也被嵌进二进制。
- `config.json` —— **实际配置**，由程序读写（页面保存即写这里），已在 `.gitignore`，不提交。
- 容器里实际配置放在挂载卷 `/data/config.json`。**首次启动若该文件不存在，程序自动用内置模板生成一份**，因此空目录即可直接运行；之后在页面里改或直接编辑 `./data/config.json` 都会持久化（含自动备份 `config.json.bak`）。

### docker compose（推荐）

```bash
docker compose up -d --build
```

打开 http://服务器IP:8787 。配置持久化在宿主机 `./data/` 目录。

### 纯 docker

```bash
docker build -t personal-dashboard .
docker run -d --name personal-dashboard -p 8787:8787 -v "$(pwd)/data:/data" --restart unless-stopped personal-dashboard
```

### 自定义

- 改端口：映射改成 `-p 9000:8787` 即可（容器内固定 8787）。
- 想用现成配置：把你的 `config.json` 放进挂载目录 `./data/` 再启动，程序就不会用模板覆盖（只在文件缺失时才生成）。
- 数据源说明见上文「配置」一节；GitHub Token、股票代码、RSS 源等都在页面 ⚙ 设置里改，或直接编辑 `./data/config.json`。
