package main

import (
	"encoding/json"
	"encoding/xml"
	"fmt"
	"net/http"
	"net/http/cookiejar"
	"net/url"
	"sort"
	"strings"
	"sync"
	"time"
)

// httpClient is shared; live sources should be fast and never block the page.
var httpClient = &http.Client{Timeout: 8 * time.Second}

// ----- tiny TTL cache so reloads don't hammer upstream APIs -----

type cacheEntry struct {
	val    interface{}
	expiry time.Time
}

var (
	cacheMu sync.Mutex
	cache   = map[string]cacheEntry{}
)

func cached(key string, ttl time.Duration, fn func() interface{}) interface{} {
	cacheMu.Lock()
	if e, ok := cache[key]; ok && time.Now().Before(e.expiry) {
		cacheMu.Unlock()
		return e.val
	}
	cacheMu.Unlock()

	val := fn()

	cacheMu.Lock()
	cache[key] = cacheEntry{val: val, expiry: time.Now().Add(ttl)}
	cacheMu.Unlock()
	return val
}

// ----- GitHub: enrich projects with live commit / issue activity -----

func enrichProjectsLive(projects []Project, token string) []Project {
	var wg sync.WaitGroup
	for i := range projects {
		if projects[i].Repo == "" {
			continue
		}
		wg.Add(1)
		go func(p *Project) {
			defer wg.Done()
			p.Live = fetchGitHubLive(p.Repo, token)
		}(&projects[i])
	}
	wg.Wait()
	return projects
}

func fetchGitHubLive(repo, token string) *ProjectLive {
	key := "gh:" + repo
	return cached(key, 5*time.Minute, func() interface{} {
		live := &ProjectLive{}

		// repo metadata
		var meta struct {
			OpenIssues int `json:"open_issues_count"`
			Stars      int `json:"stargazers_count"`
		}
		if err := ghGet("https://api.github.com/repos/"+repo, token, &meta); err != nil {
			live.Error = err.Error()
			return live
		}
		live.OpenIssues = meta.OpenIssues
		live.Stars = meta.Stars

		// latest commit on default branch
		var commits []struct {
			Commit struct {
				Message string `json:"message"`
				Author  struct {
					Date string `json:"date"`
				} `json:"author"`
			} `json:"commit"`
		}
		if err := ghGet("https://api.github.com/repos/"+repo+"/commits?per_page=1", token, &commits); err == nil && len(commits) > 0 {
			msg := commits[0].Commit.Message
			if i := strings.IndexByte(msg, '\n'); i >= 0 {
				msg = msg[:i]
			}
			live.LastCommit = msg
			live.LastCommitTime = commits[0].Commit.Author.Date
		}
		return live
	}).(*ProjectLive)
}

func ghGet(url, token string, out interface{}) error {
	req, _ := http.NewRequest("GET", url, nil)
	req.Header.Set("Accept", "application/vnd.github+json")
	req.Header.Set("User-Agent", "personal-dashboard")
	if token != "" {
		req.Header.Set("Authorization", "Bearer "+token)
	}
	resp, err := httpClient.Do(req)
	if err != nil {
		return err
	}
	defer resp.Body.Close()
	if resp.StatusCode != 200 {
		return fmt.Errorf("github %s -> %d", url, resp.StatusCode)
	}
	return json.NewDecoder(resp.Body).Decode(out)
}

// ----- Stocks: live quotes via Yahoo Finance v8 chart (least-restricted, no key) -----

const browserUA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"

// Cookie jar so any Set-Cookie from Yahoo is reused on subsequent requests.
var yahooClient = func() *http.Client {
	jar, _ := cookiejar.New(nil)
	return &http.Client{Timeout: 8 * time.Second, Jar: jar}
}()

type StockQuote struct {
	Symbol        string    `json:"symbol"`
	Name          string    `json:"name"`
	Currency      string    `json:"currency"`
	Price         float64   `json:"price"`
	Change        float64   `json:"change"`
	ChangePercent float64   `json:"change_percent"`
	Sparkline     []float64 `json:"sparkline,omitempty"`
	Live          bool      `json:"live"`
	Error         string    `json:"error,omitempty"`
	autoName      string
}

