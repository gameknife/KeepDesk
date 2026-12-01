import { useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import { FocusSheet } from "@keep-suite/ui";
import { ServiceIcon } from "../iconMap";
import type { ServiceItem } from "../types";

export interface LaunchpadSheetProps {
  open: boolean;
  services: ServiceItem[];
  onClose: () => void;
  onOpenExternal: (url: string) => void;
}

export function LaunchpadSheet({
  open,
  services,
  onClose,
  onOpenExternal,
}: LaunchpadSheetProps) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("全部");

  const categories = useMemo(() => {
    const set = new Set<string>(["全部"]);
    for (const s of services) set.add(s.category || "其他");
    return Array.from(set);
  }, [services]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return services.filter((s) => {
      const catOk = category === "全部" || (s.category || "其他") === category;
      const txtOk =
        !q ||
        s.name.toLowerCase().includes(q) ||
        (s.description || "").toLowerCase().includes(q) ||
        (s.category || "").toLowerCase().includes(q);
      return catOk && txtOk;
    });
  }, [services, query, category]);

  return (
    <FocusSheet open={open} onClose={onClose} variant="focus" maxWidth={860}>
      <div className="sheet-head">
        <div>
          <h2 className="sheet-title">全部启动台 · 服务入口</h2>
          <p className="sheet-sub">共 {services.length} 个入口，按名称或分类快速检索</p>
        </div>
        <button type="button" className="ks-tool-btn" onClick={onClose} aria-label="关闭">
          <X size={18} />
        </button>
      </div>

      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center", marginBottom: 16 }}>
        <div style={{ position: "relative", flex: "1 1 240px" }}>
          <Search
            size={14}
            style={{ position: "absolute", left: 11, top: "50%", transform: "translateY(-50%)", color: "var(--ks-muted)" }}
          />
          <input
            className="ks-input"
            style={{ paddingLeft: 34 }}
            placeholder="搜索入口名称或分类…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
          />
        </div>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`ks-btn ${category === cat ? "ks-btn-primary" : ""}`}
              style={{ height: 32, borderRadius: 999 }}
              onClick={() => setCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(175px, 1fr))", gap: 10 }}>
        {filtered.map((s, idx) => (
          <button
            key={`${s.name}-${idx}`}
            type="button"
            className="desk-svc-tile"
            style={{ padding: "12px 13px", background: "var(--ks-surface)" }}
            onClick={() => {
              onOpenExternal(s.url);
              onClose();
            }}
          >
            <span className="desk-svc-ico" style={{ width: 34, height: 34 }}>
              <ServiceIcon icon={s.icon} size={17} />
            </span>
            <span className="desk-svc-txt">
              <div className="desk-svc-name">{s.name}</div>
              <div className="desk-svc-desc">{s.description || s.category || "外部链接"}</div>
            </span>
          </button>
        ))}
        {filtered.length === 0 && <div className="desk-empty">没有匹配的服务入口</div>}
      </div>
    </FocusSheet>
  );
}
