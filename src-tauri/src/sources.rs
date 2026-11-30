use crate::config::{Feed, News, Project, ProjectLive, Stocks};
use chrono::{DateTime, FixedOffset, NaiveDateTime, TimeZone, Utc};
use quick_xml::events::Event;
use quick_xml::Reader;
use reqwest::Client;
use serde::{Deserialize, Serialize};
use std::collections::HashMap;
use std::sync::{Arc, Mutex};
use std::time::{Duration, Instant};
use tokio::task::JoinSet;

const BROWSER_UA: &str = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";

#[derive(Debug, Clone, Default, Serialize, Deserialize)]
pub struct StockQuote {
    pub symbol: String,
    pub name: String,
    pub currency: String,
    pub price: f64,
    pub change: f64,
    pub change_percent: f64,
    pub live: bool,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub error: Option<String>,
    #[serde(skip)]
    auto_name: String,
}

#[derive(Debug, Clone, Default, Serialize, Deserialize)]
pub struct NewsItem {
    pub title: String,
    pub link: String,
    pub source: String,
    pub date: String,
    #[serde(skip)]
    ts: i64,
}

#[derive(Clone)]
enum CacheVal {
    GitHub(ProjectLive),
    Stock(StockQuote),
    News(Vec<NewsItem>),
}

struct CacheEntry {
    val: CacheVal,
    expiry: Instant,
}

pub struct Sources {
    http: Client,
    yahoo: Client,
    cache: Arc<Mutex<HashMap<String, CacheEntry>>>,
}

impl Sources {
    pub fn new() -> anyhow::Result<Self> {
        let http = Client::builder()
            .timeout(Duration::from_secs(8))
            .build()?;
        let yahoo = Client::builder()
            .timeout(Duration::from_secs(8))
            .cookie_store(true)
            .build()?;
        Ok(Self {
            http,
            yahoo,
            cache: Arc::new(Mutex::new(HashMap::new())),
        })
    }

    pub fn clear_cache(&self) {
        self.cache.lock().expect("cache lock poisoned").clear();
    }

    fn get_cached(&self, key: &str) -> Option<CacheVal> {
        let guard = self.cache.lock().expect("cache lock poisoned");
        guard.get(key).and_then(|e| {
            if Instant::now() < e.expiry {
                Some(e.val.clone())
            } else {
                None
            }
        })
    }

    fn put_cached(&self, key: String, ttl: Duration, val: CacheVal) {
        let mut guard = self.cache.lock().expect("cache lock poisoned");
        guard.insert(
            key,
            CacheEntry {
                val,
                expiry: Instant::now() + ttl,
            },
        );
    }

    // ----- GitHub: enrich projects with live commit / issue activity -----

    pub async fn enrich_projects_live(&self, mut projects: Vec<Project>, token: String) -> Vec<Project> {
        let mut set = JoinSet::new();
        for (idx, p) in projects.iter().enumerate() {
            if p.repo.trim().is_empty() {
                continue;
            }
            let repo = p.repo.clone();
            let tok = token.clone();
            let http = self.http.clone();
            let cache = self.cache.clone();
            set.spawn(async move {
                let live = fetch_github_live(&http, &cache, &repo, &tok).await;
                (idx, live)
            });
        }
        while let Some(res) = set.join_next().await {
            if let Ok((idx, live)) = res {
                projects[idx].live = Some(live);
            }
        }
        projects
    }

    // ----- Stocks: live quotes via Yahoo Finance v8 chart -----

    pub async fn fetch_stocks(&self, stocks: Stocks) -> Vec<StockQuote> {
        let mut out: Vec<StockQuote> = stocks
            .symbols
            .iter()
            .map(|st| StockQuote {
                symbol: st.symbol.clone(),
                name: st.name.clone(),
                ..Default::default()
            })
            .collect();

        let mut set = JoinSet::new();
        for (idx, st) in stocks.symbols.into_iter().enumerate() {
            if st.symbol.trim().is_empty() {
                continue;
            }
            let yahoo = self.yahoo.clone();
            let cache = self.cache.clone();
            set.spawn(async move {
                let q = fetch_quote(&yahoo, &cache, &st.symbol).await;
                (idx, q)
            });
        }

        while let Some(res) = set.join_next().await {
            if let Ok((idx, mut q)) = res {
                let custom_name = out[idx].name.clone();
                q.name = if !custom_name.is_empty() {
                    custom_name
                } else {
                    q.auto_name.clone()
                };
                out[idx] = q;
            }
        }
        out
    }

