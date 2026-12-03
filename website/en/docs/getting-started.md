---
title: Install, Updates & Build Guide
description: Download KeepDesk prebuilt releases, signed in-place auto-updates, and build from source
---

# Install, Updates & Build Guide

## Download & Run

Download the latest release from [GitHub Releases](https://github.com/gameknife/KeepDesk/releases):

- **Windows 10/11 (x64)**: Download `KeepDesk-windows-x64.exe`, drop it into any writable folder and double-click to launch (portable, requires Microsoft Edge WebView2 Runtime). First launch initializes `config.json` automatically from the embedded `config.example.json`.
- **macOS 11+ (Apple silicon & Intel)**: Download `KeepDesk-macos-universal.dmg` and drag `KeepDesk.app` into Applications.

> **First launch on macOS**: The app is not notarized by Apple yet. Right-click `KeepDesk.app` in Finder and choose **Open** (or run `xattr -cr /Applications/KeepDesk.app` if macOS reports it as damaged).

Legacy Go web server and Docker modes have been removed in favor of a pure native Tauri 2 desktop application.

## Signed Built-in Updates

KeepDesk includes an in-place updater powered by `keep-tauri-core`:

- Checks GitHub Releases (`latest.json`) on launch and prompts through `UpdatePrompt`.
- Verifies every download against the embedded Keep Suite `minisign` public key before installing.
- Replaces the `.exe` or `.app` bundle atomically in place while preserving `config.json`, `config.json.bak`, and `.private/`.

## Build from Source

### Prerequisites

- Node.js 20+ and Rust stable toolchain
- Sibling checkout of [keep-suite-kit](https://github.com/gameknife/keep-suite-kit):

```bash
git clone https://github.com/gameknife/keep-suite-kit.git ../keep-suite-kit
cd ../keep-suite-kit && npm install && npm run build
```

### Development & Tests

```bash
npm install
npm run build
npx tauri dev
npm run test:rust
```

### Windows Single-Executable Build

```powershell
.\scripts\build-app.ps1
```

Outputs `KeepDesk.exe` in the repository root with embedded frontend assets.
