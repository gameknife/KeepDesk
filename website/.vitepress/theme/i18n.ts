export interface I18nContent {
  meta: {
    appId: 'keeppace' | 'keepwise' | 'keepdesk'
    /** used for release asset names, e.g. KeepWise-windows-x64.exe */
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
    tagline: '开机第一眼，今天要关心的事都在这一屏',
    subtitle:
      '手上的项目推进到哪了，常用的网站和服务在哪，关注的股票涨了还是跌了，订阅的博客有没有更新——KeepDesk 把它们整理在一个窗口里，不用再开十几个浏览器标签页。',
    primaryCta: '获取 KeepDesk',
    secondaryCta: '看看它能做什么',
    platforms: ['Windows', 'macOS', 'Linux'],
    image: '/screenshots/keepdesk-desktop-light.webp',
    imageAlt: 'KeepDesk 一屏总览：活跃项目、常用入口、自选行情与订阅资讯'
  },
  features: {
    badge: '主要功能',
    title: '一屏看完，然后开始干活',
    desc: '没有侧边栏，也没有层层菜单。最常看的东西都摊在第一屏，次要的操作点开再说。',
    items: [
      {
        id: 'projects',
        eyebrow: '活跃项目',
        title: '每个项目走到哪一步，一眼就知道',
        desc: '给每个项目一张卡片：进度条、待办完成了几项、最近一次提交是什么时候。关联 GitHub 仓库后，Issues 和 Star 数会自动更新。',
        points: ['进度、待办、里程碑放在同一张卡片上', '自动读取 GitHub 最近提交、Issues 与 Star', '点开卡片就能勾选或添加待办'],
        image: '/screenshots/feature-projects.webp',
        alt: '活跃项目面板：三个项目的进度条、待办与 GitHub 信息',
        layout: 'split',
        frame: 'window'
      },
      {
        id: 'launchpad',
        eyebrow: '常用入口',
        title: '常去的网站和服务，整整齐齐放好',
        desc: 'GitHub、云存储、家里的 NAS 和监控面板、笔记和日历……按分组摆好，点一下就在浏览器里打开。入口多了，展开全屏启动台搜一下就找到。',
        points: ['按「开发工具」「自建服务」等分组', '全屏启动台支持关键字筛选', '图标随应用内置，内网断网也显示正常'],
        image: '/screenshots/feature-launchpad.webp',
        alt: '常用入口：开发工具、自建服务、效率与阅读三组快捷方式',
        layout: 'split',
        frame: 'window'
      },
      {
        id: 'markets',
        eyebrow: '自选行情',
        title: '关心的股票和指数，顺便看一眼',
        desc: '把自选的美股、港股、指数和加密货币放在右上角，价格和涨跌幅自动刷新。不用专门打开行情软件，也不会被它推送打扰。',
        points: ['美股、港股、指数、加密货币都支持', '涨跌用颜色区分，扫一眼就够', '自选列表在设置里随时增减'],
        image: '/screenshots/feature-markets.webp',
        alt: '自选行情：Apple、NVIDIA、Microsoft、腾讯控股、标普 500、比特币',
        layout: 'split',
        frame: 'window',
        maxWidth: 440
      },
      {
        id: 'news',
        eyebrow: '订阅资讯',
        title: '关注的博客和新闻，按时间排好',
        desc: '加入你常读的博客、官方公告或技术周刊的 RSS 订阅，KeepDesk 把它们合并成一条时间线。标题扫一遍，感兴趣的再点开读。',
        points: ['支持 RSS 与 Atom 订阅源', '多个来源合并成一条时间线', '在应用里直接阅读，也可以跳到原文'],
        image: '/screenshots/feature-news.webp',
        alt: '订阅资讯：来自 Tauri Blog、Rust Official、Ink & Switch、Vite Weekly 的文章',
        layout: 'split',
        frame: 'window',
        maxWidth: 440
      }
    ],
    moreTitle: '还有这些',
    more: [
      { icon: 'sliders', title: '在应用里改设置', desc: '项目、入口、行情和订阅都能在设置面板里可视化编辑，改完立即生效。' },
      { icon: 'device', title: '多台电脑同步', desc: '公司和家里的电脑保持同一份配置，两边改动会自动合并。' },
      { icon: 'eyeOff', title: '一键隐私模式', desc: '投屏或开会时，一下把敏感内容遮起来。' },
      { icon: 'palette', title: '浅色与深色', desc: '四套配色、两种明暗，跟你的桌面风格搭配。' },
      { icon: 'zap', title: '启动快、占用小', desc: '原生桌面应用，不需要浏览器常驻，也不用架服务器。' },
      { icon: 'folder', title: '免安装', desc: 'Windows 版是一个单文件，放在哪个文件夹都能直接运行。' }
    ]
  },
  privacy: {
    badge: '隐私',
    title: '你的工作台，不经过别人的服务器',
    desc: 'KeepDesk 直接从 GitHub、行情和 RSS 源取数据，中间没有我们的服务器，也不需要注册账号。',
    items: [
      { icon: 'folder', title: '配置存在本机', desc: '你的项目、入口和订阅都保存在本地，每次修改还会自动留一份备份。' },
      { icon: 'lock', title: '同步前先加密', desc: '多台电脑同步配置时，数据在本机加密后才上传，云端只有密文。' },
      { icon: 'shield', title: '不需要注册', desc: '没有账号、没有广告、没有统计追踪，打开就能用。' },
      { icon: 'git', title: '代码完全公开', desc: '所有源码都在 GitHub 上，联网请求了什么、存在哪，任何人都可以查。' }
    ],
    linkText: '了解同步与隐私的技术细节',
    linkHref: '/docs/sync-and-privacy'
  },
  getApp: {
    title: '给你的每一天一个井然有序的开始',
    desc: 'Windows 版是一个免安装的单文件，放进任意文件夹就能用；macOS 版同时支持 Apple 芯片和 Intel 芯片。第一次打开会自动生成一份示例配置。',
    downloadWin: '下载 Windows 版',
    downloadWinSub: 'Windows 10 / 11 · 免安装',
    downloadMac: '下载 macOS 版',
    downloadMacSub: 'macOS 11+ · Apple 芯片与 Intel',
    allReleases: '全部版本与更新说明',
    guide: '安装指南',
    guideHref: '/docs/getting-started',
    source: '在 GitHub 上查看',
    note: '免费、开源。macOS 版首次打开时，请在「访达」里右键点按应用并选择「打开」。',
    noteNoRelease: '安装包正在准备中，目前可以按安装指南从源码构建。免费、开源。'
  },
  family: {
    title: '知系 · Keep Suite',
    desc: 'KeepDesk 是知系的一员。三款应用风格一致、各管一件事，数据都只留在你自己手里。',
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
    tagline: 'Everything you care about today, on one screen',
    subtitle:
      'Where your projects stand, the sites and services you use every day, how your watchlist is moving, and what’s new on the blogs you follow — KeepDesk gathers them into one window, so you can close those dozen browser tabs.',
    primaryCta: 'Get KeepDesk',
    secondaryCta: 'See what it does',
    platforms: ['Windows', 'macOS', 'Linux'],
    image: '/screenshots/keepdesk-desktop-light.webp',
    imageAlt: 'KeepDesk overview with projects, shortcuts, watchlist and news'
  },
  features: {
    badge: 'Features',
    title: 'Take it all in at a glance, then get to work',
    desc: 'No sidebar, no nested menus. What you check most is laid out on the first screen; everything else is one click away.',
    items: [
      {
        id: 'projects',
        eyebrow: 'Projects',
        title: 'Know where every project stands',
        desc: 'Each project gets a card: a progress bar, how many to-dos are done, and when the last commit landed. Link a GitHub repo and issues and stars update on their own.',
        points: ['Progress, to-dos and milestones on one card', 'Latest commits, issues and stars from GitHub', 'Open a card to check off or add to-dos'],
        image: '/screenshots/feature-projects.webp',
        alt: 'Projects panel with progress bars, to-dos and GitHub info',
        layout: 'split',
        frame: 'window'
      },
      {
        id: 'launchpad',
        eyebrow: 'Shortcuts',
        title: 'Your everyday sites and services, neatly in place',
        desc: 'GitHub, cloud storage, your home NAS and dashboards, notes and calendar — grouped and one click away in your browser. When the list grows, open the full-screen launchpad and search.',
        points: ['Group by developer tools, self-hosted services and more', 'Full-screen launchpad with instant search', 'Icons are built in, so they work even offline'],
        image: '/screenshots/feature-launchpad.webp',
        alt: 'Shortcuts grouped into developer tools, self-hosted services and productivity',
        layout: 'split',
        frame: 'window'
      },
      {
        id: 'markets',
        eyebrow: 'Watchlist',
        title: 'A quick look at the markets you follow',
        desc: 'Keep your US and Hong Kong stocks, indices and crypto in the top corner, with prices and daily change refreshed automatically. No trading app to open, no push notifications.',
        points: ['Stocks, indices and crypto', 'Gains and losses color-coded for a quick scan', 'Edit your watchlist anytime in settings'],
        image: '/screenshots/feature-markets.webp',
        alt: 'Watchlist with Apple, NVIDIA, Microsoft, Tencent, S&P 500 and Bitcoin',
        layout: 'split',
        frame: 'window',
        maxWidth: 440
      },
      {
        id: 'news',
        eyebrow: 'Reading',
        title: 'The blogs and news you follow, in one timeline',
        desc: 'Add RSS feeds from the blogs, release notes and newsletters you read, and KeepDesk merges them into a single timeline. Skim the headlines, open what catches your eye.',
        points: ['RSS and Atom feeds', 'Many sources, one timeline', 'Read in the app or jump to the original'],
        image: '/screenshots/feature-news.webp',
        alt: 'News timeline from Tauri Blog, Rust Official, Ink & Switch and Vite Weekly',
        layout: 'split',
        frame: 'window',
        maxWidth: 440
      }
    ],
    moreTitle: 'And also',
    more: [
      { icon: 'sliders', title: 'Settings in the app', desc: 'Edit projects, shortcuts, watchlist and feeds visually — changes apply instantly.' },
      { icon: 'device', title: 'Sync across computers', desc: 'Keep work and home machines on the same setup; edits on both sides are merged.' },
      { icon: 'eyeOff', title: 'Privacy mode', desc: 'Hide sensitive details in one click when sharing your screen.' },
      { icon: 'palette', title: 'Light & dark', desc: 'Four palettes in light and dark to match your desktop.' },
      { icon: 'zap', title: 'Fast and light', desc: 'A native desktop app. No browser tab to keep open, no server to run.' },
      { icon: 'folder', title: 'No installer', desc: 'On Windows it’s a single file that runs from any folder.' }
    ]
  },
  privacy: {
    badge: 'Privacy',
    title: 'Your desk never passes through our servers',
    desc: 'KeepDesk fetches straight from GitHub, market data and RSS sources. There’s no server of ours in between and no account to create.',
    items: [
      { icon: 'folder', title: 'Stored on your device', desc: 'Projects, shortcuts and feeds live locally, with an automatic backup on every change.' },
      { icon: 'lock', title: 'Encrypted before sync', desc: 'When syncing between computers, data is encrypted locally first. The cloud only sees ciphertext.' },
      { icon: 'shield', title: 'No sign-up', desc: 'No account, no ads, no tracking. Just open it.' },
      { icon: 'git', title: 'Fully open source', desc: 'All the code is on GitHub, so anyone can check what it requests and where it stores data.' }
    ],
    linkText: 'Technical details on sync and privacy',
    linkHref: '/en/docs/sync-and-privacy'
  },
  getApp: {
    title: 'Give every day an orderly start',
    desc: 'On Windows it is a single portable file that runs from any folder. The Mac version runs natively on both Apple silicon and Intel. The first launch creates a sample setup for you.',
    downloadWin: 'Download for Windows',
    downloadWinSub: 'Windows 10 / 11 · portable',
    downloadMac: 'Download for macOS',
    downloadMacSub: 'macOS 11+ · Apple silicon & Intel',
    allReleases: 'All releases & notes',
    guide: 'Installation guide',
    guideHref: '/en/docs/getting-started',
    source: 'View on GitHub',
    note: 'Free and open source. On first launch on macOS, right-click the app in Finder and choose Open.',
    noteNoRelease: 'Installers are on the way. For now, follow the installation guide to build from source. Free and open source.'
  },
  family: {
    title: 'The Keep Suite',
    desc: 'KeepDesk is part of the Keep Suite: three apps with one look, each doing one job, all keeping your data in your hands.',
    currentLabel: 'You are here',
    visit: 'Take a look'
  }
}
