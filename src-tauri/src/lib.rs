mod config;
mod sources;

use config::{Config, ConfigStore, Project, Service};
use serde_json::{json, Value};
use sources::{NewsItem, Sources, StockQuote};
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
    let parsed = url::Url::parse(&url).map_err(|e| format!("invalid url: {e}"))?;
    match parsed.scheme() {
        "http" | "https" | "mailto" => {
            #[cfg(not(any(target_os = "android", target_os = "ios")))]
            {
                open::that(parsed.as_str()).map_err(|e| format!("failed to open link: {e}"))?;
            }
            Ok(())
        }
        other => Err(format!("unsupported url scheme: {other}")),
    }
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

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .setup(|app| {
            #[cfg(desktop)]
            let root = std::env::current_exe()?
                .parent()
                .ok_or_else(|| anyhow::anyhow!("executable has no parent directory"))?
                .to_owned();
            #[cfg(mobile)]
            let root = app.path().app_data_dir()?;

            let store = ConfigStore::open(root.join("config.json"))?;
            let title = {
                let t = store.get().title;
                if t.trim().is_empty() {
                    "Personal Dashboard".to_string()
                } else {
                    t
                }
            };
            app.manage(store);
            app.manage(Sources::new()?);

            let window =
                tauri::WebviewWindowBuilder::from_config(app, &app.config().app.windows[0])?
                    .title(title);
            #[cfg(windows)]
            let window = window.data_directory(root.join(".private/webview"));
            window.build()?;
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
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
            win_close
        ])
        .run(tauri::generate_context!())
        .expect("PersonalDashboard startup failed");
}