    // ----- News: merge + sort RSS / Atom feeds -----

    pub async fn fetch_news(&self, news: News) -> Vec<NewsItem> {
        if let Some(CacheVal::News(items)) = self.get_cached("news") {
            return items;
        }

        let mut set = JoinSet::new();
        for feed in news.feeds {
            if feed.url.trim().is_empty() {
                continue;
            }
            let http = self.http.clone();
            set.spawn(async move { fetch_and_parse_feed(&http, &feed).await });
        }

        let mut items = Vec::new();
        while let Some(res) = set.join_next().await {
            if let Ok(mut batch) = res {
                items.append(&mut batch);
            }
        }

        items.sort_by(|a, b| b.ts.cmp(&a.ts));
        if news.max_items > 0 && items.len() > news.max_items {
            items.truncate(news.max_items);
        }

        self.put_cached(
            "news".to_string(),
            Duration::from_secs(5 * 60),
            CacheVal::News(items.clone()),
        );
        items
    }
}

async fn fetch_github_live(
    http: &Client,
    cache: &Arc<Mutex<HashMap<String, CacheEntry>>>,
    repo: &str,
    token: &str,
) -> ProjectLive {
    let key = format!("gh:{repo}");
    {
        let guard = cache.lock().expect("cache lock poisoned");
        if let Some(entry) = guard.get(&key) {
            if Instant::now() < entry.expiry {
                if let CacheVal::GitHub(ref live) = entry.val {
                    return live.clone();
                }
            }
        }
    }

    let mut live = ProjectLive::default();

    #[derive(Deserialize)]
    struct RepoMeta {
        #[serde(default)]
        open_issues_count: i64,
        #[serde(default)]
        stargazers_count: i64,
    }

    let meta_url = format!("https://api.github.com/repos/{repo}");
    match gh_get::<RepoMeta>(http, &meta_url, token).await {
        Ok(meta) => {
            live.open_issues = meta.open_issues_count;
            live.stars = meta.stargazers_count;
        }
        Err(err) => {
            live.error = Some(err);
            let mut guard = cache.lock().expect("cache lock poisoned");
            guard.insert(
                key,
                CacheEntry {
                    val: CacheVal::GitHub(live.clone()),
                    expiry: Instant::now() + Duration::from_secs(5 * 60),
                },
            );
            return live;
        }
    }

    #[derive(Deserialize)]
    struct CommitWrap {
        commit: CommitBody,
    }
    #[derive(Deserialize)]
    struct CommitBody {
        #[serde(default)]
        message: String,
        #[serde(default)]
        author: CommitAuthor,
    }
    #[derive(Default, Deserialize)]
    struct CommitAuthor {
        #[serde(default)]
        date: String,
    }

    let commits_url = format!("https://api.github.com/repos/{repo}/commits?per_page=1");
    if let Ok(commits) = gh_get::<Vec<CommitWrap>>(http, &commits_url, token).await {
        if let Some(first) = commits.first() {
            let msg = first
                .commit
                .message
                .split('\n')
                .next()
                .unwrap_or("")
                .to_string();
            live.last_commit = msg;
            live.last_commit_time = first.commit.author.date.clone();
        }
    }

    let mut guard = cache.lock().expect("cache lock poisoned");
    guard.insert(
        key,
        CacheEntry {
            val: CacheVal::GitHub(live.clone()),
            expiry: Instant::now() + Duration::from_secs(5 * 60),
        },
    );
    live
}

