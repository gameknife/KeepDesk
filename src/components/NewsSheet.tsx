import { ExternalLink, X } from "lucide-react";
import { FocusSheet } from "@keep-suite/ui";
import type { NewsItem } from "../types";

export interface NewsSheetProps {
  open: boolean;
  news: NewsItem[];
  onClose: () => void;
  onOpenExternal: (url: string) => void;
}

export function NewsSheet({ open, news, onClose, onOpenExternal }: NewsSheetProps) {
  return (
    <FocusSheet open={open} onClose={onClose} variant="focus" maxWidth={740}>
      <div className="sheet-head">
        <div>
          <h2 className="sheet-title">全部订阅资讯</h2>
          <p className="sheet-sub">{news.length} 条来自你的 RSS 订阅源</p>
        </div>
        <button type="button" className="ks-tool-btn" onClick={onClose} aria-label="关闭">
          <X size={18} />
        </button>
      </div>

      <div className="sheet-card" style={{ padding: 10 }}>
        {news.map((item, idx) => (
          <button
            key={`${item.link}-${idx}`}
            type="button"
            className="desk-news-item"
            style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}
            onClick={() => onOpenExternal(item.link)}
          >
            <div style={{ minWidth: 0 }}>
              <div className="desk-news-title" style={{ WebkitLineClamp: 2 }}>{item.title}</div>
              <div className="desk-news-meta">
                {item.source}
                {item.date ? ` · ${item.date}` : ""}
              </div>
            </div>
            <ExternalLink size={14} style={{ flexShrink: 0, color: "var(--ks-muted)" }} />
          </button>
        ))}
        {news.length === 0 && <div className="desk-empty">暂无订阅资讯</div>}
      </div>
    </FocusSheet>
  );
}
