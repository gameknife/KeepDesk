export interface I18nContent {
  meta: {
    appId: 'keeppace' | 'keepwise' | 'keepdesk'
    repoUrl: string
    releasesUrl: string
    license: string
  }
  hero: {
    badge: string
    title1: string
    title2: string
    subtitle: string
    quickstart: string
    github: string
    docs: string
    scrollHint: string
    platformTags: string[]
    scenes: Array<{
      name: string
      title: string
      desc: string
      image: string
      frame: 'desktop' | 'mobile'
      hud: string[]
      highlights?: string[]
      transform?: string
      origin?: string
    }>
  }
  features: {
    badge: string
    title: string
    desc: string
    items: Array<{
      icon: string
      title: string
      summary: string
      glowColor: string
      points: string[]
    }>
  }
  showcase: {
    badge: string
    title: string
    desc: string
    paletteNote: string
    categories: Array<{ id: string; name: string }>
    cards: Array<{
      id: string
      name: string
      category: string
      categoryName: string
      subtitle: string
      desc: string
      tags: string[]
      meta: string
    }>
  }
  specs: {
    badge: string
    title: string
    desc: string
    metrics: Array<{
      val: string
      unit: string
      label: string
      sub: string
    }>
    tableTitle: string
    tableEnv: string
    tableHeaders: string[]
    rows: Array<{
      item: string
      value: string
      detail: string
      highlight?: boolean
    }>
    footerLabel: string
    footerCode: string
  }
  quickstart: {
    badge: string
    title: string
    desc: string
    copied: string
    copyBtn: string
    platforms: Array<{
      id: string
      name: string
      icon: string
      html: string
      raw: string
    }>
    footerTip: string
  }
  ecosystem: {
    badge: string
    title: string
    desc: string
    groups: Array<{
      category: string
      items: Array<{ name: string; role: string }>
    }>
    familyTitle: string
    familyDesc: string
    currentLabel: string
    visitSite: string
    visitRepo: string
    licenseTitle: string
    licenseDesc: string
    starBtn: string
  }
}

