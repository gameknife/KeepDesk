---
title: Bento Architecture & Keep Suite Integration
description: Zero-sidebar paper-toned Bento layout, CoverPlate header, FocusSheet drawers, and keep-suite-kit integration in KeepDesk
---

# Bento Architecture & Keep Suite Integration

## Zero-Sidebar Paper Bento Design

KeepDesk omits sidebars and opens with the shared `CoverPlate` header (brand lockup, greeting, live Keep Serif clock and utility capsule), keeping all four high-frequency panels visible on one screen:

1. **Active Projects**: Local progress & GitHub stats with `ProjectDetailSheet` for interactive to-dos and milestones.
2. **Services**: Categorized offline shortcuts with full-screen `LaunchpadSheet` instant search.
3. **Markets**: Yahoo Finance watchlist with short-term Rust caching and US/CN color schemes.
4. **News**: Parallel RSS/Atom feeds with `NewsSheet` focused reading drawer.

## Shared Keep Suite Kit

KeepDesk shares visual tokens, brand assets, window primitives, auto-updates and encrypted sync with KeepWise, KeepPace and KeepFlow through [keep-suite-kit](https://github.com/gameknife/keep-suite-kit):

- `@keep-suite/brand`: Vector SVG wordmarks and desktop icons
- `@keep-suite/tokens`: Paper Light / Night Dark × 4 shared palettes (default `cobalt`) and bundled `Keep Serif` type scale
- `@keep-suite/ui`: 34px `OverlayTitlebar`, `CoverPlate`, `BrandLockup`, `UtilityCluster`, `FocusSheet`, `CosSyncPanel`, and `UpdatePrompt`
- `keep-tauri-core` & `keep-sync-cos`: Portable path handling, safe external links, minisign in-place updater, and encrypted COS sync
