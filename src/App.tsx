import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowRight, RefreshCw } from "lucide-react";
import {
  applySuiteAppearance,
  loadSuiteAppearance,
  saveSuiteAppearance,
  watchSystemTheme,
  type ResolvedTheme,
  type SuiteAppearance,
} from "@keep-suite/tokens";
import { BrandLockup, OverlayTitlebar, UpdatePrompt, UtilityCluster, useCosSync } from "@keep-suite/ui";
import { deskApi, deskCosSyncApi, deskWindowActions, deskUpdateApi, isTauriRuntime } from "./api";
import { LaunchpadSheet } from "./components/LaunchpadSheet";
import { NewsSheet } from "./components/NewsSheet";
import { ProjectDetailSheet } from "./components/ProjectDetailSheet";
import { SettingsModal } from "./components/SettingsModal";
import { ServiceIcon } from "./iconMap";
import type {
  DeskConfig,
  DeskMeta,
  MilestoneItem,
  NewsItem,
  ProjectItem,
  ServiceItem,
  StockQuote,
  TodoItem,
} from "./types";

const APPEARANCE_STORAGE_KEY = "keepdesk.appearance.v1";

function greetingWord(hour: number): string {
  if (hour >= 5 && hour < 11) return "早上好";
  if (hour >= 11 && hour < 13) return "中午好";
  if (hour >= 13 && hour < 18) return "下午好";
  if (hour >= 18 && hour < 23) return "晚上好";
  return "夜深了";
}

function formatTimeAgo(iso?: string): string {
  if (!iso) return "";
  const ts = new Date(iso).getTime();
  if (Number.isNaN(ts)) return "";
  const sec = (Date.now() - ts) / 1000;
  if (sec < 3600) return `${Math.max(1, Math.round(sec / 60))} 分钟前`;
  if (sec < 86400) return `${Math.round(sec / 3600)} 小时前`;
  return `${Math.round(sec / 86400)} 天前`;
}

function formatPrice(val: number, currency: string): string {
  const num = Number(val || 0).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  if (currency === "USD") return `$${num}`;
  return currency ? `${num} ${currency}` : num;
}

