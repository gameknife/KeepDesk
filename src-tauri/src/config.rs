use anyhow::{anyhow, Context, Result};
use serde::{Deserialize, Deserializer, Serialize};
use std::fs;
use std::path::{Path, PathBuf};
use std::sync::RwLock;

const EXAMPLE_CONFIG: &str = include_str!("../../config.example.json");

fn null_default<'de, D, T>(deserializer: D) -> std::result::Result<T, D::Error>
where
    T: Default + Deserialize<'de>,
    D: Deserializer<'de>,
{
    Ok(Option::deserialize(deserializer)?.unwrap_or_default())
}

#[derive(Debug, Clone, Default, Serialize, Deserialize)]
#[serde(default)]
pub struct Config {
    #[serde(deserialize_with = "null_default")]
    pub title: String,
    #[serde(deserialize_with = "null_default")]
    pub subtitle: String,
    #[serde(deserialize_with = "null_default")]
    pub name: String,
    #[serde(deserialize_with = "null_default")]
    pub github_token: String,
    #[serde(deserialize_with = "null_default")]
    pub projects: Vec<Project>,
    #[serde(deserialize_with = "null_default")]
    pub services: Vec<Service>,
    #[serde(deserialize_with = "null_default")]
    pub stocks: Stocks,
    #[serde(deserialize_with = "null_default")]
    pub news: News,
}

#[derive(Debug, Clone, Default, Serialize, Deserialize)]
#[serde(default)]
pub struct Project {
    #[serde(deserialize_with = "null_default")]
    pub name: String,
    #[serde(deserialize_with = "null_default")]
    pub description: String,
    #[serde(deserialize_with = "null_default")]
    pub repo: String,
    #[serde(deserialize_with = "null_default")]
    pub url: String,
    #[serde(deserialize_with = "null_default")]
    pub status: String,
    #[serde(deserialize_with = "null_default")]
    pub progress: i32,
    #[serde(deserialize_with = "null_default")]
    pub tags: Vec<String>,
    #[serde(deserialize_with = "null_default")]
    pub todos: Vec<Todo>,
    #[serde(deserialize_with = "null_default")]
    pub milestones: Vec<Milestone>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub live: Option<ProjectLive>,
}

#[derive(Debug, Clone, Default, Serialize, Deserialize)]
#[serde(default)]
pub struct Todo {
    #[serde(deserialize_with = "null_default")]
    pub text: String,
    #[serde(deserialize_with = "null_default")]
    pub done: bool,
}

#[derive(Debug, Clone, Default, Serialize, Deserialize)]
#[serde(default)]
pub struct Milestone {
    #[serde(deserialize_with = "null_default")]
    pub label: String,
    #[serde(deserialize_with = "null_default")]
    pub done: bool,
}

#[derive(Debug, Clone, Default, Serialize, Deserialize)]
#[serde(default)]
pub struct ProjectLive {
    pub last_commit: String,
    pub last_commit_time: String,
    pub open_issues: i64,
    pub stars: i64,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub error: Option<String>,
}

#[derive(Debug, Clone, Default, Serialize, Deserialize)]
#[serde(default)]
pub struct Service {
    #[serde(deserialize_with = "null_default")]
    pub name: String,
    #[serde(deserialize_with = "null_default")]
    pub url: String,
    #[serde(deserialize_with = "null_default")]
    pub description: String,
    #[serde(deserialize_with = "null_default")]
    pub category: String,
    #[serde(deserialize_with = "null_default")]
    pub icon: String,
}

#[derive(Debug, Clone, Default, Serialize, Deserialize)]
#[serde(default)]
pub struct Stocks {
    #[serde(deserialize_with = "null_default")]
    pub color_scheme: String,
    #[serde(deserialize_with = "null_default")]
    pub symbols: Vec<Stock>,
}

#[derive(Debug, Clone, Default, Serialize, Deserialize)]
#[serde(default)]
pub struct Stock {
    #[serde(deserialize_with = "null_default")]
    pub symbol: String,
    #[serde(deserialize_with = "null_default")]
    pub name: String,
}

#[derive(Debug, Clone, Default, Serialize, Deserialize)]
#[serde(default)]
pub struct News {
    #[serde(deserialize_with = "null_default")]
    pub feeds: Vec<Feed>,
    #[serde(deserialize_with = "null_default")]
    pub max_items: usize,
}

#[derive(Debug, Clone, Default, Serialize, Deserialize)]
#[serde(default)]
pub struct Feed {
    #[serde(deserialize_with = "null_default")]
    pub name: String,
    #[serde(deserialize_with = "null_default")]
    pub url: String,
}

pub struct ConfigStore {
    path: PathBuf,
    cfg: RwLock<Config>,
}

fn apply_defaults(c: &mut Config) {
    if c.news.max_items == 0 {
        c.news.max_items = 20;
    }
    if c.stocks.color_scheme != "cn" && c.stocks.color_scheme != "us" {
        c.stocks.color_scheme = "cn".to_string();
    }
}

fn backup_path(path: &Path) -> PathBuf {
    let mut os = path.as_os_str().to_os_string();
    os.push(".bak");
    PathBuf::from(os)
}

fn temp_path(path: &Path) -> PathBuf {
    let mut os = path.as_os_str().to_os_string();
    os.push(".tmp");
    PathBuf::from(os)
}