func fetchStocks(s Stocks) []StockQuote {
	out := make([]StockQuote, len(s.Symbols))
	var wg sync.WaitGroup
	for i, st := range s.Symbols {
		out[i] = StockQuote{Symbol: st.Symbol, Name: st.Name}
		if st.Symbol == "" {
			continue
		}
		wg.Add(1)
		go func(i int, sym string) {
			defer wg.Done()
			q := fetchQuote(sym)
			q.Name = out[i].Name
			if q.Name == "" {
				q.Name = q.autoName
			}
			out[i] = q
		}(i, st.Symbol)
	}
	wg.Wait()
	return out
}

func fetchQuote(symbol string) StockQuote {
	key := "yf:" + symbol
	// 2 min cache: one chart call returns price + intraday sparkline together,
	// so this is the only throttle. Short enough that the 5-min auto-poll still
	// refetches, but coalesces rapid manual refreshes (Yahoo throttles hard).
	return cached(key, 2*time.Minute, func() interface{} {
		var q StockQuote
		hosts := []string{"query1.finance.yahoo.com", "query2.finance.yahoo.com"}
		for attempt := 0; attempt < 2; attempt++ {
			for _, host := range hosts {
				got, errStr := yahooChart(host, symbol)
				if errStr == "" {
					return got
				}
				q = got
				q.Error = errStr
			}
			time.Sleep(250 * time.Millisecond)
		}
		return q
	}).(StockQuote)
}

// yahooChart hits the v8 chart endpoint. The symbol is path-escaped so codes
// like ^GSPC (-> %5EGSPC) and 000001.SS work. Returns "" error on success.
func yahooChart(host, symbol string) (StockQuote, string) {
	q := StockQuote{Symbol: symbol}
	u := "https://" + host + "/v8/finance/chart/" + url.PathEscape(symbol) + "?range=1d&interval=15m&includePrePost=false"
	req, _ := http.NewRequest("GET", u, nil)
	req.Header.Set("User-Agent", browserUA)
	req.Header.Set("Accept", "application/json,text/plain,*/*")
	req.Header.Set("Referer", "https://finance.yahoo.com/")
	resp, err := yahooClient.Do(req)
	if err != nil {
		return q, err.Error()
	}
	defer resp.Body.Close()
	if resp.StatusCode != 200 {
		return q, fmt.Sprintf("%s %s -> HTTP %d", host, symbol, resp.StatusCode)
	}
	var data struct {
		Chart struct {
			Result []struct {
				Meta struct {
					Currency           string  `json:"currency"`
					ShortName          string  `json:"shortName"`
					LongName           string  `json:"longName"`
					RegularMarketPrice float64 `json:"regularMarketPrice"`
					ChartPreviousClose float64 `json:"chartPreviousClose"`
					PreviousClose      float64 `json:"previousClose"`
				} `json:"meta"`
				Indicators struct {
					Quote []struct {
						Close []float64 `json:"close"`
					} `json:"quote"`
				} `json:"indicators"`
			} `json:"result"`
		} `json:"chart"`
	}
	if err := json.NewDecoder(resp.Body).Decode(&data); err != nil {
		return q, "parse: " + err.Error()
	}
	if len(data.Chart.Result) == 0 {
		return q, "no data for " + symbol
	}
	r := data.Chart.Result[0]
	m := r.Meta
	prev := m.PreviousClose
	if prev == 0 {
		prev = m.ChartPreviousClose
	}
	q.Price = m.RegularMarketPrice
	q.Currency = m.Currency
	if m.LongName != "" {
		q.autoName = m.LongName
	} else {
		q.autoName = m.ShortName
	}
	if prev != 0 {
		q.Change = q.Price - prev
		q.ChangePercent = q.Change / prev * 100
	}
	if len(r.Indicators.Quote) > 0 {
		for _, v := range r.Indicators.Quote[0].Close {
			if v != 0 {
				q.Sparkline = append(q.Sparkline, v)
			}
		}
	}
	q.Live = q.Price != 0
	if !q.Live {
		return q, "empty price for " + symbol
	}
	return q, ""
}

// ----- News: merge + sort RSS / Atom feeds (server-side, no auth) -----

