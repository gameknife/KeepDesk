package main

import (
	"embed"
	"encoding/json"
	"flag"
	"io/fs"
	"log"
	"net/http"
	"os"
	"path/filepath"
)

//go:embed web
var webFS embed.FS

//go:embed config.example.json
var exampleConfig []byte

// resolveConfigPath keeps read & write pointing at the same file regardless of
// how the binary was launched. It prefers the path as given (relative to the
// current working directory); if that doesn't exist, it falls back to a file of
// the same name next to the executable (covers double-clicking the .exe from a
// different working directory).
func resolveConfigPath(p string) string {
	if filepath.IsAbs(p) {
		return p
	}
	if _, err := os.Stat(p); err == nil {
		abs, _ := filepath.Abs(p)
		return abs
	}
	if exe, err := os.Executable(); err == nil {
		cand := filepath.Join(filepath.Dir(exe), p)
		if _, err := os.Stat(cand); err == nil {
			return cand
		}
	}
	abs, _ := filepath.Abs(p)
	return abs
}

// ensureConfig seeds config.json from the embedded template on first run (e.g.
// an empty Docker volume). It never overwrites an existing config or backup.
func ensureConfig(path string) {
	if _, err := os.Stat(path); err == nil {
		return
	}
	if _, err := os.Stat(path + ".bak"); err == nil {
		return // loadConfig will recover from the backup
	}
	if len(exampleConfig) == 0 {
		return
	}
	if err := os.WriteFile(path, exampleConfig, 0644); err != nil {
		log.Printf("could not seed config %s: %v", path, err)
		return
	}
	log.Printf("seeded config from template: %s", path)
}

func main() {
	addr := flag.String("addr", ":8787", "listen address")
	configFlag := flag.String("config", "config.json", "path to config.json")
	flag.Parse()

	configPath := resolveConfigPath(*configFlag)
	ensureConfig(configPath)

	if err := loadConfig(configPath); err != nil {
		log.Fatalf("could not load %s: %v\n(copy config.example.json to config.json and edit it)", configPath, err)
	}
	log.Printf("Using config: %s", configPath)

	mux := http.NewServeMux()

	mux.HandleFunc("/api/meta", handleMeta)
	mux.HandleFunc("/api/projects", handleProjects)
	mux.HandleFunc("/api/services", handleServices)
	mux.HandleFunc("/api/stocks", handleStocks)
	mux.HandleFunc("/api/news", handleNews)
	mux.HandleFunc("/api/reload", handleReload(configPath))
	mux.HandleFunc("/api/config", handleConfig(configPath))

	sub, err := fs.Sub(webFS, "web")
	if err != nil {
		log.Fatal(err)
	}
	mux.Handle("/", http.FileServer(http.FS(sub)))

	log.Printf("Personal dashboard running at http://localhost%s", *addr)
	if err := http.ListenAndServe(*addr, mux); err != nil {
		log.Fatal(err)
	}
}

func writeJSON(w http.ResponseWriter, v interface{}) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.Header().Set("Cache-Control", "no-store")
	json.NewEncoder(w).Encode(v)
}

func handleMeta(w http.ResponseWriter, r *http.Request) {
	c := getConfig()
	writeJSON(w, map[string]string{
		"title":              c.Title,
		"subtitle":           c.Subtitle,
		"name":               c.Name,
		"stock_color_scheme": c.Stocks.ColorScheme,
	})
}

func handleProjects(w http.ResponseWriter, r *http.Request) {
	c := getConfig()
	projects := make([]Project, len(c.Projects))
	copy(projects, c.Projects)
	projects = enrichProjectsLive(projects, c.GitHubToken)
	writeJSON(w, projects)
}

func handleServices(w http.ResponseWriter, r *http.Request) {
	writeJSON(w, getConfig().Services)
}

func handleStocks(w http.ResponseWriter, r *http.Request) {
	q := fetchStocks(getConfig().Stocks)
	if q == nil {
		q = []StockQuote{}
	}
	writeJSON(w, q)
}

func handleNews(w http.ResponseWriter, r *http.Request) {
	items := fetchNews(getConfig().News)
	if items == nil {
		items = []NewsItem{}
	}
	writeJSON(w, items)
}

func handleReload(path string) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		if err := loadConfig(path); err != nil {
			w.WriteHeader(http.StatusInternalServerError)
			writeJSON(w, map[string]string{"error": err.Error()})
			return
		}
		writeJSON(w, map[string]string{"status": "reloaded"})
	}
}

// handleConfig: GET returns the full config; POST saves a new config to disk.
func handleConfig(path string) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		if r.Method == http.MethodPost {
			var c Config
			if err := json.NewDecoder(r.Body).Decode(&c); err != nil {
				w.WriteHeader(http.StatusBadRequest)
				writeJSON(w, map[string]string{"error": err.Error()})
				return
			}
			if err := saveConfigFile(path, c); err != nil {
				w.WriteHeader(http.StatusInternalServerError)
				writeJSON(w, map[string]string{"error": err.Error()})
				return
			}
			clearCache()
			writeJSON(w, map[string]string{"status": "saved"})
			return
		}
		writeJSON(w, getConfig())
	}
}
