import { useEffect, useState } from "react";
import { Check, ExternalLink, Plus, Trash2, X } from "lucide-react";
import { FocusSheet } from "@keep-suite/ui";
import type { MilestoneItem, ProjectItem, TodoItem } from "../types";

export interface ProjectDetailSheetProps {
  project: ProjectItem | null;
  onClose: () => void;
  onSaveTodos: (todos: TodoItem[], milestones: MilestoneItem[]) => Promise<void>;
  onOpenExternal: (url: string) => void;
}

export function ProjectDetailSheet({
  project,
  onClose,
  onSaveTodos,
  onOpenExternal,
}: ProjectDetailSheetProps) {
  const [todos, setTodos] = useState<TodoItem[]>([]);
  const [milestones, setMilestones] = useState<MilestoneItem[]>([]);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState("");

  useEffect(() => {
    if (!project) return;
    setTodos((project.todos ?? []).map((t) => ({ ...t })));
    setMilestones((project.milestones ?? []).map((m) => ({ ...m })));
    setEditing(false);
    setSaving("");
  }, [project]);

  if (!project) return null;

  const commit = async (nextTodos: TodoItem[], nextMiles: MilestoneItem[]) => {
    setTodos(nextTodos);
    setMilestones(nextMiles);
    setSaving("保存中…");
    try {
      await onSaveTodos(
        nextTodos.filter((t) => t.text.trim()),
        nextMiles.filter((m) => m.label.trim()),
      );
      setSaving("已保存");
      window.setTimeout(() => setSaving(""), 1500);
    } catch {
      setSaving("保存失败");
    }
  };

  const progress =
    todos.length > 0
      ? Math.round((todos.filter((t) => t.done).length / todos.length) * 100)
      : project.progress || 0;

  return (
    <FocusSheet open={Boolean(project)} onClose={onClose} variant="focus" maxWidth={700}>
      <div className="sheet-head">
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
            <span className="desk-count-pill">知序 KeepDesk · 项目详情</span>
            {project.status && <span className="desk-project-status">{project.status}</span>}
          </div>
          <h2 className="sheet-title">{project.name}</h2>
          {project.description && <p className="sheet-sub">{project.description}</p>}
        </div>
        <button type="button" className="ks-tool-btn" onClick={onClose} aria-label="关闭">
          <X size={18} />
        </button>
      </div>

      <div className="sheet-card" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
          <div style={{ display: "flex", gap: 20 }}>
            <div>
              <div className="ks-sync-muted">当前进度</div>
              <div className="ks-tnum" style={{ fontSize: 22, fontWeight: 750 }}>{progress}%</div>
            </div>
            {project.repo && project.live && (
              <>
                <div>
                  <div className="ks-sync-muted">Open Issues</div>
                  <div className="ks-tnum" style={{ fontSize: 22, fontWeight: 750 }}>{project.live.open_issues}</div>
                </div>
                <div>
                  <div className="ks-sync-muted">Stars</div>
                  <div className="ks-tnum" style={{ fontSize: 22, fontWeight: 750 }}>{project.live.stars}</div>
                </div>
              </>
            )}
          </div>
          {project.url && (
            <button type="button" className="ks-btn" onClick={() => onOpenExternal(project.url)}>
              打开项目 <ExternalLink size={13} />
            </button>
          )}
        </div>

        <div className="desk-progress-track" style={{ height: 7, marginTop: 0 }}>
          <div className="desk-progress-fill" style={{ width: `${Math.min(100, Math.max(0, progress))}%` }} />
        </div>

        {project.live?.last_commit && (
          <div style={{ padding: "10px 12px", borderRadius: 10, background: "var(--ks-surface-subtle)", fontSize: 12.5 }}>
            <div className="ks-sync-muted" style={{ marginBottom: 3 }}>最近提交</div>
            <div>{project.live.last_commit}</div>
          </div>
        )}

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div className="ks-sync-title">待办与里程碑</div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            {saving && <span className="ks-sync-muted" style={{ color: "var(--ks-good-text)" }}>{saving}</span>}
            <button
              type="button"
              className={`ks-btn ${editing ? "ks-btn-primary" : ""}`}
              style={{ height: 28, padding: "0 10px" }}
              onClick={() => setEditing((v) => !v)}
            >
              {editing ? "完成" : "编辑"}
            </button>
          </div>
        </div>

        {/* Todos */}
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <div className="ks-sync-muted" style={{ fontWeight: 600 }}>待办事项</div>
          {todos.length === 0 && !editing && <div className="ks-sync-muted">暂无待办，点右上角「编辑」添加</div>}
          {todos.map((t, idx) => (
            <div
              key={idx}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: "8px 10px",
                borderRadius: 10,
                background: "var(--ks-surface-subtle)",
                border: "1px solid var(--ks-hairline)",
              }}
            >
              <button
                type="button"
                onClick={() => {
                  const next = todos.map((item, i) => (i === idx ? { ...item, done: !item.done } : item));
                  void commit(next, milestones);
                }}
                style={{
                  width: 20,
                  height: 20,
                  borderRadius: 6,
                  border: t.done ? "none" : "1.5px solid var(--ks-border-strong)",
                  background: t.done ? "var(--ks-accent)" : "transparent",
                  color: "#fff",
                  display: "grid",
                  placeItems: "center",
                  cursor: "pointer",
                  flexShrink: 0,
                }}
              >
                {t.done && <Check size={12} strokeWidth={2.5} />}
              </button>
              {editing ? (
                <>
                  <input
                    className="ks-input"
                    style={{ height: 30 }}
                    value={t.text}
                    onChange={(e) => {
                      const next = todos.map((item, i) => (i === idx ? { ...item, text: e.target.value } : item));
                      setTodos(next);
                    }}
                    onBlur={() => void commit(todos, milestones)}
                  />
                  <button
                    type="button"
                    className="ks-tool-btn"
                    onClick={() => void commit(todos.filter((_, i) => i !== idx), milestones)}
                  >
                    <Trash2 size={14} />
                  </button>
                </>
              ) : (
                <span
                  style={{
                    fontSize: 13,
                    textDecoration: t.done ? "line-through" : "none",
                    color: t.done ? "var(--ks-muted)" : "var(--ks-text)",
                  }}
                >
                  {t.text}
                </span>
              )}
            </div>
          ))}
          {editing && (
            <button
              type="button"
              className="ks-btn"
              style={{ alignSelf: "flex-start", height: 30 }}
              onClick={() => setTodos([...todos, { text: "", done: false }])}
            >
              <Plus size={13} /> 添加待办
            </button>
          )}
        </div>

        {/* Milestones */}
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <div className="ks-sync-muted" style={{ fontWeight: 600 }}>里程碑</div>
          {milestones.length === 0 && !editing && <div className="ks-sync-muted">暂无里程碑</div>}
          {milestones.map((m, idx) => (
            <div
              key={idx}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: "8px 10px",
                borderRadius: 10,
                background: "var(--ks-surface-subtle)",
                border: "1px solid var(--ks-hairline)",
              }}
            >
              <button
                type="button"
                onClick={() => {
                  const next = milestones.map((item, i) => (i === idx ? { ...item, done: !item.done } : item));
                  void commit(todos, next);
                }}
                style={{
                  width: 20,
                  height: 20,
                  borderRadius: 6,
                  border: m.done ? "none" : "1.5px solid var(--ks-border-strong)",
                  background: m.done ? "var(--ks-accent)" : "transparent",
                  color: "#fff",
                  display: "grid",
                  placeItems: "center",
                  cursor: "pointer",
                  flexShrink: 0,
                }}
              >
                {m.done && <Check size={12} strokeWidth={2.5} />}
              </button>
              {editing ? (
                <>
                  <input
                    className="ks-input"
                    style={{ height: 30 }}
                    value={m.label}
                    onChange={(e) => {
                      const next = milestones.map((item, i) => (i === idx ? { ...item, label: e.target.value } : item));
                      setMilestones(next);
                    }}
                    onBlur={() => void commit(todos, milestones)}
                  />
                  <button
                    type="button"
                    className="ks-tool-btn"
                    onClick={() => void commit(todos, milestones.filter((_, i) => i !== idx))}
                  >
                    <Trash2 size={14} />
                  </button>
                </>
              ) : (
                <span
                  style={{
                    fontSize: 13,
                    textDecoration: m.done ? "line-through" : "none",
                    color: m.done ? "var(--ks-muted)" : "var(--ks-text)",
                  }}
                >
                  {m.label}
                </span>
              )}
            </div>
          ))}
          {editing && (
            <button
              type="button"
              className="ks-btn"
              style={{ alignSelf: "flex-start", height: 30 }}
              onClick={() => setMilestones([...milestones, { label: "", done: false }])}
            >
              <Plus size={13} /> 添加里程碑
            </button>
          )}
        </div>
      </div>
    </FocusSheet>
  );
}