fn read_config_file(path: &Path) -> Result<Config> {
    let bytes = fs::read(path).with_context(|| format!("read {}", path.display()))?;
    if bytes.iter().all(|b| b.is_ascii_whitespace()) {
        return Err(anyhow!("{} is empty", path.display()));
    }
    if bytes.contains(&0) {
        return Err(anyhow!("{} contains NUL bytes (corrupted)", path.display()));
    }
    let cfg: Config =
        serde_json::from_slice(&bytes).with_context(|| format!("parse {}", path.display()))?;
    Ok(cfg)
}

fn write_file_atomic(path: &Path, bytes: &[u8]) -> Result<()> {
    if let Some(parent) = path.parent() {
        fs::create_dir_all(parent)?;
    }
    let tmp = temp_path(path);
    fs::write(&tmp, bytes)?;
    if let Err(err) = fs::rename(&tmp, path) {
        // Fallback if destination exists and rename was rejected on some filesystems
        let _ = fs::remove_file(path);
        fs::rename(&tmp, path).map_err(|_| err)?;
    }
    Ok(())
}

impl ConfigStore {
    pub fn open(path: PathBuf) -> Result<Self> {
        let store = Self {
            path,
            cfg: RwLock::new(Config::default()),
        };
        store.ensure_config();
        store.reload()?;
        Ok(store)
    }

    fn ensure_config(&self) {
        if self.path.exists() || backup_path(&self.path).exists() {
            return;
        }
        if EXAMPLE_CONFIG.is_empty() {
            return;
        }
        let _ = write_file_atomic(&self.path, EXAMPLE_CONFIG.as_bytes());
    }

    pub fn reload(&self) -> Result<()> {
        let bak = backup_path(&self.path);
        let mut c = match read_config_file(&self.path) {
            Ok(c) => c,
            Err(primary_err) => {
                let recovered = read_config_file(&bak).map_err(|bak_err| {
                    anyhow!("{primary_err} (backup also unusable: {bak_err})")
                })?;
                if let Ok(bytes) = serde_json::to_vec_pretty(&recovered) {
                    let _ = write_file_atomic(&self.path, &bytes);
                }
                recovered
            }
        };
        apply_defaults(&mut c);

        // Ensure a good backup always exists (e.g., first run).
        if read_config_file(&bak).is_err() {
            if let Ok(bytes) = serde_json::to_vec_pretty(&c) {
                let _ = write_file_atomic(&bak, &bytes);
            }
        }

        let mut guard = self.cfg.write().expect("config lock poisoned");
        *guard = c;
        Ok(())
    }

    pub fn path(&self) -> &Path {
        &self.path
    }

    pub fn get(&self) -> Config {
        self.cfg.read().expect("config lock poisoned").clone()
    }

    pub fn save(&self, mut c: Config) -> Result<()> {
        apply_defaults(&mut c);
        for p in &mut c.projects {
            p.live = None; // request-time only; never persist
        }
        let bytes = serde_json::to_vec_pretty(&c)?;
        write_file_atomic(&self.path, &bytes)?;
        let _ = write_file_atomic(&backup_path(&self.path), &bytes);
        let mut guard = self.cfg.write().expect("config lock poisoned");
        *guard = c;
        Ok(())
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::time::{SystemTime, UNIX_EPOCH};

    fn temp_dir(label: &str) -> PathBuf {
        let stamp = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .unwrap()
            .as_nanos();
        let dir = std::env::temp_dir().join(format!("pd_test_{label}_{stamp}"));
        fs::create_dir_all(&dir).unwrap();
        dir
    }

    #[test]
    fn seeds_from_embedded_example_and_creates_backup() {
        let dir = temp_dir("seed");
        let cfg_path = dir.join("config.json");
        let store = ConfigStore::open(cfg_path.clone()).unwrap();
        assert!(cfg_path.exists());
        assert!(backup_path(&cfg_path).exists());
        assert!(!store.get().projects.is_empty());
        let _ = fs::remove_dir_all(&dir);
    }

    #[test]
    fn recovers_from_corrupted_config_using_backup() {
        let dir = temp_dir("recover");
        let cfg_path = dir.join("config.json");
        let store = ConfigStore::open(cfg_path.clone()).unwrap();
        let mut c = store.get();
        c.name = "Tester".into();
        store.save(c).unwrap();

        // Corrupt primary with NUL bytes
        fs::write(&cfg_path, b"\0\0\0").unwrap();
        store.reload().unwrap();
        assert_eq!(store.get().name, "Tester");
        let _ = fs::remove_dir_all(&dir);
    }

    #[test]
    fn handles_null_arrays_from_go_config() {
        let dir = temp_dir("nulls");
        let cfg_path = dir.join("config.json");
        fs::write(
            &cfg_path,
            r#"{"title":"T","projects":[{"name":"P","tags":null,"todos":null,"milestones":null}],"services":null,"stocks":{"symbols":null},"news":{"feeds":null,"max_items":0}}"#,
        )
        .unwrap();
        let store = ConfigStore::open(cfg_path).unwrap();
        let c = store.get();
        assert_eq!(c.title, "T");
        assert_eq!(c.projects.len(), 1);
        assert_eq!(c.news.max_items, 20);
        let _ = fs::remove_dir_all(&dir);
    }
}