async fn gh_get<T: for<'de> Deserialize<'de>>(
    http: &Client,
    url: &str,
    token: &str,
) -> std::result::Result<T, String> {
    let mut req = http
        .get(url)
        .header("Accept", "application/vnd.github+json")
        .header("User-Agent", "personal-dashboard");
    if !token.is_empty() {
        req = req.header("Authorization", format!("Bearer {token}"));
    }
    let resp = req.send().await.map_err(|e| e.to_string())?;
    let status = resp.status();
    if !status.is_success() {
        return Err(format!("github {url} -> {}", status.as_u16()));
    }
    resp.json::<T>().await.map_err(|e| e.to_string())
}

async fn fetch_quote(
    yahoo: &Client,
    cache: &Arc<Mutex<HashMap<String, CacheEntry>>>,
    symbol: &str,
) -> StockQuote {
    let key = format!("yf:{symbol}");
    {
        let guard = cache.lock().expect("cache lock poisoned");
        if let Some(entry) = guard.get(&key) {
            if Instant::now() < entry.expiry {
                if let CacheVal::Stock(ref q) = entry.val {
                    return q.clone();
                }
            }
        }
    }

    let hosts = ["query1.finance.yahoo.com", "query2.finance.yahoo.com"];
    let mut last = StockQuote {
        symbol: symbol.to_string(),
        ..Default::default()
    };

    'outer: for attempt in 0..2 {
        for host in hosts {
            match yahoo_chart(yahoo, host, symbol).await {
                Ok(q) => {
                    last = q;
                    break 'outer;
                }
                Err(err) => {
                    last.error = Some(err);
                }
            }
        }
        if attempt == 0 {
            tokio::time::sleep(Duration::from_millis(250)).await;
        }
    }

    let mut guard = cache.lock().expect("cache lock poisoned");
    guard.insert(
        key,
        CacheEntry {
            val: CacheVal::Stock(last.clone()),
            expiry: Instant::now() + Duration::from_secs(60),
        },
    );
    last
}

fn path_escape_segment(s: &str) -> String {
    url::form_urlencoded::byte_serialize(s.as_bytes())
        .collect::<String>()
        .replace('+', "%20")
}

async fn yahoo_chart(yahoo: &Client, host: &str, symbol: &str) -> std::result::Result<StockQuote, String> {
    let escaped = path_escape_segment(symbol);
    let url = format!("https://{host}/v8/finance/chart/{escaped}?range=1d&interval=1d");
    let resp = yahoo
        .get(&url)
        .header("User-Agent", BROWSER_UA)
        .header("Accept", "application/json,text/plain,*/*")
        .header("Referer", "https://finance.yahoo.com/")
        .send()
        .await
        .map_err(|e| e.to_string())?;

    let status = resp.status();
    if !status.is_success() {
        return Err(format!("{host} {symbol} -> HTTP {}", status.as_u16()));
    }

    #[derive(Deserialize)]
    struct ChartResp {
        chart: ChartBody,
    }
    #[derive(Deserialize)]
    struct ChartBody {
        #[serde(default)]
        result: Option<Vec<ChartResult>>,
    }
    #[derive(Deserialize)]
    struct ChartResult {
        meta: ChartMeta,
    }
    #[derive(Deserialize)]
    struct ChartMeta {
        #[serde(default)]
        currency: String,
        #[serde(default, rename = "shortName")]
        short_name: String,
        #[serde(default, rename = "longName")]
        long_name: String,
        #[serde(default, rename = "regularMarketPrice")]
        regular_market_price: f64,
        #[serde(default, rename = "chartPreviousClose")]
        chart_previous_close: f64,
        #[serde(default, rename = "previousClose")]
        previous_close: f64,
    }

    let data: ChartResp = resp.json().await.map_err(|e| format!("parse: {e}"))?;
    let results = data.chart.result.unwrap_or_default();
    let Some(first) = results.into_iter().next() else {
        return Err(format!("no data for {symbol}"));
    };
    let m = first.meta;
    let prev = if m.previous_close != 0.0 {
        m.previous_close
    } else {
        m.chart_previous_close
    };

    let mut q = StockQuote {
        symbol: symbol.to_string(),
        currency: m.currency,
        price: m.regular_market_price,
        auto_name: if !m.long_name.is_empty() {
            m.long_name
        } else {
            m.short_name
        },
        ..Default::default()
    };

    if prev != 0.0 {
        q.change = q.price - prev;
        q.change_percent = q.change / prev * 100.0;
    }
    q.live = q.price != 0.0;
    if !q.live {
        return Err(format!("empty price for {symbol}"));
    }
    Ok(q)
}