export function App() {
  // Default palette for 知序 KeepDesk: Cobalt Blue (极光蓝调)
  const [appearance, setAppearance] = useState<SuiteAppearance>(() =>
    loadSuiteAppearance(APPEARANCE_STORAGE_KEY, "cobalt", "system"),
  );
  const [resolvedTheme, setResolvedTheme] = useState<ResolvedTheme>(() =>
    applySuiteAppearance(appearance),
  );
  const [privacyMasked, setPrivacyMasked] = useState(false);
  const [now, setNow] = useState(() => new Date());

  const [meta, setMeta] = useState<DeskMeta>({
    title: "知序 KeepDesk",
    subtitle: "井然有序 · 项目、入口、行情与资讯一屏尽览",
    name: "",
    stock_color_scheme: "cn",
  });
  const [config, setConfig] = useState<DeskConfig | null>(null);
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [stocks, setStocks] = useState<StockQuote[]>([]);
  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [stocksUpdatedAt, setStocksUpdatedAt] = useState("");
  const [toast, setToast] = useState("");

  const [selectedProjectIdx, setSelectedProjectIdx] = useState<number | null>(null);
  const [launchpadOpen, setLaunchpadOpen] = useState(false);
  const [newsOpen, setNewsOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settingsInitCat, setSettingsInitCat] = useState<"display" | "sync">("display");

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(""), 2400);
  }, []);

  useEffect(() => {
    const resolved = applySuiteAppearance(appearance);
    setResolvedTheme(resolved);
    saveSuiteAppearance(APPEARANCE_STORAGE_KEY, appearance);
    if (appearance.themeMode === "system") {
      return watchSystemTheme((next) => {
        setResolvedTheme(next);
        applySuiteAppearance({ ...appearance, themeMode: next });
      });
    }
    return undefined;
  }, [appearance]);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const refreshAll = useCallback(async () => {
    if (!isTauriRuntime()) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const [m, cfg, svcs] = await Promise.all([
        deskApi.getMeta(),
        deskApi.getConfig(),
        deskApi.getServices(),
      ]);
      setMeta(m);
      setConfig(cfg);
      setServices(svcs);
      if (m.title) document.title = m.title;

      const [projs, quotes, feedNews] = await Promise.all([
        deskApi.getProjects().catch(() => cfg.projects),
        deskApi.getStocks().catch(() => []),
        deskApi.getNews().catch(() => []),
      ]);
      setProjects(projs);
      setStocks(quotes);
      setNews(feedNews);
      setStocksUpdatedAt(new Date().toLocaleTimeString());
    } catch (e) {
      showToast(`加载工作台失败：${String(e)}`);
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  const cosSync = useCosSync({
    api: deskCosSyncApi,
    onDataRefreshed: () => {
      void refreshAll();
    },
    onOpenSettings: () => {
      setSettingsInitCat("sync");
      setSettingsOpen(true);
    },
  });

  useEffect(() => {
    void refreshAll();
  }, [refreshAll]);

  const handleOpenExternal = useCallback((url: string) => {
    if (!url) return;
    if (isTauriRuntime()) {
      void deskApi.openExternal(url);
    } else {
      window.open(url, "_blank", "noopener,noreferrer");
    }
  }, []);

  const handleSaveConfig = useCallback(
    async (next: DeskConfig) => {
      await deskApi.saveConfig(next);
      setConfig(next);
      cosSync.markLocalMutation();
      showToast("配置已保存至 config.json");
      await refreshAll();
    },
    [cosSync, refreshAll, showToast],
  );

  const handleSaveProjectTodos = useCallback(
    async (todos: TodoItem[], milestones: MilestoneItem[]) => {
      if (selectedProjectIdx === null) return;
      const latest = await deskApi.getConfig();
      if (!latest.projects[selectedProjectIdx]) return;
      const nextProgress =
        todos.length > 0
          ? Math.round((todos.filter((t) => t.done).length / todos.length) * 100)
          : latest.projects[selectedProjectIdx].progress;
      latest.projects[selectedProjectIdx] = {
        ...latest.projects[selectedProjectIdx],
        todos,
        milestones,
        progress: nextProgress,
      };
      await deskApi.saveConfig(latest);
      setConfig(latest);
      setProjects((prev) =>
        prev.map((item, i) =>
          i === selectedProjectIdx ? { ...item, todos, milestones, progress: nextProgress } : item,
        ),
      );
      cosSync.markLocalMutation();
    },
    [selectedProjectIdx, cosSync],
  );

  const serviceGroups = useMemo(() => {
    const map = new Map<string, ServiceItem[]>();
    for (const s of services) {
      const cat = s.category || "其他";
      const list = map.get(cat) ?? [];
      list.push(s);
      map.set(cat, list);
    }
    return Array.from(map.entries());
  }, [services]);

  const days = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];
  const pad = (n: number) => String(n).padStart(2, "0");
  const dateStr = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  const timeStr = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
  const greeting = `${greetingWord(now.getHours())}${meta.name ? `，${meta.name}` : ""}`;
  const isUsColor = meta.stock_color_scheme === "us";

  return (
    <div className="desk-shell">
      {/* 34px Completely Blank Floating Transparent Overlay Titlebar */}
      {isTauriRuntime() && <OverlayTitlebar actions={deskWindowActions} />}
      {isTauriRuntime() && <UpdatePrompt api={deskUpdateApi} appName="知序" />}

      <div className="desk-container">
        {/* Top Row: Spacious Top-Left Baked Brand Lockup + Greeting | Live Clock + Unified Utility Capsule */}
        <header className="desk-header">
          <div className="desk-header-left">
            <BrandLockup appId="keepdesk" theme={resolvedTheme} iconSize={40} wordmarkHeight={42} />
            <div className="desk-header-divider" />
            <div>
              <div className="desk-greeting-title">{greeting}</div>
              <div className="desk-greeting-sub">
                {meta.subtitle || "井然有序 · 项目、入口、行情与资讯一屏尽览"}
              </div>
            </div>
          </div>

          <div className="desk-header-right">
            <div className="desk-glass-pill desk-clock ks-mono">
              <span>{dateStr}</span>
              <span className="desk-clock-sep">·</span>
              <span>{days[now.getDay()]}</span>
              <span className="desk-clock-sep">·</span>
              <span className="desk-clock-time">{timeStr}</span>
            </div>

            <div className="desk-glass-pill desk-utility-capsule">
              <UtilityCluster
                syncState={cosSync.indicatorState}
                syncTitle={cosSync.indicatorTitle}
                onSyncClick={cosSync.handleQuickIndicatorClick}
                theme={resolvedTheme}
                onToggleTheme={() =>
                  setAppearance((prev) => ({
                    ...prev,
                    themeMode: resolvedTheme === "dark" ? "light" : "dark",
                  }))
                }
                privacyMasked={privacyMasked}
                onTogglePrivacy={() => setPrivacyMasked((v) => !v)}
                onOpenSettings={() => {
                  setSettingsInitCat("display");
                  setSettingsOpen(true);
                }}
              />
            </div>
          </div>
        </header>

        {/* Signature Zero-Sidebar 1-Screen 3-Column Bento Grid */}
        <main className="desk-bento">
          {/* 1. Projects (2 cols) */}
          <section className="desk-card span-2">
            <div className="desk-card-head">
              <h2 className="desk-card-title">
                活跃项目 <span className="desk-count-pill">{projects.length} 个</span>
              </h2>
              <button
                type="button"
                className="desk-link-btn"
                onClick={() => void refreshAll()}
                title="刷新数据"
              >
                <RefreshCw size={12} className={loading ? "ks-spin" : ""} /> 刷新
              </button>
            </div>
            <div className="desk-card-body">
              {projects.length === 0 ? (
                <div className="desk-empty">点击右上角设置添加你的活跃项目。</div>
              ) : (
                <div className="desk-project-list">
                  {projects.map((p, idx) => {
                    const doneCount = (p.todos ?? []).filter((t) => t.done).length;
                    return (
                      <button
                        key={`${p.name}-${idx}`}
                        type="button"
                        className="desk-project-row"
                        onClick={() => setSelectedProjectIdx(idx)}
                      >
                        <div className="desk-project-top">
                          <span className="desk-project-name">{p.name}</span>
                          {p.status && <span className="desk-project-status">{p.status}</span>}
                        </div>
                        {p.description && <div className="desk-project-desc">{p.description}</div>}
                        <div className="desk-progress-track">
                          <div
                            className="desk-progress-fill"
                            style={{ width: `${Math.min(100, Math.max(0, p.progress || 0))}%` }}
                          />
                        </div>
                        <div className="desk-project-meta ks-tnum">
                          <span>进度 <strong>{p.progress || 0}%</strong></span>
                          {(p.todos ?? []).length > 0 && (
                            <span>待办 <strong>{doneCount}/{p.todos.length}</strong></span>
                          )}
                          {p.live?.last_commit_time && (
                            <span>最近提交 <strong>{formatTimeAgo(p.live.last_commit_time)}</strong></span>
                          )}
                          {p.repo && typeof p.live?.open_issues === "number" && (
                            <span>Issues <strong>{p.live.open_issues}</strong></span>
                          )}
                          {p.repo && typeof p.live?.stars === "number" && (
                            <span>★ <strong>{p.live.stars}</strong></span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </section>

          {/* 2. Markets (1 col) */}
          <section className="desk-card">
            <div className="desk-card-head">
              <h2 className="desk-card-title">自选行情</h2>
              <span className="ks-sync-muted ks-mono" style={{ fontSize: 10.5 }}>
                {stocksUpdatedAt ? `更新 ${stocksUpdatedAt}` : "Yahoo Finance"}
              </span>
            </div>
            <div className="desk-card-body">
              {stocks.length === 0 ? (
                <div className="desk-empty">点击右上角设置添加自选股票代码。</div>
              ) : (
                stocks.map((q, idx) => {
                  const up = q.change_percent >= 0;
                  const toneClass = isUsColor
                    ? up
                      ? "desk-up-us"
                      : "desk-down-us"
                    : up
                    ? "desk-up-cn"
                    : "desk-down-cn";
                  return (
                    <div key={`${q.symbol}-${idx}`} className="desk-market-row" title={q.error || q.symbol}>
                      <div style={{ minWidth: 0 }}>
                        <div className="desk-market-name">{q.name || q.symbol}</div>
                        <div className="desk-market-sym ks-mono">{q.symbol}</div>
                      </div>
                      <div className="desk-market-val ks-tnum">
                        <div className="desk-market-price">
                          {privacyMasked ? "••••" : q.live ? formatPrice(q.price, q.currency) : "—"}
                        </div>
                        <div className={`desk-market-delta ${toneClass}`}>
                          {q.live
                            ? `${up ? "+" : ""}${q.change_percent.toFixed(2)}%`
                            : q.error
                            ? "获取失败"
                            : "—"}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </section>

          {/* 3. Services Launchpad (2 cols) */}
          <section className="desk-card span-2">
            <div className="desk-card-head">
              <h2 className="desk-card-title">常用入口</h2>
              <button
                type="button"
                className="desk-link-btn"
                onClick={() => setLaunchpadOpen(true)}
              >
                全部启动台 <ArrowRight size={13} />
              </button>
            </div>
            <div className="desk-card-body">
              {serviceGroups.length === 0 ? (
                <div className="desk-empty">点击右上角设置添加常用入口。</div>
              ) : (
                serviceGroups.map(([cat, list]) => (
                  <div key={cat} className="desk-svc-group">
                    <div className="desk-svc-cat">{cat}</div>
                    <div className="desk-svc-grid">
                      {list.map((s, idx) => (
                        <button
                          key={`${s.name}-${idx}`}
                          type="button"
                          className="desk-svc-tile"
                          onClick={() => handleOpenExternal(s.url)}
                        >
                          <span className="desk-svc-ico">
                            <ServiceIcon icon={s.icon} size={15} />
                          </span>
                          <span className="desk-svc-txt">
                            <div className="desk-svc-name">{s.name}</div>
                            {s.description && <div className="desk-svc-desc">{s.description}</div>}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>

          {/* 4. RSS News (1 col) */}
          <section className="desk-card">
            <div className="desk-card-head">
              <h2 className="desk-card-title">订阅资讯</h2>
              <button type="button" className="desk-link-btn" onClick={() => setNewsOpen(true)}>
                全部资讯 <ArrowRight size={13} />
              </button>
            </div>
            <div className="desk-card-body">
              {news.length === 0 ? (
                <div className="desk-empty">点击右上角设置添加 RSS 订阅源。</div>
              ) : (
                news.slice(0, 8).map((n, idx) => (
                  <button
                    key={`${n.link}-${idx}`}
                    type="button"
                    className="desk-news-item"
                    onClick={() => handleOpenExternal(n.link)}
                  >
                    <div className="desk-news-title">{n.title}</div>
                    <div className="desk-news-meta">
                      {n.source}
                      {n.date ? ` · ${n.date}` : ""}
                    </div>
                  </button>
                ))
              )}
            </div>
          </section>
        </main>
      </div>

      {/* Adaptive Frosted Focus Sheets & Unified Settings Modal */}
      <ProjectDetailSheet
        project={selectedProjectIdx !== null ? projects[selectedProjectIdx] ?? null : null}
        onClose={() => setSelectedProjectIdx(null)}
        onSaveTodos={handleSaveProjectTodos}
        onOpenExternal={handleOpenExternal}
      />

      <LaunchpadSheet
        open={launchpadOpen}
        services={services}
        onClose={() => setLaunchpadOpen(false)}
        onOpenExternal={handleOpenExternal}
      />

      <NewsSheet
        open={newsOpen}
        news={news}
        onClose={() => setNewsOpen(false)}
        onOpenExternal={handleOpenExternal}
      />

      <SettingsModal
        open={settingsOpen}
        initialCategory={settingsInitCat}
        config={config}
        appearance={appearance}
        sync={cosSync}
        onChangeAppearance={setAppearance}
        onSaveConfig={handleSaveConfig}
        onClose={() => setSettingsOpen(false)}
      />

      {toast && <div className="desk-toast">{toast}</div>}
    </div>
  );
}
