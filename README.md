# 知序 · KeepDesk

随时打开、一屏总览的个人桌面工作台原生应用，隶属于 **知系 · Keep Suite** 产品家族，共享 [keep-suite-kit](https://github.com/gameknife/keep-suite-kit) 视觉规范、品牌固化资产、无边框窗口壳层与端到端加密 COS 同步引擎。

> 已完全移除旧版 Go Web 服务与 Docker 部署模式，统一为纯本地原生 Tauri 2 桌面应用（无移动端）。

## 界面预览（玉瓷浅色 · 极光蓝调）

![知序 KeepDesk 桌面端浅色界面](docs/screenshots/keepdesk-desktop-light.png)

> 以上预览使用示例数据，保留零侧栏一屏三列 Bento 总览布局，支持在 **玉瓷浅色 / 曜石深色** 与 4 套共享色板间自由切换。

## 产品规格

| 属性 | 说明 |
| :--- | :--- |
| **产品名** | 知序 · `KeepDesk` |
| **Bundle ID** | `com.gameknife.keepdesk` |
| **技术栈** | Tauri 2 + React 19 + TypeScript 5.8 + Vite 7 + Rust |
| **默认主题** | 极光蓝调（`cobalt`），支持 玉瓷浅色 / 曜石深色 × 4 套共享色板切换 |
| **目标平台** | Windows / macOS / Linux 纯桌面原生 App（不支持移动端） |
| **核心存储** | `config.json`（含自动备份 `config.json.bak`） |
| **COS 同步通道** | `keepdesk-sync/{workspace_id}` · 分享码前缀 `kdsksync1_` · 快照 `.kdsksnap` |

---

## 核心能力

坚持 **零侧栏、一屏三列 Bento 总览排版**，高频信息一目了然，次级操作全部收进自适应 `FocusSheet` 抽屉：

- **项目进度**：展示本地项目进度、状态、待办与里程碑；配置 `repo` 字段后自动拉取 GitHub 最近提交、Issues 与 Stars。点击卡片展开详情抽屉，可直接勾选/新增待办与里程碑。
- **服务入口**：常用本地与云端服务的分组快捷入口，使用离线 `lucide-react` 图标（零外部 CDN 依赖），支持按关键词筛选与全屏启动台（`LaunchpadSheet`）。
- **投资行情**：通过 Yahoo Finance 实时抓取股票、指数与加密货币报价，后台内置短期缓存并支持手动一键刷新。
- **最新消息**：并行拉取并合并解析关注的 RSS / Atom 订阅源，支持在阅读抽屉内按时间浏览并用系统默认浏览器打开原文。
- **顶部极简外壳**：34px 留空悬浮标题栏 + `@3x` 静态固化品牌字标 + 同步/刷新/主题/隐私/设置统一工具簇。

---

## 本地数据与安全隐私

- **便携绿色运行**：Windows 10/11 x64 双击 `KeepDesk.exe` 即用（依赖系统内置 [Microsoft Edge WebView2 Runtime](https://developer.microsoft.com/microsoft-edge/webview2/)）。放入任意可写空目录首次启动时，自动从内置 `config.example.json` 模板初始化 `config.json`。
- **数据路径**：
  - 工作台配置：EXE 同目录 `config.json`（写入前自动维护备份 `config.json.bak`，异常损坏时自动回退恢复）。
  - 同步配置与状态：EXE 同目录 `.private/sync/`。
  - WebView2 隔离缓存：EXE 同目录 `.private/webview/`。
- **安全边界**：开启严格 CSP，所有外链经安全协议校验后调用系统默认浏览器打开；`config.json` 与 `.private/` 已加入 `.gitignore`。

---

## 多端 COS 端到端加密同步

基于共享 crate `keep-sync-cos` 在多台桌面设备间同步工作台配置：

- **端到端加密**：使用 `Argon2id`（按 `keepdesk-sync-key::{workspace_id}` 派生密钥）+ `XChaCha20-Poly1305` 加密快照 + `BLAKE3` 完整性校验。
- **独立通道隔离**：使用独立 `keepdesk-sync` 通道与 `kdsksync1_` 分享码，与知衡、知律完全隔离。
- **结构化 JSON 合并**：双端并发修改时自动合并 `projects`（含待办/里程碑）、`services`、`investments.stocks` 与 `news.feeds`，避免配置互相覆盖；内置进程内同步锁与脏锁自愈。

---

## 开发、校验与构建

### 前置依赖

- Node.js 20+、Rust stable（MSVC x64 / macOS / Linux 工具链）
- 同级目录需检出共享套件仓库 [keep-suite-kit](https://github.com/gameknife/keep-suite-kit)：

```bash
# 目录结构示例
# parent/
# ├── keep-suite-kit/
# └── personal-dashboard/
git clone https://github.com/gameknife/keep-suite-kit.git ../keep-suite-kit
cd ../keep-suite-kit && npm install && npm run build
```

### 本地开发与测试

```bash
npm install

# 前端构建检查
npm run build

# 启动桌面开发模式
npx tauri dev

# Rust 单元测试（含配置备份恢复与 JSON 同步合并）
npm run test:rust
```

### 构建 Windows 单文件便携版

```powershell
.\scripts\build-app.ps1
```

产物输出为根目录的 `KeepDesk.exe`（已开启 `custom-protocol` 内嵌前端资源）。

---

## 配置结构（`config.json`）

可通过应用内「设置」直接编辑并热保存，也可直接编辑同目录 `config.json`：

- `title` / `subtitle`：工作台标题与副标题。
- `github_token`：可选，填入 GitHub PAT 可提高仓库 API 速率限制并访问私有仓库。
- `projects[]`：`name`、`description`、`progress`（0–100）、`status`、`repo`（`"owner/name"`）、`url`、`todos[{text, done}]`、`milestones[{label, done}]`。
- `services[]`：`name`、`url`、`description`、`category`、`icon`。
- `investments.stocks[]`：Yahoo Finance 标的列表（如 `AAPL`、`^GSPC`、`BTC-USD`）。
- `news.feeds[]`：RSS / Atom 订阅源（`name`、`url`）与 `max_items`。

---

## 知系 · Keep Suite 产品家族

| 产品 | 定位 | 默认色板 | 平台 | 仓库 |
| :--- | :--- | :--- | :--- | :--- |
| **知序 · KeepDesk** | 一屏个人工作台（项目 / 服务 / 行情 / 资讯） | 极光蓝调 (`cobalt`) | 纯桌面 App | [gameknife/personal-dashboard](https://github.com/gameknife/personal-dashboard) |
| **知衡 · KeepWise** | 个人资产与财富管理 | 翡翠私行 (`emerald`) | 桌面 + Android | [gameknife/KeepWise](https://github.com/gameknife/KeepWise) |
| **知律 · KeepPace** | 个人健康手记（Fitbit / Google Health） | 森系苔绿 (`sage`) | 桌面 + Android | [gameknife/PersonalHealth](https://github.com/gameknife/PersonalHealth) |
| **Keep Suite Kit** | 共享品牌资产、Design Tokens、UI 与 COS 同步引擎 | 4 套共享色板 | 跨工程共享 | [gameknife/keep-suite-kit](https://github.com/gameknife/keep-suite-kit) |
