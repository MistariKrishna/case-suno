export type NewsCategoryId =
  | "all"
  | "judiciary"
  | "government"
  | "legal"
  | "business"
  | "technology"
  | "india";

export interface NewsCategoryConfig {
  id: NewsCategoryId;
  label: string;
  gnewsCategory: "general" | "nation" | "business" | "technology";
  keywordFiltered: boolean;
  query?: string;
  description: string;
}

export const NEWS_CATEGORIES: readonly NewsCategoryConfig[] = [
  {
    id: "all",
    label: "All News",
    gnewsCategory: "general",
    keywordFiltered: false,
    description: "Latest top Indian headlines from GNews",
  },
  {
    id: "judiciary",
    label: "Court & Judiciary",
    gnewsCategory: "nation",
    keywordFiltered: true,
    query: 'court OR judiciary OR "Supreme Court" OR "High Court"',
    description: "Keyword-filtered from Indian national headlines (GNews does not provide a dedicated judiciary category)",
  },
  {
    id: "government",
    label: "Government & Policies",
    gnewsCategory: "nation",
    keywordFiltered: true,
    query: "government OR policy OR parliament OR ministry OR cabinet",
    description: "Keyword-filtered from Indian national headlines",
  },
  {
    id: "legal",
    label: "Legal Updates",
    gnewsCategory: "nation",
    keywordFiltered: true,
    query: "law OR legal OR judgment OR tribunal OR legislation",
    description: "Keyword-filtered from Indian national headlines (GNews does not provide a dedicated legal-news category)",
  },
  {
    id: "business",
    label: "Business",
    gnewsCategory: "business",
    keywordFiltered: false,
    description: "Indian business and commercial headlines",
  },
  {
    id: "technology",
    label: "Technology",
    gnewsCategory: "technology",
    keywordFiltered: false,
    description: "Indian technology and digital updates",
  },
  {
    id: "india",
    label: "India News",
    gnewsCategory: "nation",
    keywordFiltered: false,
    description: "Top national headlines across India",
  },
] as const;

export const NEWS_CATEGORY_MAP = new Map<NewsCategoryId, NewsCategoryConfig>(
  NEWS_CATEGORIES.map((c) => [c.id, c]),
);

export interface NewsArticle {
  id: string;
  title: string;
  description: string | null;
  url: string;
  image: string | null;
  publishedAt: string;
  sourceName: string;
  sourceUrl: string | null;
  categoryId: NewsCategoryId;
  categoryLabel: string;
}

export interface NewsApiSuccess {
  ok: true;
  source: "gnews";
  category: NewsCategoryId;
  categoryLabel: string;
  keywordFiltered: boolean;
  categoryNote: string;
  articles: NewsArticle[];
  fetchedAt: string;
  cached: boolean;
}

export type NewsErrorCode =
  | "MISSING_API_KEY"
  | "INVALID_API_KEY"
  | "RATE_LIMITED"
  | "UPSTREAM_ERROR"
  | "BAD_REQUEST";

export interface NewsApiError {
  ok: false;
  code: NewsErrorCode;
  error: string;
}

export type NewsApiResponse = NewsApiSuccess | NewsApiError;
