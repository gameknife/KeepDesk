//! 知序 KeepDesk independent COS end-to-end encrypted sync channel (`keepdesk-sync/{ws}`).
//! Syncs `config.json` across desktop workstations with structured JSON field/todo merging.

use crate::config::{Config, ConfigStore, Feed, Milestone, Project, Service, Stock, Todo};
use crate::sources::Sources;
use chrono::Utc;
use keep_sync_cos::{
    ChannelProfile, SyncAutoPolicyResult, SyncConnectionTestResult, SyncEngine, SyncMaterial,
    SyncPayloadAdapter, SyncReconcileResult, SyncRemotePollResult, SyncResolveConflictRequest,
    SyncResolveConflictResult, SyncSetAutoPolicyRequest, SyncSetupCreateRequest,
    SyncSetupCreateResult, SyncSetupLinkRequest, SyncSetupLinkResult, SyncShareCodeGenerateRequest,
    SyncShareCodeParseRequest, SyncShareCodeParseResult, SyncShareCodeResult, SyncStatus,
};
use std::collections::HashSet;
use std::fs;
use std::path::{Path, PathBuf};
use tauri::{async_runtime, AppHandle, Manager};

pub struct KeepDeskSyncState {
    pub sync_dir: PathBuf,
    pub config_path: PathBuf,
}

struct KeepDeskSyncAdapter {
    sync_dir: PathBuf,
    config_path: PathBuf,
}

impl KeepDeskSyncAdapter {
    fn from_app(app: &AppHandle) -> Self {
        let st = app.state::<KeepDeskSyncState>();
        Self {
            sync_dir: st.sync_dir.clone(),
            config_path: st.config_path.clone(),
        }
    }
}

/// Structured merge of two `Config` snapshots (remote base + local additions/updates).
pub fn merge_configs(remote: &Config, local: &Config) -> Config {
    let mut out = remote.clone();
    if out.title.trim().is_empty() && !local.title.trim().is_empty() {
        out.title = local.title.clone();
    }
    if out.subtitle.trim().is_empty() && !local.subtitle.trim().is_empty() {
        out.subtitle = local.subtitle.clone();
    }
    if out.name.trim().is_empty() && !local.name.trim().is_empty() {
        out.name = local.name.clone();
    }
    if !local.github_token.trim().is_empty() {
        out.github_token = local.github_token.clone();
    }

    // Merge projects by name, preserving todos/milestones from both sides
    for lp in &local.projects {
        if let Some(rp) = out.projects.iter_mut().find(|p| p.name == lp.name) {
            if !lp.description.trim().is_empty() {
                rp.description = lp.description.clone();
            }
            if !lp.repo.trim().is_empty() {
                rp.repo = lp.repo.clone();
            }
            if !lp.url.trim().is_empty() {
                rp.url = lp.url.clone();
            }
            if !lp.status.trim().is_empty() {
                rp.status = lp.status.clone();
            }
            rp.progress = rp.progress.max(lp.progress);
            merge_todos(&mut rp.todos, &lp.todos);
            merge_milestones(&mut rp.milestones, &lp.milestones);
            for tag in &lp.tags {
                if !rp.tags.contains(tag) {
                    rp.tags.push(tag.clone());
                }
            }
        } else {
            let mut cloned: Project = lp.clone();
            cloned.live = None;
            out.projects.push(cloned);
        }
    }

    // Merge services by URL (fallback name)
    let mut svc_keys: HashSet<String> = out
        .services
        .iter()
        .map(|s| service_key(s))
        .collect();
    for ls in &local.services {
        let key = service_key(ls);
        if svc_keys.insert(key) {
            out.services.push(ls.clone());
        }
    }

    // Merge stocks by symbol
    let mut sym_keys: HashSet<String> = out
        .stocks
        .symbols
        .iter()
        .map(|s| s.symbol.to_ascii_uppercase())
        .collect();
    for ls in &local.stocks.symbols {
        if sym_keys.insert(ls.symbol.to_ascii_uppercase()) {
            out.stocks.symbols.push(Stock {
                symbol: ls.symbol.clone(),
                name: ls.name.clone(),
            });
        }
    }

    // Merge RSS feeds by url
    let mut feed_keys: HashSet<String> = out
        .news
        .feeds
        .iter()
        .map(|f| f.url.trim().to_string())
        .collect();
    for lf in &local.news.feeds {
        if feed_keys.insert(lf.url.trim().to_string()) {
            out.news.feeds.push(Feed {
                name: lf.name.clone(),
                url: lf.url.clone(),
            });
        }
    }

    out
}

