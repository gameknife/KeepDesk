mod config;
mod sources;
mod sync;

use config::{Config, ConfigStore, Project, Service};
use keep_tauri_core::opener::open_external_url;
use keep_tauri_core::portable::resolve_executable_anchor_dir;
use keep_tauri_core::window::{build_suite_main_window, SuiteWindowOptions};
use serde_json::{json, Value};
use sources::{NewsItem, Sources, StockQuote};
use sync::KeepDeskSyncState;
use tauri::{Manager, State};

#[tauri::command]
fn get_meta(store: State<'_, ConfigStore>) -> Value {
    let c = store.get();
    json!({
        "title": c.title,
        "subtitle": c.subtitle,
        "name": c.name,
        "stock_color_scheme": c.stocks.color_scheme,
    })
}

#[tauri::command]
async fn get_projects(
    store: State<'_, ConfigStore>,
    sources: State<'_, Sources>,
) -> Result<Vec<Project>, String> {
    let c = store.get();
    Ok(sources
        .enrich_projects_live(c.projects, c.github_token)
        .await)
}

#[tauri::command]
fn get_services(store: State<'_, ConfigStore>) -> Vec<Service> {
    store.get().services
}

#[tauri::command]
async fn get_stocks(
    store: State<'_, ConfigStore>,
    sources: State<'_, Sources>,
) -> Result<Vec<StockQuote>, String> {
    let c = store.get();
    Ok(sources.fetch_stocks(c.stocks).await)
}

#[tauri::command]
async fn get_news(
    store: State<'_, ConfigStore>,
    sources: State<'_, Sources>,
) -> Result<Vec<NewsItem>, String> {
    let c = store.get();
    Ok(sources.fetch_news(c.news).await)
}

#[tauri::command]
fn reload_config(
    store: State<'_, ConfigStore>,
    sources: State<'_, Sources>,
) -> Result<Value, String> {
    store.reload().map_err(|e| e.to_string())?;
    sources.clear_cache();
    Ok(json!({ "status": "reloaded" }))
}

#[tauri::command]
fn get_config(store: State<'_, ConfigStore>) -> Config {
    store.get()
}

#[tauri::command]
fn save_config(
    store: State<'_, ConfigStore>,
    sources: State<'_, Sources>,
    config: Config,
) -> Result<Value, String> {
    store.save(config).map_err(|e| e.to_string())?;
    sources.clear_cache();
    Ok(json!({ "status": "saved" }))
}

#[tauri::command]
fn open_external(url: String) -> Result<(), String> {
    open_external_url(&url)
}

#[tauri::command]
fn win_start_drag(window: tauri::WebviewWindow) -> Result<(), String> {
    window.start_dragging().map_err(|e| e.to_string())
}

#[tauri::command]
fn win_minimize(window: tauri::WebviewWindow) -> Result<(), String> {
    window.minimize().map_err(|e| e.to_string())
}

#[tauri::command]
fn win_toggle_maximize(window: tauri::WebviewWindow) -> Result<bool, String> {
    let maximized = window.is_maximized().map_err(|e| e.to_string())?;
    if maximized {
        window.unmaximize().map_err(|e| e.to_string())?;
        Ok(false)
    } else {
        window.maximize().map_err(|e| e.to_string())?;
        Ok(true)
    }
}

#[tauri::command]
fn win_close(window: tauri::WebviewWindow) -> Result<(), String> {
    window.close().map_err(|e| e.to_string())
}

pub fn run() {
    tauri::Builder::default()
        .setup(|app| {
            keep_tauri_core::updater::init(app, "gameknife/KeepDesk");
            let root = resolve_executable_anchor_dir()
                .ok_or_else(|| anyhow::anyhow!("executable has no parent directory"))?;

            let config_path = root.join("config.json");
            let store = ConfigStore::open(config_path.clone())?;
            let title = {
                let t = store.get().title;
                if t.trim().is_empty() {
                    "知序 KeepDesk".to_string()
                } else {
                    t
                }
            };

            app.manage(KeepDeskSyncState {
                sync_dir: root.join(".private").join("keepdesk-sync"),
                config_path: store.path().to_path_buf(),
            });
            app.manage(store);
            app.manage(Sources::new()?);

            build_suite_main_window(
                app,
                SuiteWindowOptions {
                    title: Some(title),
                    webview_root: Some(root),
                    extra_init_script: None,
                },
            )?;
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            keep_tauri_core::updater::keep_update_check,
            keep_tauri_core::updater::keep_update_install,
            keep_tauri_core::updater::keep_update_open_notes,
            get_meta,
            get_projects,
            get_services,
            get_stocks,
            get_news,
            reload_config,
            get_config,
            save_config,
            open_external,
            win_start_drag,
            win_minimize,
            win_toggle_maximize,
            win_close,
            sync::sync_setup_create,
            sync::sync_share_code_generate,
            sync::sync_share_code_parse,
            sync::sync_setup_link,
            sync::sync_test_connection,
            sync::sync_status,
            sync::sync_poll_remote_update,
            sync::sync_reconcile,
            sync::sync_resolve_conflict,
            sync::sync_set_auto_policy
        ])
        .run(tauri::generate_context!())
        .expect("KeepDesk startup failed");
}
