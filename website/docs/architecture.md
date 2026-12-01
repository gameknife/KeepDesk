---
title: Bento 架构与套件集成
description: KeepDesk 零侧栏一屏三列 Bento 架构、FocusSheet 抽屉与 keep-suite-kit 共享能力
---

# Bento 架构与套件集成

## 零侧栏一屏 Bento 设计

KeepDesk 放弃传统侧边导航栏，将最常扫视的四类信息收敛到同一屏：

1. **活跃项目**：本地进度条 + GitHub 提交/Issues/Stars，详情与待办收进 `ProjectDetailSheet`。
2. **服务入口**：常用服务卡片 + 全屏 `LaunchpadSheet` 关键词启动台。
3. **投资行情**：Yahoo Finance 实时自选列表 + 后台缓存。
4. **订阅资讯**：并行 RSS / Atom 聚合 + `NewsSheet` 阅读抽屉。

## 与 keep-suite-kit 的协同

- `@keep-suite/brand`：提供 `@3x` 静态固化品牌字标与桌面应用图标。
- `@keep-suite/tokens`：提供玉瓷浅色 / 曜石深色 × 4 套共享色板（KeepDesk 默认 `cobalt` 极光蓝调）。
- `@keep-suite/ui`：提供 34px `OverlayTitlebar`、`BrandLockup`、`UtilityCluster`、`FocusSheet` 与 `CosSyncPanel`。
- `keep-tauri-core` & `keep-sync-cos`：提供便携路径解析、安全外链打开与端到端加密同步。
