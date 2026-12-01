---
title: config.json Reference
description: Complete schema for KeepDesk workspace configuration and hot-save editing
---

# `config.json` Reference

Edit visually inside KeepDesk's Settings modal (hot-saved automatically) or edit `config.json` directly beside the executable.

## Core Fields

| Field | Description |
| :--- | :--- |
| `title` / `subtitle` | Hub header greeting and subtitle |
| `github_token` | Optional GitHub PAT to raise rate limits and inspect private repos |
| `projects[]` | `name`, `description`, `progress` (0–100), `status`, `repo` (`"owner/name"`), `url`, `todos[{text, done}]`, `milestones[{label, done}]` |
| `services[]` | `name`, `url`, `description`, `category`, `icon` (bundled offline `lucide-react` name) |
| `investments.stocks[]` | Yahoo Finance tickers such as `AAPL`, `0700.HK`, `^GSPC`, `BTC-USD` |
| `news.feeds[]` / `news.max_items` | RSS / Atom feed entries (`name`, `url`) and max timeline count |

`config.json`, `config.json.bak`, and `.private/` are git-ignored by default so personal tokens and private URLs never leak into source control.
