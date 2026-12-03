---
title: 安装、更新与构建指南
description: KeepDesk 预编译下载、macOS 首次打开、内置签名自动更新、本地开发调试与单文件构建指南
---

# 安装、更新与构建指南

## 下载运行

前往 [GitHub Releases](https://github.com/gameknife/KeepDesk/releases) 下载对应平台的预编译产物：

- **Windows 10/11 (x64)**：下载 `KeepDesk-windows-x64.exe`，放入任意可写文件夹双击即用（免安装，依赖系统内置 Microsoft Edge WebView2 Runtime）。首次启动会自动从内置 `config.example.json` 模板初始化 `config.json`。
- **macOS 11+ (Apple 芯片 & Intel)**：下载 `KeepDesk-macos-universal.dmg`，将 `KeepDesk.app` 拖入「应用程序」文件夹。

> **macOS 首次打开提示**：应用暂未经过 Apple 公证。请在「访达」中右键点按 `KeepDesk.app` → 选择「打开」；如系统仍提示“已损坏”，请在终端执行 `xattr -cr /Applications/KeepDesk.app`。

- 已完全移除旧版 Go Web 服务与 Docker 部署模式，统一为纯本地原生 Tauri 2 桌面应用。

## 内置签名自动更新

KeepDesk 内置基于 `keep-tauri-core` 的原位自动更新器：

- 启动时自动检查 GitHub Releases 的 `latest.json` 清单，发现新版本后由 `UpdatePrompt` 提示安装；
- 下载后使用编译内置的知系发布公钥校验 `minisign` 签名，未通过校验绝不替换；
- **Windows / macOS** 均支持原子原位替换，升级过程完整保留 `config.json`、`config.json.bak` 与 `.private/`。

## 从源码构建

### 前置依赖

- Node.js 20+、Rust stable（MSVC x64 / macOS / Linux 工具链）
- 同级目录检出共享套件仓库 [keep-suite-kit](https://github.com/gameknife/keep-suite-kit)：

```bash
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

产物输出为仓库根目录的 `KeepDesk.exe`（已开启 `custom-protocol` 内嵌前端资源）。
