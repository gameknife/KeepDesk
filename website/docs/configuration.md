---
title: config.json 配置详解
description: KeepDesk 工作台配置文件完整字段说明与热保存机制
---

# `config.json` 配置详解

可通过应用内「设置」直接可视化编辑并热保存，也可以用任意编辑器直接修改 EXE 同目录的 `config.json`。

## 核心字段说明

| 字段 | 说明 |
| :--- | :--- |
| `title` / `subtitle` | 工作台主标题与副标题 |
| `github_token` | 可选，填入 GitHub Personal Access Token 提高 API 速率限制并访问私有仓库 |
| `projects[]` | 活跃项目列表：`name`、`description`、`progress`（0–100）、`status`、`repo`（`"owner/name"`）、`url`、`todos[{text, done}]`、`milestones[{label, done}]` |
| `services[]` | 服务入口列表：`name`、`url`、`description`、`category`、`icon`（使用离线 `lucide-react` 图标名） |
| `investments.stocks[]` | Yahoo Finance 标的列表（例如 `AAPL`、`0700.HK`、`^GSPC`、`BTC-USD`） |
| `news.feeds[]` / `news.max_items` | RSS / Atom 订阅源列表（`name`、`url`）及最大展示条目数 |

## 配置安全与忽略规则

`config.json`、`config.json.bak` 与 `.private/` 均已默认加入 `.gitignore`，避免将个人 Token 或私密服务地址误提交到公共仓库。
