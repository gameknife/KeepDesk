import { defineConfig } from 'vitepress'

const base = process.env.GITHUB_PAGES ? '/KeepDesk/' : '/'

export default defineConfig({
  base,
  title: '知序 · KeepDesk',
  description: '井然有序，每日序章。开机第一眼，今天要关心的事都在这一屏。',
  srcExclude: ['README.md'],
  ignoreDeadLinks: true,
  head: [
    ['link', { rel: 'icon', type: 'image/png', href: `${base}brand/appicon_keepdesk.png` }],
    ['meta', { name: 'theme-color', content: '#34477e' }],
    ['meta', { property: 'og:type', content: 'website' }],
    ['meta', { property: 'og:title', content: '知序 · KeepDesk — 开机第一眼，今天要关心的事都在这一屏' }],
    ['meta', { property: 'og:description', content: '项目进度、常用网站与服务、自选行情和订阅资讯，整理在同一个窗口里。' }],
    ['meta', { property: 'og:image', content: 'https://gameknife.github.io/KeepDesk/screenshots/keepdesk-desktop-light.png' }],
  ],

  locales: {
    root: {
      label: '简体中文',
      lang: 'zh-CN',
      themeConfig: {
        nav: [
          { text: '功能', link: '/#features' },
          { text: '隐私', link: '/#privacy' },
          { text: '下载', link: '/#download' },
          {
            text: '文档',
            items: [
              { text: '文档总览', link: '/docs/' },
              { text: '安装与构建指南', link: '/docs/getting-started' },
              { text: 'config.json 配置详解', link: '/docs/configuration' },
              { text: '本地容灾与 COS 同步', link: '/docs/sync-and-privacy' },
              { text: 'Bento 架构与套件集成', link: '/docs/architecture' }
            ]
          }
        ],
        sidebar: {
          '/docs/': [
            {
              text: '入门与使用',
              items: [
                { text: '文档总览', link: '/docs/' },
                { text: '安装与构建指南', link: '/docs/getting-started' },
                { text: 'config.json 配置详解', link: '/docs/configuration' }
              ]
            },
            {
              text: '同步与架构',
              items: [
                { text: '本地容灾与 COS 同步', link: '/docs/sync-and-privacy' },
                { text: 'Bento 架构与套件集成', link: '/docs/architecture' }
              ]
            }
          ]
        },
        footer: {
          message: '知序 KeepDesk · 知系 Keep Suite',
          copyright: 'Copyright © 2026 gameknife / KeepDesk'
        }
      }
    },
    en: {
      label: 'English',
      lang: 'en-US',
      link: '/en/',
      themeConfig: {
        nav: [
          { text: 'Features', link: '/en/#features' },
          { text: 'Privacy', link: '/en/#privacy' },
          { text: 'Download', link: '/en/#download' },
          {
            text: 'Docs',
            items: [
              { text: 'Docs Overview', link: '/en/docs/' },
              { text: 'Installation & Build', link: '/en/docs/getting-started' },
              { text: 'config.json Reference', link: '/en/docs/configuration' },
              { text: 'Backup & COS Sync', link: '/en/docs/sync-and-privacy' },
              { text: 'Architecture & Suite Kit', link: '/en/docs/architecture' }
            ]
          }
        ],
        sidebar: {
          '/en/docs/': [
            {
              text: 'Getting Started',
              items: [
                { text: 'Overview', link: '/en/docs/' },
                { text: 'Installation & Build', link: '/en/docs/getting-started' },
                { text: 'config.json Reference', link: '/en/docs/configuration' }
              ]
            },
            {
              text: 'Sync & Architecture',
              items: [
                { text: 'Backup & COS Sync', link: '/en/docs/sync-and-privacy' },
                { text: 'Architecture & Suite Kit', link: '/en/docs/architecture' }
              ]
            }
          ]
        },
        footer: {
          message: 'KeepDesk · Part of the Keep Suite',
          copyright: 'Copyright © 2026 gameknife / KeepDesk'
        }
      }
    }
  },

  themeConfig: {
    logo: {
      light: '/brand/icon_keepdesk_light.png',
      dark: '/brand/icon_keepdesk_dark.png',
      alt: 'KeepDesk Logo'
    },
    socialLinks: [
      { icon: 'github', link: 'https://github.com/gameknife/KeepDesk' }
    ]
  }
})
