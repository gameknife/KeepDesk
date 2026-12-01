---
title: Documentation Overview
description: Official documentation for KeepDesk covering installation, config.json, backup recovery, and Bento architecture
---

# KeepDesk Documentation

Welcome to the official documentation for **KeepDesk (知序)**—a one-screen, local-first personal desktop hub in the **Keep Suite** family.

## Guide Map

- **[Installation & Build](./getting-started)**: Portable Windows launch, sibling `keep-suite-kit` setup, dev/tests, and single-EXE builds.
- **[config.json Reference](./configuration)**: Complete schema for projects, services, market watchlists, RSS feeds, and optional GitHub PAT.
- **[Backup & COS Sync](./sync-and-privacy)**: Automatic `config.json.bak` rollback and structured JSON merging over encrypted COS.
- **[Architecture & Suite Kit](./architecture)**: Zero-sidebar Bento layout, `FocusSheet` drawers, and `keep-suite-kit` integration.

## Quick Commands

```bash
git clone https://github.com/gameknife/keep-suite-kit.git ../keep-suite-kit
cd ../keep-suite-kit && npm install && npm run build

cd ../KeepDesk && npm install
npm run build && npm run test:rust && npx tauri dev
```