export const zhCN: I18nContent = {
  meta: {
    appId: 'keepdesk',
    repoUrl: 'https://github.com/gameknife/KeepDesk',
    releasesUrl: 'https://github.com/gameknife/KeepDesk/releases',
    license: 'Open Source'
  },
  hero: {
    badge: '知系 · KEEP SUITE · 井然有序 · 每日序章',
    title1: '随时打开的一屏桌面工作台。',
    title2: '零侧栏 Bento 总览，纯本地原生运行',
    subtitle:
      '知序 KeepDesk 将活跃项目进度、GitHub 动态、常用服务入口、Yahoo Finance 实时行情与 RSS 订阅收敛于同一屏三列 Bento 面板，告别旧版 Web 服务与 Docker，以单文件原生桌面应用极速启动。',
    quickstart: '快速上手',
    github: 'GitHub 仓库',
    docs: '文档手册 →',
    scrollHint: '向下滚动探索更多',
    platformTags: ['Windows / macOS / Linux', '纯原生桌面 App', '极光蓝调 · 4 套色板', '零外部 CDN'],
    scenes: [
      {
        name: '一屏 Bento 总览',
        title: 'KeepDesk.exe · 玉瓷浅色 · 极光蓝调',
        desc: '零侧栏三列一屏总览：项目进度、常用服务入口、自选行情与订阅资讯尽收眼底',
        image: '/screenshots/keepdesk-desktop-light.png',
        frame: 'desktop',
        hud: ['Tauri 2 + Rust', '零侧栏 Bento', 'kdsksync1_ 加密同步']
      },
      {
        name: '活跃项目联动',
        title: 'KeepDesk · 项目进度 + GitHub API',
        desc: '自动拉取 GitHub 最近提交、Issues 与 Stars，点击卡片在 FocusSheet 抽屉中直接勾选待办与里程碑',
        image: '/screenshots/keepdesk-desktop-light.png',
        frame: 'desktop',
        hud: ['GitHub 联动', '待办 / 里程碑', 'FocusSheet 抽屉'],
        transform: 'scale(1.52)',
        origin: '18% 24%'
      },
      {
        name: '服务启动台',
        title: 'KeepDesk · 离线图标 + 全屏 Launchpad',
        desc: '分组管理本地与云端常用服务入口，全离线 lucide-react 图标零 CDN 依赖，支持关键词瞬时筛选',
        image: '/screenshots/keepdesk-desktop-light.png',
        frame: 'desktop',
        hud: ['离线图标', 'LaunchpadSheet', '安全外链校验'],
        transform: 'scale(1.55)',
        origin: '16% 88%'
      },
      {
        name: '行情与 RSS 资讯',
        title: 'KeepDesk · Yahoo Finance + RSS/Atom',
        desc: '后台短期缓存实时追踪股票、指数与加密行情，并行合并解析关注的 RSS / Atom 订阅源',
        image: '/screenshots/keepdesk-desktop-light.png',
        frame: 'desktop',
        hud: ['Yahoo Finance', '并行 RSS/Atom', '阅读抽屉'],
        transform: 'scale(1.52)',
        origin: '92% 48%'
      }
    ]
  },
  features: {
    badge: 'CORE CAPABILITIES',
    title: '为什么选择 知序 KeepDesk？',
    desc: '不折腾后端容器，不打开十几个浏览器标签页。开机点开这一屏，当天最重要的项目、服务、行情与技术资讯即刻就绪。',
    items: [
      {
        icon: 'grid',
        title: '零侧栏一屏 Bento 布局',
        summary: '坚持极简一屏三列 Bento 总览排版，高频信息零点击直达，所有次级交互优雅收入自适应 FocusSheet 抽屉。',
        glowColor: 'rgba(79, 70, 229, 0.14)',
        points: [
          '34px 全留空悬浮标题栏 + @3x 静态固化品牌字标，界面呼吸感十足',
          '右上角集成同步、刷新、主题、隐私与设置统一工具簇（UtilityCluster）',
          '支持玉瓷浅色 / 曜石深色 × 4 套共享色板切换，工作与夜间模式皆舒适',
          '彻底移除旧版 Go Web 服务与 Docker 部署，零端口占用，纯原生低内存运行'
        ]
      },
      {
        icon: 'git',
        title: '项目进度与 GitHub 自动联动',
        summary: '把本地待办、里程碑与 GitHub 仓库动态统一到项目卡片，进度节奏一目了然。',
        glowColor: 'rgba(14, 165, 233, 0.14)',
        points: [
          '展示每个项目的进度条、状态标签、待办完成比与里程碑节点',
          '配置 repo 字段即可自动拉取 GitHub 最近提交、Open Issues 与 Stars 数量',
          '可选配置 GitHub PAT 提升 API 速率限制并安全读取私有仓库动态',
          '点击项目卡片展开详情抽屉，原地勾选或新增待办与里程碑并热保存'
        ]
      },
      {
        icon: 'compass',
        title: '离线服务启动台与实时资讯',
        summary: '聚合本地自建服务与云端工具入口，同时将自选行情与 RSS 订阅安静呈现在右侧栏。',
        glowColor: 'rgba(79, 70, 229, 0.12)',
        points: [
          '服务入口按分类分组，内置离线 lucide-react 图标，断网或内网环境同样清晰',
          '一键展开全屏启动台（LaunchpadSheet），支持关键词快速筛选并调用系统浏览器安全打开',
          '通过 Yahoo Finance 实时抓取股票、指数（^GSPC）与加密货币报价并内置短期缓存',
          '并行拉取合并多路 RSS / Atom 订阅源，在阅读抽屉内按时间线浏览原文'
        ]
      },
      {
        icon: 'shield',
        title: '本地自动容灾与 COS 加密同步',
        summary: '配置文件自动双写容灾，基于 keep-sync-cos 在多台电脑间实现结构化 JSON 加密合并同步。',
        glowColor: 'rgba(67, 56, 202, 0.14)',
        points: [
          '首次在空目录启动自动由内置 config.example.json 模板初始化 config.json',
          '每次写入前自动维护 config.json.bak 备份，配置异常损坏时自动回退恢复',
          'Argon2id（keepdesk-sync-key::{ws}）+ XChaCha20-Poly1305 + BLAKE3 端到端加密',
          '多台桌面并发修改时智能合并 projects、services、stocks 与 feeds，避免相互覆盖'
        ]
      }
    ]
  },
  showcase: {
    badge: 'BENTO MODULES',
    title: '高频信息一屏直达，次级操作收进抽屉',
    desc: '所有模块均采用 @keep-suite/tokens 视觉规范打造，既保持工作台的信息密度，又不失清爽留白。',
    paletteNote: '默认极光蓝调（Cobalt），应用内可自由切换极光蓝调、翡翠私行、森系苔绿与晨曦暖金',
    categories: [
      { id: 'all', name: '全部模块' },
      { id: 'work', name: '项目与服务' },
      { id: 'info', name: '行情与资讯' },
      { id: 'shell', name: '壳层与同步' }
    ],
    cards: [
      {
        id: 'projects',
        name: '活跃项目面板',
        category: 'work',
        categoryName: '项目与服务',
        subtitle: 'ProjectDetailSheet',
        desc: '总览核心项目进度条、状态、待办与 GitHub 提交/Issues/Stars，点击卡片打开 FocusSheet 原地编辑待办与里程碑。',
        tags: ['进度追踪', 'GitHub API', '待办清单', '里程碑'],
        meta: '支持私有仓库 PAT'
      },
      {
        id: 'launchpad',
        name: '服务入口与全屏启动台',
        category: 'work',
        categoryName: '项目与服务',
        subtitle: 'LaunchpadSheet',
        desc: '按开发工具、自建服务、效率阅读分组管理常用链接，全离线 lucide-react 图标与全屏关键词搜索一触即达。',
        tags: ['分组入口', '离线图标', '关键词检索', '安全外链'],
        meta: '零外部 CDN 依赖'
      },
      {
        id: 'markets',
        name: '自选投资行情',
        category: 'info',
        categoryName: '行情与资讯',
        subtitle: 'Yahoo Finance Cache',
        desc: '实时追踪美股、港股、全球指数（^GSPC）与加密货币（BTC-USD）价格与涨跌幅，后台短期缓存并支持手动一键刷新。',
        tags: ['股票 / 指数', '加密货币', '短期缓存', '隐私遮罩'],
        meta: 'Rust 后台抓取'
      },
      {
        id: 'news',
        name: 'RSS / Atom 订阅资讯',
        category: 'info',
        categoryName: '行情与资讯',
        subtitle: 'NewsSheet Reader',
        desc: '并行拉取多个关注的技术博客与资讯源，按时间倒序汇总，点击展开阅读抽屉并安全跳转系统浏览器阅读全文。',
        tags: ['RSS / Atom', '并行抓取', '阅读抽屉', '时间线'],
        meta: '支持 max_items 控制'
      },
      {
        id: 'settings',
        name: '热保存设置与本地容灾',
        category: 'shell',
        categoryName: '壳层与同步',
        subtitle: 'config.json + .bak',
        desc: '应用内可视化配置编辑器支持热保存，也允许直接用文本编辑器维护 config.json；写入自动备份，损坏自动回退。',
        tags: ['热保存', '自动初始化', 'config.json.bak', '严格 CSP'],
        meta: '便携单文件即用'
      },
      {
        id: 'sync',
        name: '多机 COS 结构化合并同步',
        category: 'shell',
        categoryName: '壳层与同步',
        subtitle: 'keepdesk-sync · kdsksync1_',
        desc: '在办公室与家用电脑之间通过端到端加密 COS 通道同步配置，结构化合并项目、服务、自选股与订阅源不互相覆盖。',
        tags: ['Argon2id', 'XChaCha20', 'JSON 合并', '脏锁自愈'],
        meta: '独立通道隔离'
      }
    ]
  },
  specs: {
    badge: 'LOCAL-FIRST & ARCHITECTURE',
    title: '极简便携结构，安全透明的配置容灾',
    desc: '单个可执行文件即涵盖完整桌面工作台，配置、同步状态与 WebView2 缓存全部收敛于 EXE 同目录，整洁易迁移。',
    metrics: [
      { val: '0', unit: 'Servers', label: '零后端 / 零 Docker', sub: '纯本地原生 Tauri 2 桌面应用' },
      { val: 'JSON', unit: '+ .bak', label: '自动双写容灾', sub: 'config.json 异常损坏自动回退' },
      { val: 'XChaCha20', unit: '+ Argon2id', label: '多桌面加密同步', sub: '结构化 JSON 合并 + BLAKE3' },
      { val: 'Single', unit: 'EXE', label: 'Windows 绿色便携', sub: '空目录首次启动自动初始化' }
    ],
    tableTitle: '知序 · KeepDesk 产品规格与本地数据布局',
    tableEnv: 'Tauri 2 · React 19 · TypeScript 5.8 · Vite 7 · Rust',
    tableHeaders: ['项目', '规格 / 路径', '说明'],
    rows: [
      { item: '产品标识', value: 'com.gameknife.keepdesk', detail: '知序 · KeepDesk，隶属知系 Keep Suite', highlight: true },
      { item: '默认视觉主题', value: '极光蓝调 (cobalt)', detail: '支持 玉瓷浅色 / 曜石深色 × 4 套共享色板切换' },
      { item: '目标平台', value: 'Win / macOS / Linux', detail: '纯桌面原生 App（零侧栏一屏 Bento 布局，不含移动端）' },
      { item: '工作台配置', value: 'config.json · config.json.bak', detail: '同目录可读 JSON 配置，写入前自动备份，异常自动恢复', highlight: true },
      { item: '同步与缓存隔离', value: '.private/sync/ · .private/webview/', detail: 'COS 同步配置与 WebView2 用户目录完全隔离，已纳入 .gitignore' },
      { item: 'COS 同步通道', value: 'keepdesk-sync/{ws}', detail: '分享码前缀 kdsksync1_ · 快照 .kdsksnap · 结构化 JSON 合并', highlight: true },
      { item: '安全边界', value: 'Strict CSP + Safe External URL', detail: '所有外链经安全协议校验后调用系统默认浏览器打开' }
    ],
    footerLabel: '一键构建前端与 Rust 单元测试：',
    footerCode: 'npm run build && npm run test:rust'
  },
  quickstart: {
    badge: 'QUICK START',
    title: '放进空目录双击即用，或一行命令源码构建',
    desc: '无需部署数据库、Go 服务或 Docker 容器。下载 KeepDesk.exe 双击即可初始化工作台，开发者可结合 keep-suite-kit 极速构建。',
    copied: '已复制命令',
    copyBtn: '复制命令',
    platforms: [
      {
        id: 'portable',
        name: '便携使用 (Windows)',
        icon: '⚡',
        html: `<span class="c-comment"># 1. 将 KeepDesk.exe 放入任意可写空目录</span>
<span class="c-comment"># 2. 双击启动：自动从内置 config.example.json 初始化 config.json</span>
<span class="c-cmd">.\\KeepDesk.exe</span>

<span class="c-comment"># 3. 通过应用内「设置」或直接编辑同目录 config.json 定制你的项目、服务、行情与 RSS</span>`,
        raw: `.\\KeepDesk.exe`
      },
      {
        id: 'dev',
        name: '本地开发与单测',
        icon: '🛠️',
        html: `<span class="c-comment"># 1. 同级目录检出共享套件 keep-suite-kit 并构建</span>
<span class="c-cmd">git clone</span> https://github.com/gameknife/keep-suite-kit.git ../keep-suite-kit
<span class="c-cmd">cd</span> ../keep-suite-kit && npm install && npm run build

<span class="c-comment"># 2. 安装 KeepDesk 依赖并启动桌面开发模式</span>
<span class="c-cmd">cd</span> ../KeepDesk && npm install
<span class="c-cmd">npx tauri dev</span>

<span class="c-comment"># 3. 运行 Rust 单元测试（配置备份恢复与 JSON 同步合并）</span>
<span class="c-cmd">npm run test:rust</span>`,
        raw: `git clone https://github.com/gameknife/keep-suite-kit.git ../keep-suite-kit\ncd ../keep-suite-kit && npm install && npm run build\ncd ../KeepDesk && npm install\nnpx tauri dev`
      },
      {
        id: 'build',
        name: 'Windows 单文件构建',
        icon: '📦',
        html: `<span class="c-comment"># 构建 Windows 单文件便携版 KeepDesk.exe（内嵌前端资源）</span>
<span class="c-cmd">.\\scripts\\build-app.ps1</span>

<span class="c-comment"># 产物输出至仓库根目录：KeepDesk.exe</span>`,
        raw: `.\\scripts\\build-app.ps1`
      },
      {
        id: 'config',
        name: 'config.json 示例',
        icon: '⚙️',
        html: `<span class="c-comment">// 同目录 config.json 核心字段结构（支持应用内设置热保存）</span>
{
  <span class="c-cmd">"title"</span>: "早上好，知序",
  <span class="c-cmd">"subtitle"</span>: "专注高价值事项与每日节奏",
  <span class="c-cmd">"projects"</span>: [{ "name": "KeepDesk", "progress": 92, "repo": "gameknife/KeepDesk" }],
  <span class="c-cmd">"services"</span>: [{ "name": "GitHub", "category": "开发工具", "url": "https://github.com", "icon": "code" }],
  <span class="c-cmd">"investments"</span>: { "stocks": ["AAPL", "^GSPC", "BTC-USD"] },
  <span class="c-cmd">"news"</span>: { "max_items": 12, "feeds": [{ "name": "Rust Blog", "url": "https://blog.rust-lang.org/feed.xml" }] }
}`,
        raw: `{\n  "title": "早上好，知序",\n  "subtitle": "专注高价值事项与每日节奏",\n  "projects": [{ "name": "KeepDesk", "progress": 92, "repo": "gameknife/KeepDesk" }],\n  "services": [{ "name": "GitHub", "category": "开发工具", "url": "https://github.com", "icon": "code" }],\n  "investments": { "stocks": ["AAPL", "^GSPC", "BTC-USD"] },\n  "news": { "max_items": 12, "feeds": [{ "name": "Rust Blog", "url": "https://blog.rust-lang.org/feed.xml" }] }\n}`
      }
    ],
    footerTip: '想了解所有配置字段、可选 github_token 权限或离线图标名称列表？请查阅文档手册中的「config.json 配置详解」。'
  },
  ecosystem: {
    badge: 'TECH STACK & KEEP SUITE',
    title: '纯粹桌面工程栈 · 知系产品家族',
    desc: '基于 Tauri 2 + Rust 打造极轻量的纯桌面工作台，与知衡 KeepWise、知律 KeepPace 共享 keep-suite-kit 统一视觉与同步基座。',
    groups: [
      {
        category: '桌面原生壳层与后端',
        items: [
          { name: 'Tauri 2', role: '跨平台纯桌面原生外壳与严格 CSP' },
          { name: 'Rust Stable', role: 'GitHub/行情/RSS 并行抓取与配置容灾' },
          { name: 'keep-tauri-core', role: '便携路径解析、WebView2 隔离与安全外链' },
          { name: 'config.json + .bak', role: '明文可读本地配置与损坏自动回退' }
        ]
      },
      {
        category: '一屏 Bento 界面层',
        items: [
          { name: 'React 19 + TS 5.8', role: '零侧栏一屏三列 Bento 与抽屉交互' },
          { name: 'Vite 7', role: '毫秒级热更新与单文件内嵌构建' },
          { name: 'lucide-react', role: '全离线矢量图标映射，零外部 CDN 依赖' },
          { name: '@keep-suite/ui', role: 'OverlayTitlebar / FocusSheet / UtilityCluster' }
        ]
      },
      {
        category: '实时聚合数据源',
        items: [
          { name: 'GitHub REST API', role: '自动拉取仓库最近提交、Issues 与 Stars' },
          { name: 'Yahoo Finance', role: '股票、指数与加密货币报价及短期缓存' },
          { name: 'RSS / Atom 解析', role: '多源并行拉取与统一时间线阅读抽屉' },
          { name: 'LaunchpadSheet', role: '全屏分组服务启动台与关键词筛选' }
        ]
      },
      {
        category: '端到端加密同步',
        items: [
          { name: 'keep-sync-cos', role: '共享腾讯云 COS 端到端加密同步引擎' },
          { name: 'Argon2id + XChaCha20', role: 'kdsksync1_ 独立通道加密与 BLAKE3 校验' },
          { name: '结构化 JSON 合并', role: '并发修改自动合并项目、服务、行情与订阅' },
          { name: 'Rust 单元测试', role: '覆盖配置备份恢复与多机合并逻辑' }
        ]
      }
    ],
    familyTitle: '知系 · Keep Suite 产品家族',
    familyDesc: '三款克制安静的本地优先个人应用，共享品牌固化资产、Design Tokens 与独立隔离的端到端加密同步引擎。',
    currentLabel: '当前项目',
    visitSite: '项目主页',
    visitRepo: 'GitHub',
    licenseTitle: '本地优先 · 极简原生桌面',
    licenseDesc: 'KeepDesk 由 gameknife 维护，纯本地原生运行无服务端负担，欢迎 Star、试用或自行构建你的专属工作台。',
    starBtn: '在 GitHub 上 Star KeepDesk'
  }
}

