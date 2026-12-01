import { defineConfig } from 'vitepress'

const base = process.env.GITHUB_PAGES ? '/KeepDesk/' : '/'

export default defineConfig({
  base,
  title: '知序 · KeepDesk',
  description: '井然有序 · 每日序章。随时打开、一屏总览的个人桌面工作台原生应用',
  srcExclude: ['README.md'],
  ignoreDeadLinks: true,
  head: [
    ['link', { rel: 'icon', type: 'image/png', href: `${base}brand/appicon_keepdesk.png` }],
    ['meta', { name: 'theme-color', content: '#4f46e5' }],
    ['meta', { property: 'og:type', content: 'website' }],
    ['meta', { property: 'og:title', content: '知序 · KeepDesk — 一屏总览的个人桌面工作台原生应用' }],
    ['meta', { property: 'og:description', content: '零侧栏一屏三列 Bento 总览：项目进度与 GitHub 联动、离线服务启动台、Yahoo Finance 实时行情、RSS 订阅与端到端加密 COS 同步。' }],
    ['meta', { property: 'og:image', content: 'https://gameknife.github.io/KeepDesk/screenshots/keepdesk-desktop-light.png' }],
  ],

  locales: {
    root: {
      label: '简体中文',
      lang: 'zh-CN',
      themeConfig: {
        nav: [
          { text: '首页', link: '/' },
          { text: '核心能力', link: '/#features' },
          { text: '界面体验', link: '/#showcase' },
          { text: '隐私与规格', link: '/#specs' },
          { text: '快速开始', link: '/#quickstart' },
          {
            text: '文档手册',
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
          message: '本地优先个人桌面工作台 · 知系 Keep Suite 产品家族成员',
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
          { text: 'Home', link: '/en/' },
          { text: 'Features', link: '/en/#features' },
          { text: 'Showcase', link: '/en/#showcase' },
          { text: 'Privacy & Specs', link: '/en/#specs' },
          { text: 'Quick Start', link: '/en/#quickstart' },
          {
            text: 'Documentation',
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
          message: 'Local-First Personal Desktop Hub · Part of the Keep Suite Family',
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