type NewsItem struct {
	Title  string `json:"title"`
	Link   string `json:"link"`
	Source string `json:"source"`
	Date   string `json:"date"`
	ts     time.Time
}

func fetchNews(n News) []NewsItem {
	key := "news"
	return cached(key, 5*time.Minute, func() interface{} {
		var (
			mu    sync.Mutex
			items []NewsItem
			wg    sync.WaitGroup
		)
		for _, f := range n.Feeds {
			wg.Add(1)
			go func(f Feed) {
				defer wg.Done()
				got := parseFeed(f)
				mu.Lock()
				items = append(items, got...)
				mu.Unlock()
			}(f)
		}
		wg.Wait()
		sort.Slice(items, func(i, j int) bool { return items[i].ts.After(items[j].ts) })
		if n.MaxItems > 0 && len(items) > n.MaxItems {
			items = items[:n.MaxItems]
		}
		return items
	}).([]NewsItem)
}

// rssFeed / atomFeed cover the two common formats.
type rssFeed struct {
	Channel struct {
		Items []struct {
			Title   string `xml:"title"`
			Link    string `xml:"link"`
			PubDate string `xml:"pubDate"`
			Date    string `xml:"date"` // dc:date fallback
		} `xml:"item"`
	} `xml:"channel"`
}

type atomFeed struct {
	Entries []struct {
		Title string `xml:"title"`
		Link  struct {
			Href string `xml:"href,attr"`
		} `xml:"link"`
		Updated   string `xml:"updated"`
		Published string `xml:"published"`
	} `xml:"entry"`
}

func parseFeed(f Feed) []NewsItem {
	req, _ := http.NewRequest("GET", f.URL, nil)
	req.Header.Set("User-Agent", "personal-dashboard")
	resp, err := httpClient.Do(req)
	if err != nil {
		return nil
	}
	defer resp.Body.Close()

	// Read body fully, then try RSS, then Atom.
	body := readAll(resp)

	var items []NewsItem
	var rss rssFeed
	if xml.Unmarshal(body, &rss) == nil && len(rss.Channel.Items) > 0 {
		for _, it := range rss.Channel.Items {
			ts := parseTime(it.PubDate, it.Date)
			items = append(items, NewsItem{Title: clean(it.Title), Link: it.Link, Source: f.Name, Date: ts.Format("2006-01-02 15:04"), ts: ts})
		}
		return items
	}
	var atom atomFeed
	if xml.Unmarshal(body, &atom) == nil && len(atom.Entries) > 0 {
		for _, e := range atom.Entries {
			when := e.Published
			if when == "" {
				when = e.Updated
			}
			ts := parseTime(when, "")
			items = append(items, NewsItem{Title: clean(e.Title), Link: e.Link.Href, Source: f.Name, Date: ts.Format("2006-01-02 15:04"), ts: ts})
		}
	}
	return items
}

func readAll(resp *http.Response) []byte {
	var sb strings.Builder
	buf := make([]byte, 16*1024)
	for {
		n, err := resp.Body.Read(buf)
		if n > 0 {
			sb.Write(buf[:n])
		}
		if err != nil {
			break
		}
	}
	return []byte(sb.String())
}

func clean(s string) string {
	return strings.TrimSpace(strings.ReplaceAll(s, "\n", " "))
}

func parseTime(primary, fallback string) time.Time {
	layouts := []string{
		time.RFC1123Z, time.RFC1123, time.RFC822Z, time.RFC822,
		time.RFC3339, "2006-01-02T15:04:05Z07:00", "2006-01-02 15:04:05",
		"Mon, 2 Jan 2006 15:04:05 -0700",
	}
	for _, src := range []string{primary, fallback} {
		src = strings.TrimSpace(src)
		if src == "" {
			continue
		}
		for _, l := range layouts {
			if t, err := time.Parse(l, src); err == nil {
				return t
			}
		}
	}
	return time.Time{}
}

// clearCache drops all cached upstream responses (used after a config save so
// new sources are fetched immediately).
func clearCache() {
	cacheMu.Lock()
	cache = map[string]cacheEntry{}
	cacheMu.Unlock()
}