async fn fetch_and_parse_feed(http: &Client, feed: &Feed) -> Vec<NewsItem> {
    let resp = match http
        .get(&feed.url)
        .header("User-Agent", "personal-dashboard")
        .send()
        .await
    {
        Ok(r) if r.status().is_success() => r,
        _ => return Vec::new(),
    };

    let body = match resp.text().await {
        Ok(t) => t,
        Err(_) => return Vec::new(),
    };
    parse_feed_xml(&body, &feed.name)
}

fn local_name(bytes: &[u8]) -> String {
    let s = String::from_utf8_lossy(bytes);
    match s.rsplit_once(':') {
        Some((_, name)) => name.to_ascii_lowercase(),
        None => s.to_ascii_lowercase(),
    }
}

fn clean_text(s: &str) -> String {
    s.replace(['\r', '\n'], " ").trim().to_string()
}

#[derive(Default)]
struct FeedEntry {
    title: String,
    link: String,
    pub_date: String,
    fallback_date: String,
}

pub fn parse_feed_xml(xml: &str, source_name: &str) -> Vec<NewsItem> {
    let mut reader = Reader::from_str(xml);
    reader.config_mut().trim_text(false);

    let mut buf = Vec::new();
    let mut items = Vec::new();

    let mut in_item = false;
    let mut is_atom_entry = false;
    let mut current_tag = String::new();
    let mut cur = FeedEntry::default();

    loop {
        match reader.read_event_into(&mut buf) {
            Ok(Event::Start(e)) => {
                let tag = local_name(e.name().as_ref());
                if !in_item && (tag == "item" || tag == "entry") {
                    in_item = true;
                    is_atom_entry = tag == "entry";
                    cur = FeedEntry::default();
                    current_tag.clear();
                } else if in_item {
                    if is_atom_entry && tag == "link" && cur.link.is_empty() {
                        if let Some(href) = extract_href(&e) {
                            cur.link = href;
                        }
                    }
                    current_tag = tag;
                }
            }
            Ok(Event::Empty(e)) => {
                if in_item && is_atom_entry {
                    let tag = local_name(e.name().as_ref());
                    if tag == "link" && cur.link.is_empty() {
                        if let Some(href) = extract_href(&e) {
                            cur.link = href;
                        }
                    }
                }
            }
            Ok(Event::Text(e)) => {
                if in_item && !current_tag.is_empty() {
                    if let Ok(text) = e.unescape() {
                        append_field(&mut cur, &current_tag, &text, is_atom_entry);
                    }
                }
            }
            Ok(Event::CData(e)) => {
                if in_item && !current_tag.is_empty() {
                    let text = String::from_utf8_lossy(e.as_ref());
                    append_field(&mut cur, &current_tag, &text, is_atom_entry);
                }
            }
            Ok(Event::End(e)) => {
                let tag = local_name(e.name().as_ref());
                if in_item && ((is_atom_entry && tag == "entry") || (!is_atom_entry && tag == "item")) {
                    let (ts, formatted) = parse_feed_time(&cur.pub_date, &cur.fallback_date);
                    items.push(NewsItem {
                        title: clean_text(&cur.title),
                        link: cur.link.trim().to_string(),
                        source: source_name.to_string(),
                        date: formatted,
                        ts,
                    });
                    in_item = false;
                    current_tag.clear();
                } else if in_item && tag == current_tag {
                    current_tag.clear();
                }
            }
            Ok(Event::Eof) | Err(_) => break,
            _ => {}
        }
        buf.clear();
    }

    items
}

fn extract_href(e: &quick_xml::events::BytesStart<'_>) -> Option<String> {
    let mut href = None;
    let mut is_alternate = true;
    for attr in e.attributes().flatten() {
        let key = local_name(attr.key.as_ref());
        let val = attr.unescape_value().ok()?.to_string();
        if key == "href" {
            href = Some(val);
        } else if key == "rel" && val != "alternate" && !val.is_empty() {
            is_alternate = false;
        }
    }
    if is_alternate {
        href
    } else {
        None
    }
}

