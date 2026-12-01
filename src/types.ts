export interface TodoItem {
  text: string;
  done: boolean;
}

export interface MilestoneItem {
  label: string;
  done: boolean;
}

export interface ProjectLive {
  last_commit: string;
  last_commit_time: string;
  open_issues: number;
  stars: number;
  error?: string;
}

export interface ProjectItem {
  name: string;
  description: string;
  repo: string;
  url: string;
  status: string;
  progress: number;
  tags: string[];
  todos: TodoItem[];
  milestones: MilestoneItem[];
  live?: ProjectLive;
}

export interface ServiceItem {
  name: string;
  url: string;
  description: string;
  category: string;
  icon: string;
}

export interface StockSymbol {
  symbol: string;
  name: string;
}

export interface StockQuote {
  symbol: string;
  name: string;
  currency: string;
  price: number;
  change: number;
  change_percent: number;
  live: boolean;
  error?: string;
}

export interface FeedItem {
  name: string;
  url: string;
}

export interface NewsItem {
  title: string;
  link: string;
  source: string;
  date: string;
}

export interface DeskConfig {
  title: string;
  subtitle: string;
  name: string;
  github_token: string;
  projects: ProjectItem[];
  services: ServiceItem[];
  stocks: {
    color_scheme: "cn" | "us" | string;
    symbols: StockSymbol[];
  };
  news: {
    feeds: FeedItem[];
    max_items: number;
  };
}

export interface DeskMeta {
  title: string;
  subtitle: string;
  name: string;
  stock_color_scheme: "cn" | "us" | string;
}
