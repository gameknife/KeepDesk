export interface I18nContent {
  meta: {
    appId: 'keeppace' | 'keepwise' | 'keepdesk' | 'keepflow'
    /** used for release asset names, e.g. KeepDesk-windows-x64.exe */
    appName: string
    repoUrl: string
    releasesUrl: string
    /** true once a downloadable build is published on GitHub Releases */
    hasRelease: boolean
  }
  hero: {
    eyebrow: string
    title: string
    tagline: string
    subtitle: string
    primaryCta: string
    secondaryCta: string
    platforms: string[]
    image: string
    imageAlt: string
    mobileImage?: string
    mobileImageAlt?: string
  }
  features: {
    badge: string
    title: string
    desc: string
    items: Array<{
      id: string
      eyebrow: string
      title: string
      desc: string
      points: string[]
      image: string
      alt: string
      /** split: text beside image (alternating sides); wide: text above a full-width image */
      layout: 'split' | 'wide'
      frame: 'window' | 'phone'
      /** optional display cap in CSS px for narrow crops */
      maxWidth?: number
    }>
    moreTitle: string
    more: Array<{ icon: string; title: string; desc: string }>
  }
  privacy: {
    badge: string
    title: string
    desc: string
    items: Array<{ icon: string; title: string; desc: string }>
    linkText: string
    linkHref: string
  }
  getApp: {
    title: string
    desc: string
    downloadWin: string
    downloadWinSub: string
    downloadMac: string
    downloadMacSub: string
    allReleases: string
    guide: string
    guideHref: string
    source: string
    note: string
    noteNoRelease: string
  }
  family: {
    title: string
    desc: string
    currentLabel: string
    visit: string
  }
}

