---
title: 文档总览
description: 知序 · KeepDesk 使用手册、config.json 配置详解、本地容灾备份与多桌面 COS 同步文档
---

# 知序 · KeepDesk 文档手册

欢迎阅读 **知序 · KeepDesk** 官方文档。KeepDesk 是一款随时打开、一屏总览的个人桌面工作台原生应用，隶属于 **知系 · Keep Suite** 产品家族。

## 文档导航

- **[安装与构建指南](./getting-started)**：Windows 便携运行、同级 `keep-suite-kit` 准备、源码开发与单文件 EXE 构建。
- **[config.json 配置详解](./configuration)**：标题、GitHub PAT、活跃项目、服务入口、投资行情与 RSS 订阅字段全览。
- **[本地容灾与 COS 同步](./sync-and-privacy)**：`config.json.bak` 自动备份回退、隔离缓存目录与多桌面结构化 JSON 加密合并。
- **[Bento 架构与套件集成](./architecture)**：零侧栏一屏三列 Bento 架构、`FocusSheet` 抽屉与 `keep-suite-kit` 套件集成。

## 常用命令速查

```bash
# 1. 准备同级共享套件 keep-suite-kit
git clone https://github.com/gameknife/keep-suite-kit.git ../keep-suite-kit
cd ../keep-suite-kit && npm install && npm run build

# 2. 开发与单元测试
cd ../KeepDesk && npm install
npm run build
npm run test:rust
npx tauri dev
```
