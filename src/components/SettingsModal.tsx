import { useEffect, useState } from "react";
import { Plus, Trash2, X } from "lucide-react";
import {
  SUITE_PALETTE_OPTIONS,
  type SuiteAppearance,
  type SuitePalette,
  type ThemeMode,
} from "@keep-suite/tokens";
import { CosSyncPanel, FocusSheet, type CosSyncController } from "@keep-suite/ui";
import { ICON_PICKER_KEYS, ServiceIcon } from "../iconMap";
import type { DeskConfig } from "../types";

export interface SettingsModalProps {
  open: boolean;
  initialCategory?: "display" | "sync" | "general" | "projects" | "services" | "markets";
  config: DeskConfig | null;
  appearance: SuiteAppearance;
  sync: CosSyncController;
  onChangeAppearance: (next: SuiteAppearance) => void;
  onSaveConfig: (next: DeskConfig) => Promise<void>;
  onClose: () => void;
}

export function SettingsModal({
  open,
  initialCategory = "display",
  config,
  appearance,
  sync,
  onChangeAppearance,
  onSaveConfig,
  onClose,
}: SettingsModalProps) {
  const [cat, setCat] = useState(initialCategory);
  const [draft, setDraft] = useState<DeskConfig | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setCat(initialCategory);
      if (config) setDraft(structuredClone(config));
    }
  }, [open, initialCategory, config]);

  if (!open) return null;

  const commitDraft = async () => {
    if (!draft) return;
    setSaving(true);
    try {
      await onSaveConfig(draft);
    } finally {
      setSaving(false);
    }
  };

  return (
    <FocusSheet open={open} onClose={onClose} variant="modal" maxWidth={780}>
      <div className="settings-modal-head">
        <div>
          <div className="ks-sync-title ks-serif" style={{ fontSize: 17 }}>偏好设置 · 知序 KeepDesk</div>
          <div className="ks-sync-muted">知系全套件共享主题系统、独立 COS 同步通道与工作台配置</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          {draft && cat !== "display" && cat !== "sync" && (
            <button
              type="button"
              className="ks-btn ks-btn-primary"
              disabled={saving}
              onClick={() => void commitDraft()}
            >
              {saving ? "保存中…" : "保存配置"}
            </button>
          )}
          <button type="button" className="ks-tool-btn" onClick={onClose} aria-label="关闭">
            <X size={17} />
          </button>
        </div>
      </div>

      <div className="settings-modal-body" style={{ height: 520 }}>
        <aside className="settings-nav">
          {(
            [
              ["display", "外观与主题", "纸白 / 夜色与 4 套色板"],
              ["sync", "COS 云同步", "keepdesk-sync 多机同步"],
              ["general", "常规与 GitHub", "问候名、Token 与涨跌色"],
              ["projects", "活跃项目", "项目列表与仓库地址"],
              ["services", "常用入口", "启动台快捷服务"],
              ["markets", "行情与资讯", "自选代码与 RSS 订阅"],
            ] as const
          ).map(([key, title, sub]) => (
            <button
              key={key}
              type="button"
              className={`settings-nav-btn ${cat === key ? "is-active" : ""}`}
              onClick={() => setCat(key)}
            >
              <div style={{ fontSize: 13.5, fontWeight: 600 }}>{title}</div>
              <div style={{ fontSize: 11.5, opacity: 0.72, marginTop: 2 }}>{sub}</div>
            </button>
          ))}
        </aside>

        <div className="settings-content">
          {cat === "display" && (
            <>
              <div className="ks-sync-card">
                <div className="ks-sync-title">明暗模式</div>
                <div className="ks-seg">
                  {(
                    [
                      ["light", "浅色 · 纸白"],
                      ["dark", "深色 · 夜色"],
                      ["system", "跟随系统"],
                    ] as Array<[ThemeMode, string]>
                  ).map(([mode, label]) => (
                    <button
                      key={mode}
                      type="button"
                      className={`ks-seg-btn ${appearance.themeMode === mode ? "is-active" : ""}`}
                      onClick={() => onChangeAppearance({ ...appearance, themeMode: mode })}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="ks-sync-card">
                <div className="ks-sync-title">知系色彩主题（知序默认：极光蓝调）</div>
                <div className="palette-grid">
                  {SUITE_PALETTE_OPTIONS.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      className={`palette-card ${appearance.palette === p.id ? "is-active" : ""}`}
                      onClick={() => onChangeAppearance({ ...appearance, palette: p.id as SuitePalette })}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                        <span style={{ width: 13, height: 13, borderRadius: 999, background: p.swatch }} />
                        <span style={{ fontSize: 13.5, fontWeight: 600 }}>{p.label}</span>
                      </div>
                      <div style={{ fontSize: 11, color: "var(--ks-muted)" }}>{p.description}</div>
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {cat === "sync" && (
            <CosSyncPanel
              appId="keepdesk"
              sync={sync}
              payloadSummary="config.json（项目/待办/里程碑/常用入口/自选行情/RSS 源，支持双端 JSON 结构化合并）"
              excludeSummary="远端留空 github_token 时自动保留本机密钥；不上传 WebView 缓存"
            />
          )}

          {cat === "general" && draft && (
            <div className="ks-sync-card">
              <div className="ks-sync-grid">
                <div className="ks-field">
                  <label>窗口标题</label>
                  <input
                    className="ks-input"
                    value={draft.title}
                    onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                  />
                </div>
                <div className="ks-field">
                  <label>问候称呼</label>
                  <input
                    className="ks-input"
                    value={draft.name}
                    onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                  />
                </div>
              </div>
              <div className="ks-field">
                <label>GitHub Personal Access Token（用于提升项目提交/Issue 查询限额）</label>
                <input
                  type="password"
                  className="ks-input"
                  value={draft.github_token}
                  onChange={(e) => setDraft({ ...draft, github_token: e.target.value })}
                  placeholder="ghp_...（可留空）"
                />
              </div>
              <div className="ks-field">
                <label>行情涨跌色惯例</label>
                <div className="ks-seg">
                  <button
                    type="button"
                    className={`ks-seg-btn ${draft.stocks.color_scheme !== "us" ? "is-active" : ""}`}
                    onClick={() =>
                      setDraft({ ...draft, stocks: { ...draft.stocks, color_scheme: "cn" } })
                    }
                  >
                    A 股惯例（红涨绿跌）
                  </button>
                  <button
                    type="button"
                    className={`ks-seg-btn ${draft.stocks.color_scheme === "us" ? "is-active" : ""}`}
                    onClick={() =>
                      setDraft({ ...draft, stocks: { ...draft.stocks, color_scheme: "us" } })
                    }
                  >
                    美股惯例（绿涨红跌）
                  </button>
                </div>
              </div>
            </div>
          )}

          {cat === "projects" && draft && (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {draft.projects.map((p, idx) => (
                <div key={idx} className="ks-sync-card">
                  <div className="ks-sync-row">
                    <span className="ks-sync-title">项目 #{idx + 1}</span>
                    <button
                      type="button"
                      className="ks-tool-btn"
                      onClick={() =>
                        setDraft({ ...draft, projects: draft.projects.filter((_, i) => i !== idx) })
                      }
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                  <div className="ks-sync-grid">
                    <div className="ks-field">
                      <label>项目名称</label>
                      <input
                        className="ks-input"
                        value={p.name}
                        onChange={(e) => {
                          const next = [...draft.projects];
                          next[idx] = { ...p, name: e.target.value };
                          setDraft({ ...draft, projects: next });
                        }}
                      />
                    </div>
                    <div className="ks-field">
                      <label>状态标签</label>
                      <input
                        className="ks-input"
                        value={p.status}
                        onChange={(e) => {
                          const next = [...draft.projects];
                          next[idx] = { ...p, status: e.target.value };
                          setDraft({ ...draft, projects: next });
                        }}
                      />
                    </div>
                    <div className="ks-field">
                      <label>GitHub 仓库 (owner/repo)</label>
                      <input
                        className="ks-input"
                        value={p.repo}
                        onChange={(e) => {
                          const next = [...draft.projects];
                          next[idx] = { ...p, repo: e.target.value };
                          setDraft({ ...draft, projects: next });
                        }}
                      />
                    </div>
                    <div className="ks-field">
                      <label>进度 (0-100)</label>
                      <input
                        type="number"
                        min={0}
                        max={100}
                        className="ks-input"
                        value={p.progress}
                        onChange={(e) => {
                          const next = [...draft.projects];
                          next[idx] = { ...p, progress: Number(e.target.value) || 0 };
                          setDraft({ ...draft, projects: next });
                        }}
                      />
                    </div>
                  </div>
                  <div className="ks-field">
                    <label>简介</label>
                    <input
                      className="ks-input"
                      value={p.description}
                      onChange={(e) => {
                        const next = [...draft.projects];
                        next[idx] = { ...p, description: e.target.value };
                        setDraft({ ...draft, projects: next });
                      }}
                    />
                  </div>
                </div>
              ))}
              <button
                type="button"
                className="ks-btn"
                onClick={() =>
                  setDraft({
                    ...draft,
                    projects: [
                      ...draft.projects,
                      {
                        name: "新项目",
                        description: "",
                        repo: "",
                        url: "",
                        status: "进行中",
                        progress: 0,
                        tags: [],
                        todos: [],
                        milestones: [],
                      },
                    ],
                  })
                }
              >
                <Plus size={14} /> 添加项目
              </button>
            </div>
          )}

          {cat === "services" && draft && (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {draft.services.map((s, idx) => (
                <div key={idx} className="ks-sync-card">
                  <div className="ks-sync-row">
                    <span className="ks-sync-title" style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                      <ServiceIcon icon={s.icon} size={15} /> {s.name || `入口 #${idx + 1}`}
                    </span>
                    <button
                      type="button"
                      className="ks-tool-btn"
                      onClick={() =>
                        setDraft({ ...draft, services: draft.services.filter((_, i) => i !== idx) })
                      }
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                  <div className="ks-sync-grid">
                    <div className="ks-field">
                      <label>名称</label>
                      <input
                        className="ks-input"
                        value={s.name}
                        onChange={(e) => {
                          const next = [...draft.services];
                          next[idx] = { ...s, name: e.target.value };
                          setDraft({ ...draft, services: next });
                        }}
                      />
                    </div>
                    <div className="ks-field">
                      <label>分类</label>
                      <input
                        className="ks-input"
                        value={s.category}
                        onChange={(e) => {
                          const next = [...draft.services];
                          next[idx] = { ...s, category: e.target.value };
                          setDraft({ ...draft, services: next });
                        }}
                      />
                    </div>
                    <div className="ks-field">
                      <label>链接 URL</label>
                      <input
                        className="ks-input"
                        value={s.url}
                        onChange={(e) => {
                          const next = [...draft.services];
                          next[idx] = { ...s, url: e.target.value };
                          setDraft({ ...draft, services: next });
                        }}
                      />
                    </div>
                    <div className="ks-field">
                      <label>离线图标</label>
                      <select
                        className="ks-input"
                        value={ICON_PICKER_KEYS.some((k) => k.token === s.icon) ? s.icon : "ti:link"}
                        onChange={(e) => {
                          const next = [...draft.services];
                          next[idx] = { ...s, icon: e.target.value };
                          setDraft({ ...draft, services: next });
                        }}
                      >
                        {ICON_PICKER_KEYS.map((opt) => (
                          <option key={opt.token} value={opt.token}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              ))}
              <button
                type="button"
                className="ks-btn"
                onClick={() =>
                  setDraft({
                    ...draft,
                    services: [
                      ...draft.services,
                      { name: "新入口", url: "https://", description: "", category: "常用", icon: "ti:link" },
                    ],
                  })
                }
              >
                <Plus size={14} /> 添加常用入口
              </button>
            </div>
          )}

          {cat === "markets" && draft && (
            <>
              <div className="ks-sync-card">
                <div className="ks-sync-title">自选行情代码（Yahoo Finance）</div>
                {draft.stocks.symbols.map((st, idx) => (
                  <div key={idx} style={{ display: "grid", gridTemplateColumns: "1fr 1fr auto", gap: 8 }}>
                    <input
                      className="ks-input"
                      placeholder="代码，如 000300.SS / ^NDX"
                      value={st.symbol}
                      onChange={(e) => {
                        const syms = [...draft.stocks.symbols];
                        syms[idx] = { ...st, symbol: e.target.value };
                        setDraft({ ...draft, stocks: { ...draft.stocks, symbols: syms } });
                      }}
                    />
                    <input
                      className="ks-input"
                      placeholder="显示名称"
                      value={st.name}
                      onChange={(e) => {
                        const syms = [...draft.stocks.symbols];
                        syms[idx] = { ...st, name: e.target.value };
                        setDraft({ ...draft, stocks: { ...draft.stocks, symbols: syms } });
                      }}
                    />
                    <button
                      type="button"
                      className="ks-tool-btn"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          stocks: {
                            ...draft.stocks,
                            symbols: draft.stocks.symbols.filter((_, i) => i !== idx),
                          },
                        })
                      }
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  className="ks-btn"
                  style={{ alignSelf: "flex-start" }}
                  onClick={() =>
                    setDraft({
                      ...draft,
                      stocks: {
                        ...draft.stocks,
                        symbols: [...draft.stocks.symbols, { symbol: "", name: "" }],
                      },
                    })
                  }
                >
                  <Plus size={14} /> 添加自选股
                </button>
              </div>

              <div className="ks-sync-card">
                <div className="ks-sync-title">RSS 订阅源</div>
                {draft.news.feeds.map((f, idx) => (
                  <div key={idx} style={{ display: "grid", gridTemplateColumns: "0.7fr 1.3fr auto", gap: 8 }}>
                    <input
                      className="ks-input"
                      placeholder="名称"
                      value={f.name}
                      onChange={(e) => {
                        const feeds = [...draft.news.feeds];
                        feeds[idx] = { ...f, name: e.target.value };
                        setDraft({ ...draft, news: { ...draft.news, feeds } });
                      }}
                    />
                    <input
                      className="ks-input"
                      placeholder="https://..."
                      value={f.url}
                      onChange={(e) => {
                        const feeds = [...draft.news.feeds];
                        feeds[idx] = { ...f, url: e.target.value };
                        setDraft({ ...draft, news: { ...draft.news, feeds } });
                      }}
                    />
                    <button
                      type="button"
                      className="ks-tool-btn"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          news: {
                            ...draft.news,
                            feeds: draft.news.feeds.filter((_, i) => i !== idx),
                          },
                        })
                      }
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  className="ks-btn"
                  style={{ alignSelf: "flex-start" }}
                  onClick={() =>
                    setDraft({
                      ...draft,
                      news: {
                        ...draft.news,
                        feeds: [...draft.news.feeds, { name: "", url: "" }],
                      },
                    })
                  }
                >
                  <Plus size={14} /> 添加订阅源
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </FocusSheet>
  );
}