fn append_field(cur: &mut FeedEntry, tag: &str, text: &str, is_atom: bool) {
    match tag {
        "title" => cur.title.push_str(text),
        "link" if !is_atom => cur.link.push_str(text),
        "pubdate" | "published" => cur.pub_date.push_str(text),
        "date" | "updated" => cur.fallback_date.push_str(text),
        _ => {}
    }
}

fn parse_feed_time(primary: &str, fallback: &str) -> (i64, String) {
    for raw in [primary, fallback] {
        let s = raw.trim();
        if s.is_empty() {
            continue;
        }
        if let Ok(dt) = DateTime::parse_from_rfc2822(s) {
            return (dt.timestamp(), dt.format("%Y-%m-%d %H:%M").to_string());
        }
        if let Ok(dt) = DateTime::parse_from_rfc3339(s) {
            return (dt.timestamp(), dt.format("%Y-%m-%d %H:%M").to_string());
        }
        for fmt in [
            "%a, %d %b %Y %H:%M:%S %z",
            "%a, %e %b %Y %H:%M:%S %z",
            "%Y-%m-%dT%H:%M:%S%:z",
            "%Y-%m-%d %H:%M:%S %z",
        ] {
            if let Ok(dt) = DateTime::<FixedOffset>::parse_from_str(s, fmt) {
                return (dt.timestamp(), dt.format("%Y-%m-%d %H:%M").to_string());
            }
        }
        for fmt in [
            "%Y-%m-%d %H:%M:%S",
            "%a, %d %b %Y %H:%M:%S GMT",
            "%a, %e %b %Y %H:%M:%S GMT",
        ] {
            if let Ok(ndt) = NaiveDateTime::parse_from_str(s, fmt) {
                let dt = Utc.from_utc_datetime(&ndt);
                return (dt.timestamp(), dt.format("%Y-%m-%d %H:%M").to_string());
            }
        }
        // Fallback for feeds with incorrect weekday prefix (e.g. "Mon, 29 Nov 2026 ...")
        if let Some((_, rest)) = s.split_once(',') {
            let rest = rest.trim();
            for fmt in ["%d %b %Y %H:%M:%S %z", "%e %b %Y %H:%M:%S %z"] {
                if let Ok(dt) = DateTime::<FixedOffset>::parse_from_str(rest, fmt) {
                    return (dt.timestamp(), dt.format("%Y-%m-%d %H:%M").to_string());
                }
            }
        }
    }
    (0, String::new())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn parses_rss_and_atom_feeds() {
        let rss = r#"<?xml version="1.0"?>
        <rss version="2.0"><channel>
          <item>
            <title><![CDATA[Hello & World]]></title>
            <link>https://example.com/1</link>
            <pubDate>Mon, 29 Nov 2026 10:30:00 +0800</pubDate>
          </item>
        </channel></rss>"#;
        let items = parse_feed_xml(rss, "TestRSS");
        assert_eq!(items.len(), 1);
        assert_eq!(items[0].title, "Hello & World");
        assert_eq!(items[0].link, "https://example.com/1");
        assert_eq!(items[0].date, "2026-11-29 10:30");

        let atom = r#"<?xml version="1.0"?>
        <feed xmlns="http://www.w3.org/2005/Atom">
          <entry>
            <title>Atom Post</title>
            <link rel="alternate" href="https://example.com/atom"/>
            <published>2026-11-30T08:15:00Z</published>
          </entry>
        </feed>"#;
        let aitems = parse_feed_xml(atom, "TestAtom");
        assert_eq!(aitems.len(), 1);
        assert_eq!(aitems[0].title, "Atom Post");
        assert_eq!(aitems[0].link, "https://example.com/atom");
        assert_eq!(aitems[0].date, "2026-11-30 08:15");
    }

    #[test]
    fn escapes_stock_symbols() {
        assert_eq!(path_escape_segment("^GSPC"), "%5EGSPC");
        assert_eq!(path_escape_segment("000001.SS"), "000001.SS");
    }
}