fn service_key(s: &Service) -> String {
    if !s.url.trim().is_empty() {
        s.url.trim().to_ascii_lowercase()
    } else {
        s.name.trim().to_ascii_lowercase()
    }
}

fn merge_todos(target: &mut Vec<Todo>, incoming: &[Todo]) {
    for t in incoming {
        if let Some(existing) = target.iter_mut().find(|e| e.text == t.text) {
            existing.done = existing.done || t.done;
        } else if !t.text.trim().is_empty() {
            target.push(t.clone());
        }
    }
}

fn merge_milestones(target: &mut Vec<Milestone>, incoming: &[Milestone]) {
    for m in incoming {
        if let Some(existing) = target.iter_mut().find(|e| e.label == m.label) {
            existing.done = existing.done || m.done;
        } else if !m.label.trim().is_empty() {
            target.push(m.clone());
        }
    }
}

fn write_atomic(path: &Path, bytes: &[u8]) -> Result<(), String> {
    if let Some(parent) = path.parent() {
        fs::create_dir_all(parent).map_err(|e| format!("创建目录失败: {e}"))?;
    }
    let tmp = path.with_extension("sync.tmp");
    fs::write(&tmp, bytes).map_err(|e| format!("写入临时配置失败: {e}"))?;
    if let Err(err) = fs::rename(&tmp, path) {
        let _ = fs::remove_file(path);
        fs::rename(&tmp, path).map_err(|_| format!("替换配置文件失败: {err}"))?;
    }
    Ok(())
}

impl SyncPayloadAdapter for KeepDeskSyncAdapter {
    fn sync_dir(&self, create: bool) -> Result<PathBuf, String> {
        if create {
            fs::create_dir_all(&self.sync_dir).map_err(|e| format!("创建同步目录失败: {e}"))?;
        }
        Ok(self.sync_dir.clone())
    }

    fn read_local(&self) -> Result<SyncMaterial, String> {
        let raw = fs::read(&self.config_path).map_err(|e| format!("读取本地配置失败: {e}"))?;
        let mut cfg: Config =
            serde_json::from_slice(&raw).map_err(|e| format!("解析本地配置失败: {e}"))?;
        for p in &mut cfg.projects {
            p.live = None;
        }
        let clean = serde_json::to_vec_pretty(&cfg).map_err(|e| format!("序列化配置失败: {e}"))?;
        Ok(SyncMaterial {
            primary_bytes: clean,
            attachments: Vec::new(),
        })
    }

    fn write_local(&self, material: &SyncMaterial) -> Result<(), String> {
        let mut pulled: Config = serde_json::from_slice(&material.primary_bytes)
            .map_err(|e| format!("解析远端配置失败: {e}"))?;
        // Preserve local github_token if remote left it empty
        if pulled.github_token.trim().is_empty() {
            if let Ok(local_raw) = fs::read(&self.config_path) {
                if let Ok(local_cfg) = serde_json::from_slice::<Config>(&local_raw) {
                    if !local_cfg.github_token.trim().is_empty() {
                        pulled.github_token = local_cfg.github_token;
                    }
                }
            }
        }
        let bytes =
            serde_json::to_vec_pretty(&pulled).map_err(|e| format!("序列化配置失败: {e}"))?;
        write_atomic(&self.config_path, &bytes)
    }

    fn merge_materials(
        &self,
        remote: &SyncMaterial,
        local: &SyncMaterial,
    ) -> Result<SyncMaterial, String> {
        let remote_cfg: Config = serde_json::from_slice(&remote.primary_bytes)
            .map_err(|e| format!("解析远端配置失败: {e}"))?;
        let local_cfg: Config = serde_json::from_slice(&local.primary_bytes)
            .map_err(|e| format!("解析本地配置失败: {e}"))?;
        let merged = merge_configs(&remote_cfg, &local_cfg);
        let bytes =
            serde_json::to_vec_pretty(&merged).map_err(|e| format!("序列化合并配置失败: {e}"))?;
        Ok(SyncMaterial {
            primary_bytes: bytes,
            attachments: Vec::new(),
        })
    }

    fn backup_local_for_conflict(&self, prefix: &str) -> Result<PathBuf, String> {
        let backup_name = format!("{prefix}-{}.json", Utc::now().format("%Y%m%d-%H%M%S"));
        let backup_path = self.config_path.with_file_name(backup_name);
        fs::copy(&self.config_path, &backup_path)
            .map_err(|e| format!("备份冲突配置失败: {e}"))?;
        Ok(backup_path)
    }
}