export const zhCN: I18nContent = {
  meta: {
    appId: 'keepdesk',
    appName: 'KeepDesk',
    repoUrl: 'https://github.com/gameknife/KeepDesk',
    releasesUrl: 'https://github.com/gameknife/KeepDesk/releases',
    hasRelease: true
  },
  hero: {
    eyebrow: '知序 · KeepDesk',
    title: '井然有序，每日序章。',
    tagline: '开机第一眼，今天要关心的事都在这一屏纸本工作台',
    subtitle:
      '手上的项目推进到哪了，常用的网站和自建服务在哪，自选行情涨了还是跌了，订阅的博客有没有更新——KeepDesk 用克制的墨蓝纸本 Bento 布局把它们整理在同一个原生窗口里，不用再开十几个浏览器标签页。',
    primaryCta: '获取 KeepDesk',
    secondaryCta: '看看它能做什么',
    platforms: ['Windows', 'macOS', 'Linux'],
    image: '/screenshots/keepdesk-desktop-light.webp',
    imageAlt: 'KeepDesk 森系手记纸本一屏总览：羊齿草扉页时钟、活跃项目、常用入口、自选行情与订阅资讯'
  },
  features: {
    badge: '主要功能',
    title: '一屏看完，点开即用，然后开始干活',
    desc: '零侧边栏、零层级菜单。最高频的四类信息全摊在纸本第一屏，项目待办、全屏启动台与完整阅读抽屉随点随开。',
    items: [
      {
        id: 'projects',
        eyebrow: '活跃项目与详情抽屉',
        title: '每个项目走到哪一步，待办与提交一目了然',
        desc: '首页给每个活跃项目一张简洁进度条卡片，自动同步 GitHub 最近提交、Issues 与 Star 数。点进专注详情抽屉，就能直接勾选待办、维护里程碑或一键跳转仓库。',
        points: [
          '进度条、待办清单与阶段里程碑集中在同一张专注抽屉',
          '关联 GitHub 仓库自动拉取最近提交时间、Open Issues 与 Star',
          '勾选待办自动重算项目进度，并热保存与备份至本地配置'
        ],
        image: '/screenshots/feature-projects.webp',
        alt: 'KeepDesk 项目详情抽屉：进度条、最近提交、可勾选待办事项与里程碑列表',
        layout: 'split',
        frame: 'window'
      },
      {
        id: 'launchpad',
        eyebrow: '常用入口与全屏启动台',
        title: '常去的网站和自建服务，按分类秒搜直达',
        desc: 'GitHub、云存储、家里 NAS、Grafana 监控、笔记和日历按分组摆在首页，一点即用默认浏览器打开。入口多了，展开全屏启动台按分类筛选或关键词秒搜。',
        points: [
          '按「开发工具」「自建服务」「效率与阅读」自由分组',
          '全屏启动台支持关键字即时检索与分类胶囊过滤',
          '内置离线矢量图标，内网环境或断网状态下同样清晰'
        ],
        image: '/screenshots/feature-launchpad.webp',
        alt: 'KeepDesk 全屏启动台：顶部搜索框、分类筛选胶囊与 12 个内置图标服务入口',
        layout: 'split',
        frame: 'window'
      },
      {
        id: 'news',
        eyebrow: '自选行情与订阅阅读器',
        title: '行情与技术博客，不用来回切十个标签页',
        desc: '右上角自动刷新自选美股、港股、指数与加密货币（支持红涨绿跌或美股配色）；右下角与全屏阅读抽屉把你关注的 RSS / Atom 博客、官方公告合并成一条安静时间线。',
        points: [
          '支持美股、港股、主要指数与加密货币自动刷新与本地缓存',
          '并行拉取多路 RSS / Atom 订阅源，合并为按时间排序的清爽列表',
          '点开「全部资讯」安静扫读标题，感兴趣的直达原文'
        ],
        image: '/screenshots/feature-news.webp',
        alt: 'KeepDesk 全部订阅资讯抽屉：汇总 Tauri Blog、Rust Official、Ink & Switch 等 RSS 文章时间线',
        layout: 'split',
        frame: 'window'
      },
      {
        id: 'settings',
        eyebrow: '可视化配置与纸本主题',
        title: '不用手改 JSON，四套知系色板与多机同步开箱即用',
        desc: '所有项目、常用入口、自选股票与订阅源都能在偏好设置中可视化增删改查并热保存（每次写入自动保留 config.json.bak 容灾备份）；同时支持森系手记四套色板与腾讯云 COS 加密同步。',
        points: [
          '支持浅色纸白 / 深色夜色与墨蓝、沉翠、森绿、赭金四套知系色板',
          '内置腾讯云 COS 端到端加密同步，公司与家里电脑并发改动自动合并',
          '设置项热保存并自带损坏回退备份，无需重启应用'
        ],
        image: '/screenshots/feature-settings.webp',
        alt: 'KeepDesk 偏好设置：纸白与夜色明暗切换、四套知系色板、COS 云同步与可视化配置分类',
        layout: 'split',
        frame: 'window'
      }
    ],
    moreTitle: '还有这些',
    more: [
      { icon: 'download', title: '内置签名自动更新', desc: '启动自动检测 GitHub Releases 并校验 minisign 签名，一键原位替换升级不丢配置。' },
      { icon: 'device', title: '多台电脑结构化合并', desc: '公司和家里电脑共用一份工作台配置，增删项目与待办自动结构化合并。' },
      { icon: 'eyeOff', title: '一键隐私模式', desc: '投屏或开会时，一下把敏感项目标题与行情金额遮起来。' },
      { icon: 'palette', title: '森系手记纸本与衬线排版', desc: '顶部羊齿草扉页时钟配内置 Keep Serif 衬线字号体系，全天候看屏更柔和。' },
      { icon: 'zap', title: 'Rust 原生轻量快启', desc: 'Tauri 2 原生桌面应用，不常驻臃肿浏览器标签页，也无需自建后台服务。' },
      { icon: 'folder', title: '免安装单文件便携', desc: 'Windows 版单文件双击即用，首次打开自动初始化示例配置，macOS 通用包原生支持双芯片。' }
    ]
  },
  privacy: {
    badge: '隐私',
    title: '你的工作台，不经过别人的服务器',
    desc: 'KeepDesk 直接从 GitHub、行情和 RSS 源取数据，中间没有我们的服务器，也不需要注册账号。',
    items: [
      { icon: 'folder', title: '配置存在本机', desc: '你的项目、入口和订阅都保存在本地 config.json，每次修改还会自动留一份 .bak 备份。' },
      { icon: 'lock', title: '同步前先加密', desc: '多台电脑同步配置时，数据在本机经 Argon2id + XChaCha20-Poly1305 加密后才上传，云端只有密文。' },
      { icon: 'shield', title: '安全外链与免注册', desc: '严格 CSP 与协议白名单校验外链；没有账号、没有广告、没有统计追踪。' },
      { icon: 'git', title: '代码完全公开', desc: '所有源码都在 GitHub 上，联网请求了什么、存在哪，任何人都可以审查。' }
    ],
    linkText: '了解同步与隐私的技术细节',
    linkHref: '/docs/sync-and-privacy'
  },
  getApp: {
    title: '给你的每一天一个井然有序的开始',
    desc: 'Windows 版是一个免安装的单文件，放进任意文件夹就能用；macOS 版同时支持 Apple 芯片和 Intel 芯片。内置签名自动更新，首次打开会自动生成一份示例配置。',
    downloadWin: '下载 Windows 版',
    downloadWinSub: 'Windows 10 / 11 · 免安装单文件',
    downloadMac: '下载 macOS 版',
    downloadMacSub: 'macOS 11+ · Apple 芯片与 Intel',
    allReleases: '全部版本与更新说明',
    guide: '安装与更新指南',
    guideHref: '/docs/getting-started',
    source: '在 GitHub 上查看',
    note: '免费、开源。macOS 版首次打开时，请在「访达」里右键点按应用并选择「打开」。',
    noteNoRelease: '安装包正在准备中，目前可以按安装指南从源码构建。免费、开源。'
  },
  family: {
    title: '知系 · Keep Suite',
    desc: 'KeepDesk 是知系的一员。四款应用共享同一套纸本美学与加密同步基因，各管一件事，数据都只留在你自己手里。',
    currentLabel: '当前',
    visit: '去看看'
  }
}

