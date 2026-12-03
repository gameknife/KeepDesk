---
title: Bento 架构与套件集成
description: KeepDesk 零侧栏一屏三列森系纸本 Bento 架构、CoverPlate 扉页、FocusSheet 抽屉与 keep-suite-kit 共享能力
---

# Bento 架构与套件集成

## 零侧栏一屏纸本 Bento 设计

KeepDesk 放弃传统侧边导航栏，顶部采用套件统一的 `CoverPlate` 纸本扉页（品牌字标、中文日期问候、Keep Serif 实时时钟与工具胶囊），将最高频的四类信息收敛到同一屏：

1. **活跃项目**：本地进度条 + GitHub 提交 / Issues / Stars，待办勾选与里程碑收进 `ProjectDetailSheet`。
2. **服务入口**：常用服务卡片 + 全屏 `LaunchpadSheet` 分类与关键词启动台（内置离线矢量图标）。
3. **投资行情**：Yahoo Finance 实时自选列表 + 后台缓存，支持美股与 A 股涨跌色切换。
4. **订阅资讯**：并行 RSS / Atom 聚合 + `NewsSheet` 专注阅读抽屉。

## 与 keep-suite-kit 的协同

KeepDesk 与知衡 KeepWise、知律 KeepPace、知脉 KeepFlow 共同依赖 [keep-suite-kit](https://github.com/gameknife/keep-suite-kit)：

- `@keep-suite/brand`：提供思源宋体 + Inter 矢量 SVG 品牌字标与桌面应用图标。
- `@keep-suite/tokens`：提供森系手记纸本浅色 / 夜读深色 × 4 套共享色板（KeepDesk 默认 `cobalt` 沉静墨蓝）与内置 `Keep Serif` 衬线字号体系。
- `@keep-suite/ui`：提供 34px `OverlayTitlebar`、`CoverPlate`、`BrandLockup`、`UtilityCluster`、`FocusSheet`、`CosSyncPanel` 与签名更新组件 `UpdatePrompt`。
- `keep-tauri-core` & `keep-sync-cos`：提供便携路径解析、安全外链校验、minisign 原位自动更新与端到端加密同步。
