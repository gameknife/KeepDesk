---
title: 安装与构建指南
description: KeepDesk Windows 便携运行、本地开发调试、Rust 单测与单文件构建指南
---

# 安装与构建指南

## 便携绿色运行（Windows）

Windows 10/11 x64 双击 `KeepDesk.exe` 即用（依赖系统内置 Microsoft Edge WebView2 Runtime）。

- 将 `KeepDesk.exe` 放入任意可写空目录首次启动时，自动从内置 `config.example.json` 模板初始化 `config.json`。
- 已完全移除旧版 Go Web 服务与 Docker 部署模式，统一为纯本地原生 Tauri 2 桌面应用。

## 前置依赖

- Node.js 20+、Rust stable（MSVC x64 / macOS / Linux 工具链）
- 同级目录检出共享套件仓库 [keep-suite-kit](https://github.com/gameknife/keep-suite-kit)：

```bash
git clone https://github.com/gameknife/keep-suite-kit.git ../keep-suite-kit
cd ../keep-suite-kit && npm install && npm run build
```

## 本地开发与测试

```bash
npm install

# 前端构建检查
npm run build

# 启动桌面开发模式
npx tauri dev

# Rust 单元测试（含配置备份恢复与 JSON 同步合并）
npm run test:rust
```

## 构建 Windows 单文件便携版

```powershell
.\scripts\build-app.ps1
```

产物输出为仓库根目录的 `KeepDesk.exe`（已开启 `custom-protocol` 内嵌前端资源）。
