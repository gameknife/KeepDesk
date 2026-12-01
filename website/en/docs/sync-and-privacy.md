---
title: Backup Recovery & Encrypted COS Sync
description: Local config backup rollback, CSP boundaries, and multi-desktop structured JSON sync in KeepDesk
---

# Backup Recovery & Encrypted COS Sync

## Local Paths & Automatic Recovery

- **Workspace Config**: `config.json` beside the executable; `config.json.bak` is updated before every write and automatically restored if corruption occurs.
- **Sync State & WebView2 Cache**: `.private/sync/` and `.private/webview/` isolated beside the executable.
- **Security**: Strict CSP enabled; all external URLs pass protocol validation before opening in the OS browser.

## Multi-Desktop COS Sync

Powered by shared crate `keep-sync-cos`:

- **Cryptography**: `Argon2id` (`keepdesk-sync-key::{workspace_id}`) + `XChaCha20-Poly1305` + `BLAKE3`.
- **Isolated Channel**: Dedicated `keepdesk-sync/{workspace_id}` prefix, `kdsksync1_` share codes, and `.kdsksnap` snapshots.
- **Structured JSON Merge**: Concurrent edits across multiple desktops merge `projects` (including todos & milestones), `services`, `investments.stocks`, and `news.feeds` without overwriting each other, protected by a self-healing in-process lock.
