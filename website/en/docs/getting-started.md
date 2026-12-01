---
title: Installation & Build Guide
description: Launch KeepDesk portably on Windows or build from source on desktop platforms
---

# Installation & Build Guide

## Portable Launch (Windows)

Double-click `KeepDesk.exe` on Windows 10/11 x64 (requires Microsoft Edge WebView2 Runtime).

- Placing `KeepDesk.exe` into any writable empty folder automatically initializes `config.json` from the embedded `config.example.json`.
- Legacy Go web server and Docker modes have been removed in favor of a pure native Tauri 2 desktop application.

## Prerequisites

- Node.js 20+ and Rust stable toolchain
- Sibling checkout of [keep-suite-kit](https://github.com/gameknife/keep-suite-kit):

```bash
git clone https://github.com/gameknife/keep-suite-kit.git ../keep-suite-kit
cd ../keep-suite-kit && npm install && npm run build
```

## Development & Tests

```bash
npm install
npm run build
npx tauri dev
npm run test:rust
```

## Windows Single-Executable Build

```powershell
.\scripts\build-app.ps1
```

Outputs `KeepDesk.exe` in the repository root with embedded frontend assets.