export const enUS: I18nContent = {
  meta: {
    appId: 'keepdesk',
    appName: 'KeepDesk',
    repoUrl: 'https://github.com/gameknife/KeepDesk',
    releasesUrl: 'https://github.com/gameknife/KeepDesk/releases',
    hasRelease: true
  },
  hero: {
    eyebrow: 'KeepDesk',
    title: 'Start every day in order.',
    tagline: 'Everything you care about today, on one paper-toned desktop screen',
    subtitle:
      'Where your projects stand, the sites and self-hosted services you open daily, how your watchlist is moving, and what’s new on the blogs you follow — KeepDesk gathers them into one calm ink-cobalt Bento window, so you can close those dozen browser tabs.',
    primaryCta: 'Get KeepDesk',
    secondaryCta: 'See what it does',
    platforms: ['Windows', 'macOS', 'Linux'],
    image: '/screenshots/keepdesk-desktop-light.webp',
    imageAlt: 'KeepDesk paper-toned Bento dashboard with botanical cover clock, projects, shortcuts, watchlist and news'
  },
  features: {
    badge: 'Features',
    title: 'Take it all in at a glance, expand only when you need focus',
    desc: 'No sidebar, no nested menus. Your four highest-frequency panels sit cleanly on one paper-toned screen, with focused drawers for project checklists, full-screen launchpad search and reading.',
    items: [
      {
        id: 'projects',
        eyebrow: 'Projects & detail drawer',
        title: 'Know where every project stands, down to the next to-do',
        desc: 'Each active project gets a crisp progress card backed by live GitHub commits, open issues and stars. Click any card to open its focused drawer, check off to-dos, track milestones or jump to the repo.',
        points: [
          'Progress bar, interactive to-dos and milestones in one focused sheet',
          'Live GitHub commit age, open issue count and stars per repo',
          'Checking off to-dos recalculates progress and hot-saves with automatic backup'
        ],
        image: '/screenshots/feature-projects.webp',
        alt: 'KeepDesk project detail sheet showing progress bar, latest commit, checklist and milestones',
        layout: 'split',
        frame: 'window'
      },
      {
        id: 'launchpad',
        eyebrow: 'Shortcuts & full-screen launchpad',
        title: 'Everyday sites and self-hosted services, searchable in a split second',
        desc: 'Group GitHub, cloud consoles, home NAS, Grafana dashboards, docs and calendar right on the main screen — or expand the full-screen Launchpad to filter by category and keyword.',
        points: [
          'Organize into Developer Tools, Self-Hosted Services, Reading & Productivity',
          'Full-screen Launchpad with instant keyword search and category pills',
          'Bundled vector icons work crisply even on offline or LAN-only networks'
        ],
        image: '/screenshots/feature-launchpad.webp',
        alt: 'KeepDesk full-screen launchpad with search bar, category filters and grouped service tiles',
        layout: 'split',
        frame: 'window'
      },
      {
        id: 'news',
        eyebrow: 'Markets & RSS reader',
        title: 'Watchlist quotes and tech feeds, without ten browser tabs',
        desc: 'Keep US/HK stocks, indices and crypto updating quietly in the top-right card, while parallel RSS and Atom feeds merge into a single chronological reading timeline.',
        points: [
          'Stocks, indices and crypto with US or CN gain/loss color schemes',
          'Parallel RSS and Atom aggregation into one calm chronological feed',
          'Expand the full news sheet to skim headlines and jump straight to originals'
        ],
        image: '/screenshots/feature-news.webp',
        alt: 'KeepDesk full news reader sheet listing aggregated RSS articles from engineering blogs',
        layout: 'split',
        frame: 'window'
      },
      {
        id: 'settings',
        eyebrow: 'Visual config, paper themes & sync',
        title: 'Configure everything visually, synced encrypted across machines',
        desc: 'Add or edit projects, shortcuts, tickers and feeds visually inside Settings — hot-saved to config.json with an automatic .bak rollback copy. Pick any of the four Keep Suite paper palettes and enable encrypted Tencent COS sync.',
        points: [
          'Paper Light / Night Dark plus Cobalt, Emerald, Sage and Warm Ochre palettes',
          'End-to-end encrypted COS sync merges edits across work and home desktops',
          'Live hot-save with automatic backup protection — zero manual restarts'
        ],
        image: '/screenshots/feature-settings.webp',
        alt: 'KeepDesk settings modal displaying paper/night mode, four Keep Suite palettes and config tabs',
        layout: 'split',
        frame: 'window'
      }
    ],
    moreTitle: 'And also',
    more: [
      { icon: 'download', title: 'Signed built-in updates', desc: 'Checks GitHub Releases on launch, verifies minisign signatures and updates in place.' },
      { icon: 'device', title: 'Structured multi-PC sync', desc: 'Keep work and home setups aligned — concurrent project and feed edits merge cleanly.' },
      { icon: 'eyeOff', title: 'One-click privacy mode', desc: 'Mask sensitive details instantly when sharing your screen or presenting.' },
      { icon: 'palette', title: 'Paper tone & Keep Serif', desc: 'Botanical cover header with live serif clock and refined suite typography scale.' },
      { icon: 'zap', title: 'Fast native Rust app', desc: 'Built on Tauri 2 — no heavy browser tab sitting open, no local server to manage.' },
      { icon: 'folder', title: 'Portable single file', desc: 'Drop the Windows .exe anywhere and run, or install the universal macOS .dmg.' }
    ]
  },
  privacy: {
    badge: 'Privacy',
    title: 'Your desk never passes through our servers',
    desc: 'KeepDesk fetches straight from GitHub, market data and RSS sources. There’s no server of ours in between and no account to create.',
    items: [
      { icon: 'folder', title: 'Stored on your device', desc: 'Projects, shortcuts and feeds live locally in config.json, backed up automatically on every change.' },
      { icon: 'lock', title: 'Encrypted before sync', desc: 'When syncing between computers, data is Argon2id + XChaCha20-Poly1305 encrypted before upload.' },
      { icon: 'shield', title: 'Safe links & no sign-up', desc: 'Strict CSP and URL protocol checks; no account, no ads, no tracking.' },
      { icon: 'git', title: 'Fully open source', desc: 'All the code is on GitHub, so anyone can audit every network call and storage path.' }
    ],
    linkText: 'Technical details on sync and privacy',
    linkHref: '/en/docs/sync-and-privacy'
  },
  getApp: {
    title: 'Give every day an orderly start',
    desc: 'On Windows it is a single portable file that runs from any folder. The Mac version runs natively on both Apple silicon and Intel, with signed in-place auto-updates built right in.',
    downloadWin: 'Download for Windows',
    downloadWinSub: 'Windows 10 / 11 · portable .exe',
    downloadMac: 'Download for macOS',
    downloadMacSub: 'macOS 11+ · Apple silicon & Intel',
    allReleases: 'All releases & notes',
    guide: 'Install & update guide',
    guideHref: '/en/docs/getting-started',
    source: 'View on GitHub',
    note: 'Free and open source. On first launch on macOS, right-click the app in Finder and choose Open.',
    noteNoRelease: 'Installers are on the way. For now, follow the installation guide to build from source. Free and open source.'
  },
  family: {
    title: 'The Keep Suite',
    desc: 'KeepDesk is part of the Keep Suite: four apps sharing one paper-toned craft and encrypted sync core, each focused on one part of life, all keeping your data yours.',
    currentLabel: 'You are here',
    visit: 'Take a look'
  }
}