fn reload_store_after_sync(app: &AppHandle) {
    let store = app.state::<ConfigStore>();
    let _ = store.reload();
    let sources = app.state::<Sources>();
    sources.clear_cache();
}

fn engine(app: &AppHandle) -> SyncEngine<KeepDeskSyncAdapter> {
    SyncEngine::new(
        ChannelProfile::keepdesk(),
        KeepDeskSyncAdapter::from_app(app),
    )
}

#[tauri::command]
pub fn sync_setup_create(
    app: AppHandle,
    req: SyncSetupCreateRequest,
) -> Result<SyncSetupCreateResult, String> {
    engine(&app).setup_create(req)
}

#[tauri::command]
pub fn sync_share_code_generate(
    app: AppHandle,
    req: SyncShareCodeGenerateRequest,
) -> Result<SyncShareCodeResult, String> {
    engine(&app).share_code_generate(req)
}

#[tauri::command]
pub fn sync_share_code_parse(
    req: SyncShareCodeParseRequest,
) -> Result<SyncShareCodeParseResult, String> {
    SyncEngine::<KeepDeskSyncAdapter>::share_code_parse(ChannelProfile::keepdesk(), req)
}

#[tauri::command]
pub fn sync_setup_link(
    app: AppHandle,
    req: SyncSetupLinkRequest,
) -> Result<SyncSetupLinkResult, String> {
    engine(&app).setup_link(req)
}

#[tauri::command]
pub fn sync_test_connection(app: AppHandle) -> Result<SyncConnectionTestResult, String> {
    engine(&app).test_connection()
}

#[tauri::command]
pub fn sync_status(app: AppHandle) -> Result<SyncStatus, String> {
    engine(&app).status()
}

#[tauri::command]
pub async fn sync_poll_remote_update(app: AppHandle) -> Result<SyncRemotePollResult, String> {
    async_runtime::spawn_blocking(move || engine(&app).poll_remote_update())
        .await
        .map_err(|e| format!("同步轮询任务失败: {e}"))?
}

#[tauri::command]
pub async fn sync_reconcile(app: AppHandle) -> Result<SyncReconcileResult, String> {
    let app_clone = app.clone();
    let res = async_runtime::spawn_blocking(move || engine(&app_clone).reconcile())
        .await
        .map_err(|e| format!("同步任务失败: {e}"))??;
    if res.ok {
        reload_store_after_sync(&app);
    }
    Ok(res)
}

#[tauri::command]
pub fn sync_resolve_conflict(
    app: AppHandle,
    req: SyncResolveConflictRequest,
) -> Result<SyncResolveConflictResult, String> {
    let res = engine(&app).resolve_conflict(req)?;
    reload_store_after_sync(&app);
    Ok(res)
}

#[tauri::command]
pub fn sync_set_auto_policy(
    app: AppHandle,
    req: SyncSetAutoPolicyRequest,
) -> Result<SyncAutoPolicyResult, String> {
    engine(&app).set_auto_policy(req)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn merge_configs_combines_todos_services_and_stocks_without_loss() {
        let mut remote = Config::default();
        remote.name = "Alice".into();
        remote.projects.push(Project {
            name: "KeepSuite".into(),
            progress: 50,
            todos: vec![
                Todo { text: "Task A".into(), done: false },
                Todo { text: "Task B".into(), done: true },
            ],
            ..Default::default()
        });
        remote.services.push(Service {
            name: "GitHub".into(),
            url: "https://github.com".into(),
            ..Default::default()
        });

        let mut local = Config::default();
        local.github_token = "ghp_local_secret".into();
        local.projects.push(Project {
            name: "KeepSuite".into(),
            progress: 75,
            todos: vec![
                Todo { text: "Task A".into(), done: true },
                Todo { text: "Task C".into(), done: false },
            ],
            ..Default::default()
        });
        local.services.push(Service {
            name: "Linear".into(),
            url: "https://linear.app".into(),
            ..Default::default()
        });

        let merged = merge_configs(&remote, &local);
        assert_eq!(merged.name, "Alice");
        assert_eq!(merged.github_token, "ghp_local_secret");
        assert_eq!(merged.projects.len(), 1);
        assert_eq!(merged.projects[0].progress, 75);
        assert_eq!(merged.projects[0].todos.len(), 3);
        assert!(merged.projects[0].todos[0].done); // Task A merged done
        assert_eq!(merged.services.len(), 2);
    }
}
