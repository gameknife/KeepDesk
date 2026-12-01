---
title: 本地容灾与 COS 端到端加密同步
description: KeepDesk 配置双写容灾备份、安全外链校验以及多桌面结构化 JSON 同步机制
---

# 本地容灾与 COS 端到端加密同步

## 本地数据路径与自动容灾

- **工作台配置**：EXE 同目录 `config.json`。每次写入前自动维护备份 `config.json.bak`，若配置文件因意外断电或手工编辑损坏，下次启动时自动回退恢复。
- **同步配置与状态**：EXE 同目录 `.private/sync/`。
- **WebView2 隔离缓存**：EXE 同目录 `.private/webview/`。
- **安全边界**：开启严格 CSP，所有外链均经安全协议校验后再调用系统默认浏览器打开。

## 多桌面 COS 端到端加密同步

基于共享 crate `keep-sync-cos` 在多台桌面设备间同步工作台配置：

- **端到端加密**：`Argon2id`（按 `keepdesk-sync-key::{workspace_id}` 派生密钥）+ `XChaCha20-Poly1305` 加密快照 + `BLAKE3` 完整性校验。
- **独立通道隔离**：使用独立 `keepdesk-sync/{workspace_id}` 通道、`kdsksync1_` 分享码与 `.kdsksnap` 快照，与知衡、知律完全隔离。
- **结构化 JSON 合并**：多台桌面并发修改时自动合并 `projects`（含待办/里程碑）、`services`、`investments.stocks` 与 `news.feeds`，避免互相覆盖；内置进程内同步锁与脏锁自愈。
