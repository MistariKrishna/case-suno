import { NextResponse } from "next/server";
import { clientIp, rateLimit } from "@/lib/http";
import {
  NEWS_CATEGORY_MAP,
  type NewsApiError,
  type NewsApiSuccess,
  type NewsArticle,
  type NewsCategoryId,
} from "@/lib/newsTypes";

export const dynamic = "force-dynamic";

const GNEWS_ENDPOINT = "https://gnews.io/api/v4/top-headlines";
const CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes to protect free quota
const MAX_ARTICLES = 10;

interface CacheEntry {
  payload: NewsApiSuccess;
  expiresAt: number;
}

const cache = new Map<NewsCategoryId, CacheEntry>();

interface GNewsRawArticle {
  title?: string;
  description?: string | null;
  url?: string;
  image?: string | null;
  publishedAt?: string;
  source?: {
    name?: string;
    url?: string;
  };
}

interface GNewsRawResponse {
  articles?: GNewsRawArticle[];
  errors?: string[];
}

function errorJson(status: number, body: NewsApiError) {
  return NextResponse.json(body, { status });
}

function isHttpUrl(value: unknown): value is string {
  if (typeof value !== "string") return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

function normalizeArticles(
  rawArticles: GNewsRawArticle[],
  categoryId: NewsCategoryId,
  categoryLabel: string,
): NewsArticle[] {
  const seenUrls = new Set<string>();
  const seenTitles = new Set<string>();
  const result: NewsArticle[] = [];

  for (const item of rawArticles) {
    const title = typeof item.title === "string" ? item.title.trim() : "";
    const url = typeof item.url === "string" ? item.url.trim() : "";
    if (!title || !isHttpUrl(url)) continue;

    const normUrl = url.replace(/\/+$/, "").toLowerCase();
    const normTitle = title.toLowerCase();
    if (seenUrls.has(normUrl) || seenTitles.has(normTitle)) continue;

    seenUrls.add(normUrl);
    seenTitles.add(normTitle);

    const rawDesc = typeof item.description === "string" ? item.description.trim() : "";
    const image = isHttpUrl(item.image) ? item.image.trim() : null;
    const sourceName =
      typeof item.source?.name === "string" && item.source.name.trim()
        ? item.source.name.trim()
        : "Original Publisher";
    const sourceUrl = isHttpUrl(item.source?.url) ? item.source.url.trim() : null;
    const publishedAt =
      typeof item.publishedAt === "string" && !Number.isNaN(Date.parse(item.publishedAt))
        ? item.publishedAt
        : new Date().toISOString();

    result.push({
      id: `${categoryId}-${result.length}-${Buffer.from(normUrl).toString("base64url").slice(0, 12)}`,
      title,
      description: rawDesc || null,
      url,
      image,
      publishedAt,
      sourceName,
      sourceUrl,
      categoryId,
      categoryLabel,
    });

    if (result.length >= MAX_ARTICLES) break;
  }

  return result;
}

export async function GET(req: Request) {
  const apiKey = process.env.GNEWS_API_KEY?.trim();
  if (!apiKey || apiKey === "your_api_key" || apiKey === "MY_GNEWS_API_KEY") {
    return errorJson(503, {
      ok: false,
      code: "MISSING_API_KEY",
      error: "GNews API key is not configured. Set GNEWS_API_KEY in your server .env file to load live Indian news.",
    });
  }

  const { searchParams } = new URL(req.url);
  const rawCategory = (searchParams.get("category") || "all").trim().toLowerCase() as NewsCategoryId;
  const config = NEWS_CATEGORY_MAP.get(rawCategory);

  if (!config) {
    return errorJson(400, {
      ok: false,
      code: "BAD_REQUEST",
      error: "Unsupported news category requested.",
    });
  }

  const forceRefresh = searchParams.get("refresh") === "1";
  const now = Date.now();
  const cachedEntry = cache.get(config.id);

  if (!forceRefresh && cachedEntry && cachedEntry.expiresAt > now) {
    return NextResponse.json({
      ...cachedEntry.payload,
      cached: true,
    } satisfies NewsApiSuccess);
  }

  if (forceRefresh && !rateLimit(`news-refresh:${clientIp(req)}`, 20, 5 * 60_000)) {
    return errorJson(429, {
      ok: false,
      code: "RATE_LIMITED",
      error: "Too many refresh requests. Please wait a few minutes before refreshing again.",
    });
  }

  const upstreamParams = new URLSearchParams({
    country: "in",
    lang: "en",
    max: String(MAX_ARTICLES),
    category: config.gnewsCategory,
    apikey: apiKey,
  });

  if (config.query) {
    upstreamParams.set("q", config.query);
  }

  try {
    const upstreamRes = await fetch(`${GNEWS_ENDPOINT}?${upstreamParams.toString()}`, {
      method: "GET",
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });

    if (!upstreamRes.ok) {
      if (upstreamRes.status === 401) {
        return errorJson(401, {
          ok: false,
          code: "INVALID_API_KEY",
          error: "The configured GNews API key is invalid. Please check GNEWS_API_KEY on the server.",
        });
      }
      if (upstreamRes.status === 403) {
        return errorJson(403, {
          ok: false,
          code: "INVALID_API_KEY",
          error: "GNews API access was denied. Your key may be expired or inactive.",
        });
      }
      if (upstreamRes.status === 429) {
        return errorJson(429, {
          ok: false,
          code: "RATE_LIMITED",
          error: "GNews API rate limit or daily quota exceeded. Please try again later.",
        });
      }
      return errorJson(502, {
        ok: false,
        code: "UPSTREAM_ERROR",
        error: `Unable to fetch headlines from GNews (HTTP ${upstreamRes.status}).`,
      });
    }

    const raw = (await upstreamRes.json()) as GNewsRawResponse;
    const articles = normalizeArticles(
      Array.isArray(raw.articles) ? raw.articles : [],
      config.id,
      config.label,
    );

    const payload: NewsApiSuccess = {
      ok: true,
      source: "gnews",
      category: config.id,
      categoryLabel: config.label,
      keywordFiltered: config.keywordFiltered,
      categoryNote: config.description,
      articles,
      fetchedAt: new Date().toISOString(),
      cached: false,
    };

    cache.set(config.id, {
      payload,
      expiresAt: now + CACHE_TTL_MS,
    });

    return NextResponse.json(payload);
  } catch (err) {
    const isTimeout = err instanceof Error && err.name === "TimeoutError";
    return errorJson(502, {
      ok: false,
      code: "UPSTREAM_ERROR",
      error: isTimeout
        ? "GNews API timed out. Please check your server connection and retry."
        : "Failed to reach GNews API. Please try again.",
    });
  }
}
