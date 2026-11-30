package main

import (
	"bytes"
	"encoding/json"
	"fmt"
	"log"
	"os"
	"sync"
)

type Config struct {
	Title       string      `json:"title"`
	Subtitle    string      `json:"subtitle"`
	Name        string      `json:"name"`
	GitHubToken string      `json:"github_token"`
	Projects    []Project   `json:"projects"`
	Services    []Service   `json:"services"`
	Stocks      Stocks      `json:"stocks"`
	News        News        `json:"news"`
}

type Project struct {
	Name        string       `json:"name"`
	Description string       `json:"description"`
	Repo        string       `json:"repo"`
	URL         string       `json:"url"`
	Status      string       `json:"status"`
	Progress    int          `json:"progress"`
	Tags        []string     `json:"tags"`
	Todos       []Todo       `json:"todos"`
	Milestones  []Milestone  `json:"milestones"`
	Live        *ProjectLive `json:"live,omitempty"`
}

type Todo struct {
	Text string `json:"text"`
	Done bool   `json:"done"`
}

type Milestone struct {
	Label string `json:"label"`
	Done  bool   `json:"done"`
}

type ProjectLive struct {
	LastCommit     string `json:"last_commit"`
	LastCommitTime string `json:"last_commit_time"`
	OpenIssues     int    `json:"open_issues"`
	Stars          int    `json:"stars"`
	Error          string `json:"error,omitempty"`
}

type Service struct {
	Name        string `json:"name"`
	URL         string `json:"url"`
	Description string `json:"description"`
	Category    string `json:"category"`
	Icon        string `json:"icon"`
}

type Stocks struct {
	ColorScheme string  `json:"color_scheme"`
	Symbols     []Stock `json:"symbols"`
}

type Stock struct {
	Symbol string `json:"symbol"`
	Name   string `json:"name"`
}

type News struct {
	Feeds    []Feed `json:"feeds"`
	MaxItems int    `json:"max_items"`
}

type Feed struct {
	Name string `json:"name"`
	URL  string `json:"url"`
}

var (
	cfgMu sync.RWMutex
	cfg   Config
)

func applyDefaults(c *Config) {
	if c.News.MaxItems == 0 {
		c.News.MaxItems = 20
	}
	if c.Stocks.ColorScheme != "cn" && c.Stocks.ColorScheme != "us" {
		c.Stocks.ColorScheme = "cn"
	}
}

// readConfigFile reads and strictly validates a config file. Empty files, files
// containing NUL bytes (a classic sign of an interrupted/corrupted write), and
// invalid JSON are all treated as errors so callers can fall back to a backup.
func readConfigFile(path string) (Config, error) {
	var c Config
	b, err := os.ReadFile(path)
	if err != nil {
		return c, err
	}
	if len(bytes.TrimSpace(b)) == 0 {
		return c, fmt.Errorf("%s is empty", path)
	}
	if bytes.IndexByte(b, 0) >= 0 {
		return c, fmt.Errorf("%s contains NUL bytes (corrupted)", path)
	}
	if err := json.Unmarshal(b, &c); err != nil {
		return c, err
	}
	return c, nil
}

// writeFileAtomic writes via a temp file + rename so the target is never left
// half-written.
func writeFileAtomic(path string, b []byte) error {
	tmp := path + ".tmp"
	if err := os.WriteFile(tmp, b, 0644); err != nil {
		return err
	}
	return os.Rename(tmp, path)
}

func marshalConfig(c Config) ([]byte, error) {
	return json.MarshalIndent(c, "", "  ")
}

// loadConfig loads config.json. If it is missing/corrupt, it transparently
// recovers from config.json.bak (the last successfully saved version) and
// rewrites a healthy config.json. Only errors if both are unusable.
func loadConfig(path string) error {
	bak := path + ".bak"
	c, err := readConfigFile(path)
	if err != nil {
		bc, berr := readConfigFile(bak)
		if berr != nil {
			return fmt.Errorf("%v (backup also unusable: %v)", err, berr)
		}
		log.Printf("WARNING: %v — restored from backup %s", err, bak)
		c = bc
		if b, merr := marshalConfig(c); merr == nil {
			_ = writeFileAtomic(path, b)
		}
	}
	applyDefaults(&c)
	cfgMu.Lock()
	cfg = c
	cfgMu.Unlock()
	// Make sure a good backup always exists (e.g. first run).
	if _, berr := readConfigFile(bak); berr != nil {
		if b, merr := marshalConfig(c); merr == nil {
			_ = writeFileAtomic(bak, b)
		}
	}
	return nil
}

// saveConfigFile atomically writes the new config, then refreshes the backup to
// this last-known-good version.
func saveConfigFile(path string, c Config) error {
	applyDefaults(&c)
	for i := range c.Projects {
		c.Projects[i].Live = nil // request-time only; never persist
	}
	b, err := marshalConfig(c)
	if err != nil {
		return err
	}
	if err := writeFileAtomic(path, b); err != nil {
		return err
	}
	_ = writeFileAtomic(path+".bak", b) // keep last-known-good in sync
	log.Printf("config saved: %s (%d bytes)", path, len(b))
	cfgMu.Lock()
	cfg = c
	cfgMu.Unlock()
	return nil
}

func getConfig() Config {
	cfgMu.RLock()
	defer cfgMu.RUnlock()
	return cfg
}