export const enUS: I18nContent = {
  meta: {
    appId: 'keepdesk',
    repoUrl: 'https://github.com/gameknife/KeepDesk',
    releasesUrl: 'https://github.com/gameknife/KeepDesk/releases',
    license: 'Open Source'
  },
  hero: {
    badge: 'KEEP SUITE · ORDER YOUR DAY',
    title1: 'Your one-screen personal desktop hub.',
    title2: 'Zero-sidebar Bento layout, 100% native & local',
    subtitle:
      'KeepDesk brings active project progress, GitHub repository stats, offline service shortcuts, Yahoo Finance quotes, and RSS feeds into one calm 3-column Bento desktop app—no Go server or Docker required.',
    quickstart: 'Quick Start',
    github: 'GitHub Repo',
    docs: 'Documentation →',
    scrollHint: 'Scroll to explore',
    platformTags: ['Windows / macOS / Linux', 'Desktop-Only Native App', 'Cobalt Palette · 4 Themes', 'Zero External CDN'],
    scenes: [
      {
        name: 'One-Screen Bento',
        title: 'KeepDesk.exe · Porcelain Light · Cobalt',
        desc: 'Zero-sidebar 3-column Bento view uniting active projects, service launchpad, market watchlist, and RSS news',
        image: '/screenshots/keepdesk-desktop-light.png',
        frame: 'desktop',
        hud: ['Tauri 2 + Rust', 'Zero-Sidebar Bento', 'kdsksync1_ E2E Sync']
      },
      {
        name: 'Active Projects',
        title: 'KeepDesk · Progress + GitHub API',
        desc: 'Auto-fetches recent commits, issues, and stars; click any card to check off todos & milestones inside FocusSheet',
        image: '/screenshots/keepdesk-desktop-light.png',
        frame: 'desktop',
        hud: ['GitHub Integration', 'Todos & Milestones', 'FocusSheet Drawer'],
        transform: 'scale(1.52)',
        origin: '18% 24%'
      },
      {
        name: 'Service Launchpad',
        title: 'KeepDesk · Offline Icons + LaunchpadSheet',
        desc: 'Categorized local and cloud shortcuts using offline lucide-react icons with instant keyword filtering',
        image: '/screenshots/keepdesk-desktop-light.png',
        frame: 'desktop',
        hud: ['Offline Icons', 'LaunchpadSheet', 'Safe External Links'],
        transform: 'scale(1.55)',
        origin: '16% 88%'
      },
      {
        name: 'Markets & RSS',
        title: 'KeepDesk · Yahoo Finance + RSS/Atom',
        desc: 'Cached real-time stock, index, and crypto quotes alongside parallel-fetched RSS/Atom reading drawers',
        image: '/screenshots/keepdesk-desktop-light.png',
        frame: 'desktop',
        hud: ['Yahoo Finance', 'Parallel RSS/Atom', 'NewsSheet Reader'],
        transform: 'scale(1.52)',
        origin: '92% 48%'
      }
    ]
  },
  features: {
    badge: 'CORE CAPABILITIES',
    title: 'Why choose KeepDesk?',
    desc: 'Skip maintaining self-hosted web dashboards or juggling a dozen browser tabs. Open one quiet native window and see your entire day at a glance.',
    items: [
      {
        icon: 'grid',
        title: 'Zero-Sidebar Bento Overview',
        summary: 'High-frequency information lives in one calm 3-column Bento grid while secondary interactions tuck neatly into adaptive FocusSheet drawers.',
        glowColor: 'rgba(79, 70, 229, 0.14)',
        points: [
          '34px blank overlay titlebar paired with @3x baked brand wordmarks',
          'Unified UtilityCluster for sync, refresh, light/dark theme, privacy mask, and settings',
          'Porcelain Light & Obsidian Dark across 4 shared Keep Suite color palettes',
          'Legacy Go web server and Docker modes fully removed for true local native performance'
        ]
      },
      {
        icon: 'git',
        title: 'Project Progress & GitHub Sync',
        summary: 'Combine local progress bars, todos, and milestones with live GitHub commit, issue, and star counters.',
        glowColor: 'rgba(14, 165, 233, 0.14)',
        points: [
          'Track progress percentage, status, todo counts, and milestones per project card',
          'Add a repo field ("owner/name") to fetch latest commits, open issues, and stars automatically',
          'Optional GitHub PAT lifts API rate limits and supports private repositories',
          'Click any project to expand ProjectDetailSheet and toggle todos with instant hot-save'
        ]
      },
      {
        icon: 'compass',
        title: 'Offline Launchpad, Markets & RSS',
        summary: 'Launch self-hosted and cloud tools offline while keeping watchlists and tech feeds quietly updated in the side column.',
        glowColor: 'rgba(79, 70, 229, 0.12)',
        points: [
          'Categorized service shortcuts powered by bundled offline lucide-react icons—zero CDN reliance',
          'Full-screen LaunchpadSheet with keyword filtering and protocol-checked browser launching',
          'Yahoo Finance quotes for equities, indices (^GSPC), and crypto with short-term Rust caching',
          'Parallel RSS / Atom feed aggregation with a clean chronological NewsSheet reader'
        ]
      },
      {
        icon: 'shield',
        title: 'Backup Recovery & Encrypted COS Sync',
        summary: 'Human-readable config.json with automatic backup rollback and structured JSON merging across desktop machines.',
        glowColor: 'rgba(67, 56, 202, 0.14)',
        points: [
          'First launch in an empty folder initializes config.json from embedded config.example.json',
          'Automatically maintains config.json.bak before every write and rolls back on corruption',
          'Argon2id (keepdesk-sync-key::{ws}) + XChaCha20-Poly1305 + BLAKE3 E2E encryption',
          'Structured JSON merge combines concurrent edits to projects, services, stocks, and feeds'
        ]
      }
    ]
  },
  showcase: {
    badge: 'BENTO MODULES',
    title: 'Everything high-frequency on one screen, everything else in sheets',
    desc: 'Crafted with @keep-suite/tokens to balance rich information density with serene whitespace.',
    paletteNote: 'Defaults to Aurora Cobalt, switchable anytime among Cobalt, Emerald, Sage, and Warm Gold',
    categories: [
      { id: 'all', name: 'All Modules' },
      { id: 'work', name: 'Projects & Services' },
      { id: 'info', name: 'Markets & News' },
      { id: 'shell', name: 'Shell & Sync' }
    ],
    cards: [
      {
        id: 'projects',
        name: 'Active Projects Panel',
        category: 'work',
        categoryName: 'Projects & Services',
        subtitle: 'ProjectDetailSheet',
        desc: 'Displays progress bars, statuses, todo ratios, and GitHub stats; click to expand the detail sheet and manage todos & milestones.',
        tags: ['Progress', 'GitHub API', 'Todos', 'Milestones'],
        meta: 'Private Repo PAT Ready'
      },
      {
        id: 'launchpad',
        name: 'Services & Full Launchpad',
        category: 'work',
        categoryName: 'Projects & Services',
        subtitle: 'LaunchpadSheet',
        desc: 'Group local homelab and cloud tools with offline lucide-react icons and instant full-screen keyword search.',
        tags: ['Grouped Links', 'Offline Icons', 'Instant Search', 'Safe URLs'],
        meta: 'Zero External CDN'
      },
      {
        id: 'markets',
        name: 'Market Watchlist',
        category: 'info',
        categoryName: 'Markets & News',
        subtitle: 'Yahoo Finance Cache',
        desc: 'Track stocks, indices (^GSPC), and crypto (BTC-USD) with cached background fetching and manual one-click refresh.',
        tags: ['Equities', 'Indices & Crypto', 'Smart Cache', 'Privacy Mask'],
        meta: 'Rust Background Fetch'
      },
      {
        id: 'news',
        name: 'RSS / Atom Feed Reader',
        category: 'info',
        categoryName: 'Markets & News',
        subtitle: 'NewsSheet Reader',
        desc: 'Fetch multiple RSS and Atom feeds in parallel, view unified timelines in a calm reading drawer, and open articles safely.',
        tags: ['RSS / Atom', 'Parallel Fetch', 'Reading Drawer', 'Timeline'],
        meta: 'Configurable max_items'
      },
      {
        id: 'settings',
        name: 'Hot-Save Config & Rollback',
        category: 'shell',
        categoryName: 'Shell & Sync',
        subtitle: 'config.json + .bak',
        desc: 'Edit configuration visually in Settings or directly in config.json; automatic .bak snapshots protect against accidental corruption.',
        tags: ['Hot-Save', 'Auto-Init', 'config.json.bak', 'Strict CSP'],
        meta: 'Single Portable EXE'
      },
      {
        id: 'sync',
        name: 'Multi-Desktop COS Sync',
        category: 'shell',
        categoryName: 'Shell & Sync',
        subtitle: 'keepdesk-sync · kdsksync1_',
        desc: 'Sync your hub across work and home desktops over encrypted Tencent COS with structured JSON conflict merging.',
        tags: ['Argon2id', 'XChaCha20', 'JSON Merge', 'Self-Healing Lock'],
        meta: 'Isolated Channel'
      }
    ]
  },
  specs: {
    badge: 'LOCAL-FIRST & ARCHITECTURE',
    title: 'Portable footprint with resilient local storage',
    desc: 'One self-contained desktop binary holds the entire workspace while isolating config, sync metadata, and WebView2 data beside the executable.',
    metrics: [
      { val: '0', unit: 'Servers', label: 'No Backend / Docker', sub: 'Pure local Tauri 2 native desktop app' },
      { val: 'JSON', unit: '+ .bak', label: 'Auto Backup Recovery', sub: 'Automatic rollback if config.json breaks' },
      { val: 'XChaCha20', unit: '+ Argon2id', label: 'Encrypted Desktop Sync', sub: 'Structured JSON merge + BLAKE3' },
      { val: 'Single', unit: 'EXE', label: 'Portable Windows App', sub: 'Auto-initializes in any empty folder' }
    ],
    tableTitle: 'KeepDesk Technical Specifications & Data Layout',
    tableEnv: 'Tauri 2 · React 19 · TypeScript 5.8 · Vite 7 · Rust',
    tableHeaders: ['Item', 'Specification / Path', 'Details'],
    rows: [
      { item: 'Bundle ID', value: 'com.gameknife.keepdesk', detail: 'KeepDesk, part of the Keep Suite family', highlight: true },
      { item: 'Default Palette', value: 'Aurora Cobalt (cobalt)', detail: 'Porcelain Light / Obsidian Dark × 4 shared suite palettes' },
      { item: 'Target Platforms', value: 'Win / macOS / Linux', detail: 'Pure desktop native app (zero-sidebar Bento, no mobile target)' },
      { item: 'Workspace Config', value: 'config.json · config.json.bak', detail: 'Readable JSON beside EXE with automatic backup and rollback', highlight: true },
      { item: 'Isolated Runtime', value: '.private/sync/ · .private/webview/', detail: 'COS sync state and isolated WebView2 cache, git-ignored by default' },
      { item: 'COS Sync Channel', value: 'keepdesk-sync/{ws}', detail: 'Share prefix kdsksync1_ · snapshot .kdsksnap · structured JSON merge', highlight: true },
      { item: 'Security Boundary', value: 'Strict CSP + Safe External URL', detail: 'External URLs validated before opening in the OS default browser' }
    ],
    footerLabel: 'Verify frontend build & Rust tests:',
    footerCode: 'npm run build && npm run test:rust'
  },
  quickstart: {
    badge: 'QUICK START',
    title: 'Drop in an empty folder or build from source',
    desc: 'No database servers or Docker containers. Double-click KeepDesk.exe to initialize immediately, or build locally with keep-suite-kit.',
    copied: 'Copied',
    copyBtn: 'Copy',
    platforms: [
      {
        id: 'portable',
        name: 'Portable (Windows)',
        icon: '⚡',
        html: `<span class="c-comment"># 1. Place KeepDesk.exe into any writable empty folder</span>
<span class="c-comment"># 2. Double-click to launch (auto-creates config.json from embedded template)</span>
<span class="c-cmd">.\\KeepDesk.exe</span>

<span class="c-comment"># 3. Customize projects, services, stocks & RSS via Settings or config.json</span>`,
        raw: `.\\KeepDesk.exe`
      },
      {
        id: 'dev',
        name: 'Local Dev & Tests',
        icon: '🛠️',
        html: `<span class="c-comment"># 1. Clone and build sibling keep-suite-kit</span>
<span class="c-cmd">git clone</span> https://github.com/gameknife/keep-suite-kit.git ../keep-suite-kit
<span class="c-cmd">cd</span> ../keep-suite-kit && npm install && npm run build

<span class="c-comment"># 2. Install KeepDesk dependencies and launch Tauri dev mode</span>
<span class="c-cmd">cd</span> ../KeepDesk && npm install
<span class="c-cmd">npx tauri dev</span>

<span class="c-comment"># 3. Run Rust unit tests (backup recovery & structured JSON sync merge)</span>
<span class="c-cmd">npm run test:rust</span>`,
        raw: `git clone https://github.com/gameknife/keep-suite-kit.git ../keep-suite-kit\ncd ../keep-suite-kit && npm install && npm run build\ncd ../KeepDesk && npm install\nnpx tauri dev`
      },
      {
        id: 'build',
        name: 'Windows Single EXE',
        icon: '📦',
        html: `<span class="c-comment"># Build portable single-file KeepDesk.exe with embedded frontend assets</span>
<span class="c-cmd">.\\scripts\\build-app.ps1</span>

<span class="c-comment"># Output binary: KeepDesk.exe in repository root</span>`,
        raw: `.\\scripts\\build-app.ps1`
      },
      {
        id: 'config',
        name: 'config.json Sample',
        icon: '⚙️',
        html: `<span class="c-comment">// Core config.json structure (hot-saved via in-app Settings or manual edit)</span>
{
  <span class="c-cmd">"title"</span>: "Good morning, KeepDesk",
  <span class="c-cmd">"subtitle"</span>: "Focus on high-leverage work & daily rhythm",
  <span class="c-cmd">"projects"</span>: [{ "name": "KeepDesk", "progress": 92, "repo": "gameknife/KeepDesk" }],
  <span class="c-cmd">"services"</span>: [{ "name": "GitHub", "category": "Dev Tools", "url": "https://github.com", "icon": "code" }],
  <span class="c-cmd">"investments"</span>: { "stocks": ["AAPL", "^GSPC", "BTC-USD"] },
  <span class="c-cmd">"news"</span>: { "max_items": 12, "feeds": [{ "name": "Rust Blog", "url": "https://blog.rust-lang.org/feed.xml" }] }
}`,
        raw: `{\n  "title": "Good morning, KeepDesk",\n  "subtitle": "Focus on high-leverage work & daily rhythm",\n  "projects": [{ "name": "KeepDesk", "progress": 92, "repo": "gameknife/KeepDesk" }],\n  "services": [{ "name": "GitHub", "category": "Dev Tools", "url": "https://github.com", "icon": "code" }],\n  "investments": { "stocks": ["AAPL", "^GSPC", "BTC-USD"] },\n  "news": { "max_items": 12, "feeds": [{ "name": "Rust Blog", "url": "https://blog.rust-lang.org/feed.xml" }] }\n}`
      }
    ],
    footerTip: 'See the config.json Reference in the docs for every supported field, GitHub PAT tips, and sync merge rules.'
  },
  ecosystem: {
    badge: 'TECH STACK & KEEP SUITE',
    title: 'Pure native desktop stack · Keep Suite Family',
    desc: 'Engineered with Tauri 2 and Rust for instant startup and tiny memory usage, sharing brand assets and encrypted sync with KeepWise and KeepPace.',
    groups: [
      {
        category: 'Native Desktop Shell & Core',
        items: [
          { name: 'Tauri 2', role: 'Cross-platform native desktop app with strict CSP' },
          { name: 'Rust Stable', role: 'Parallel GitHub/market/RSS fetch & backup recovery' },
          { name: 'keep-tauri-core', role: 'Portable path resolution, WebView2 & safe links' },
          { name: 'config.json + .bak', role: 'Readable local config with automatic rollback' }
        ]
      },
      {
        category: 'Bento UI Layer',
        items: [
          { name: 'React 19 + TS 5.8', role: 'Zero-sidebar 3-column Bento & adaptive sheets' },
          { name: 'Vite 7', role: 'Fast HMR and single-file asset embedding' },
          { name: 'lucide-react', role: '100% offline vector icons with zero CDN calls' },
          { name: '@keep-suite/ui', role: 'OverlayTitlebar / FocusSheet / UtilityCluster' }
        ]
      },
      {
        category: 'Live Data Connectors',
        items: [
          { name: 'GitHub REST API', role: 'Latest commits, open issues & star counts' },
          { name: 'Yahoo Finance', role: 'Stocks, indices & crypto quotes with caching' },
          { name: 'RSS / Atom Engine', role: 'Parallel feed parsing & chronological drawer' },
          { name: 'LaunchpadSheet', role: 'Full-screen categorized service launcher' }
        ]
      },
      {
        category: 'Encrypted Desktop Sync',
        items: [
          { name: 'keep-sync-cos', role: 'Shared Tencent COS E2E encrypted sync crate' },
          { name: 'Argon2id + XChaCha20', role: 'kdsksync1_ isolated channel & BLAKE3 verify' },
          { name: 'Structured JSON Merge', role: 'Conflict-safe merge across desktop machines' },
          { name: 'Rust Unit Tests', role: 'Verified backup recovery & JSON sync merging' }
        ]
      }
    ],
    familyTitle: 'The Keep Suite Family',
    familyDesc: 'Three calm, local-first personal apps sharing unified brand assets, design tokens, and isolated end-to-end encrypted COS sync.',
    currentLabel: 'Current App',
    visitSite: 'Website',
    visitRepo: 'GitHub',
    licenseTitle: 'Local-First · Lightweight Native Desktop',
    licenseDesc: 'KeepDesk is maintained by gameknife with zero backend overhead. Star the repo or build your own portable hub.',
    starBtn: 'Star KeepDesk on GitHub'
  }
}
