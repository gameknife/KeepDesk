---
title: Bento Architecture & Keep Suite Integration
description: Zero-sidebar Bento layout, FocusSheet drawers, and shared keep-suite-kit modules in KeepDesk
---

# Bento Architecture & Keep Suite Integration

## Zero-Sidebar Bento Design

KeepDesk omits sidebars so all four high-frequency areas remain visible on one screen:

1. **Active Projects**: Local progress & GitHub stats with `ProjectDetailSheet` for todos/milestones.
2. **Services**: Categorized offline shortcuts with full-screen `LaunchpadSheet`.
3. **Markets**: Yahoo Finance watchlist with short-term Rust caching.
4. **News**: Parallel RSS/Atom feeds with `NewsSheet` reading drawer.

## Shared Keep Suite Kit

- `@keep-suite/brand`: `@3x` baked wordmarks and desktop icons
- `@keep-suite/tokens`: Porcelain Light / Obsidian Dark × 4 palettes (default `cobalt`)
- `@keep-suite/ui`: 34px `OverlayTitlebar`, `BrandLockup`, `UtilityCluster`, `FocusSheet`, and `CosSyncPanel`
- `keep-tauri-core` & `keep-sync-cos`: Portable path handling, safe external links, and encrypted COS sync
