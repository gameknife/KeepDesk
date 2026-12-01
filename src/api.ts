import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import type { CosSyncApi, OverlayWindowActions, UpdateApi, UpdateInfo, UpdateProgress } from "@keep-suite/ui";
import type { DeskConfig, DeskMeta, NewsItem, ProjectItem, ServiceItem, StockQuote } from "./types";

export function isTauriRuntime(): boolean {
  return typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;
}

export const deskApi = {
  getMeta: (): Promise<DeskMeta> => invoke("get_meta"),
  getProjects: (): Promise<ProjectItem[]> => invoke("get_projects"),
  getServices: (): Promise<ServiceItem[]> => invoke("get_services"),
  getStocks: (): Promise<StockQuote[]> => invoke("get_stocks"),
  getNews: (): Promise<NewsItem[]> => invoke("get_news"),
  getConfig: (): Promise<DeskConfig> => invoke("get_config"),
  saveConfig: (config: DeskConfig): Promise<{ status: string }> => invoke("save_config", { config }),
  reloadConfig: (): Promise<{ status: string }> => invoke("reload_config"),
  openExternal: (url: string): Promise<void> => invoke("open_external", { url }),
};

export const deskWindowActions: OverlayWindowActions = {
  startDragging: () => invoke("win_start_drag"),
  minimize: () => invoke("win_minimize"),
  toggleMaximize: () => invoke<boolean>("win_toggle_maximize"),
  close: () => invoke("win_close"),
};

export const deskCosSyncApi: CosSyncApi = {
  status: () => invoke("sync_status"),
  setupCreate: (req) => invoke("sync_setup_create", { req }),
  setupLink: (req) => invoke("sync_setup_link", { req }),
  generateShareCode: (syncPassword) =>
    invoke("sync_share_code_generate", { req: { sync_password: syncPassword } }),
  testConnection: () => invoke("sync_test_connection"),
  reconcile: () => invoke("sync_reconcile"),
  pollRemoteUpdate: () => invoke("sync_poll_remote_update"),
  resolveConflict: (action) => invoke("sync_resolve_conflict", { req: { action } }),
  setAutoPolicy: (req) => invoke("sync_set_auto_policy", { req }),
};

export const deskUpdateApi: UpdateApi = {
  check: () => invoke<UpdateInfo | null>("keep_update_check"),
  install: () => invoke<void>("keep_update_install"),
  openNotes: () => invoke<void>("keep_update_open_notes"),
  onProgress: (cb) => listen<UpdateProgress>("keep-update-progress", (e) => cb(e.payload)),
};
