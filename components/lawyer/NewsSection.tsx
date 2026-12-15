"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  KeyRound,
  Newspaper,
  Search,
  X,
} from "lucide-react";
import { useLanguage } from "../../context/LanguageContext";
import {
  LAWYER_I18N,
  formatLocalizedIntlDateTime,
  formatLocalizedTime,
} from "../../lib/lawyerI18n";
import {
  NEWS_CATEGORIES,
  type NewsApiError,
  type NewsApiResponse,
  type NewsApiSuccess,
  type NewsArticle,
  type NewsCategoryId,
} from "../../lib/newsTypes";
import type { CourtNewsItem } from "../../lib/lawyerPanelData";
import { NewsCard, PillButton, StatusBadge } from "./DashboardPrimitives";

const ArticleCard: React.FC<{ article: NewsArticle }> = ({ article }) => {
  const { language } = useLanguage();
  const n = LAWYER_I18N[language].news;
  const catLabel = n.categories[article.categoryId]?.label ?? article.categoryLabel;

  return (
    <a
      href={article.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex h-full flex-col justify-between gap-3 sm:gap-[14px] rounded-[14px] sm:rounded-[16px] border border-[#E8E4DB] bg-[#FDFCFB] p-4 sm:p-[20px] text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-[#1F5C50]/40 hover:bg-white hover:shadow-[0_14px_30px_-20px_rgba(31,30,27,0.28)]"
    >
      <div className="space-y-2 sm:space-y-[10px]">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex min-w-0 items-center gap-1.5 font-sans text-[12px] sm:text-[12.5px] font-semibold text-[#1F5C50]">
            <span className="size-[6px] shrink-0 rounded-full bg-[#1F5C50]" />
            <span className="truncate">{article.sourceName}</span>
          </span>
          <span className="shrink-0 rounded-full bg-[#F3F0E8] px-2.5 py-0.5 font-sans text-[11px] font-medium text-[#5C564C]">
            {catLabel}
          </span>
        </div>

        <h3 className="font-serif text-[18px] sm:text-[21px] md:text-[22px] font-semibold leading-[1.24] tracking-[-0.2px] text-[#1E1D1A] transition-colors group-hover:text-[#1F5C50]">
          {article.title}
        </h3>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-[#F0ECE4] pt-2.5 sm:pt-[12px]">
        <span className="font-sans text-[11.5px] sm:text-[12px] text-[#8C8479] truncate">
          {formatLocalizedIntlDateTime(article.publishedAt, language)}
        </span>
        <span className="inline-flex shrink-0 items-center gap-1 font-sans text-[12px] sm:text-[12.5px] font-semibold text-[#1E1D1A] transition-colors group-hover:text-[#1F5C50]">
          {n.readArticle}
          <ExternalLink className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </span>
      </div>
    </a>
  );
};

const SkeletonGrid: React.FC = () => (
  <div
    aria-label="Loading news headlines"
    className="grid grid-cols-1 gap-[16px] md:grid-cols-2 xl:grid-cols-3"
  >
    {Array.from({ length: 6 }, (_, i) => (
      <div
        key={i}
        className="flex flex-col justify-between gap-[14px] rounded-[16px] border border-[#E8E4DB] bg-[#FDFCFB] p-[20px] animate-pulse"
      >
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="h-4 w-28 rounded bg-[#E6EFEC]" />
            <div className="h-5 w-20 rounded-full bg-[#F3F0E8]" />
          </div>
          <div className="h-6 w-full rounded bg-[#EAE5DB]" />
          <div className="h-6 w-4/5 rounded bg-[#EAE5DB]" />
        </div>
        <div className="flex items-center justify-between border-t border-[#F0ECE4] pt-[12px]">
          <div className="h-3.5 w-28 rounded bg-[#EFECE4]" />
          <div className="h-4 w-20 rounded bg-[#E2DDD2]" />
        </div>
      </div>
    ))}
  </div>
);

const LiveNewsPopup: React.FC<{
  article: NewsArticle;
  index: number;
  total: number;
  onPrev: () => void;
  onNext: () => void;
  onClose: () => void;
  onPauseChange: (paused: boolean) => void;
}> = ({ article, index, total, onPrev, onNext, onClose, onPauseChange }) => {
  const { language } = useLanguage();
  const n = LAWYER_I18N[language].news;
  const catLabel = n.categories[article.categoryId]?.label ?? article.categoryLabel;

  return (
    <aside
      aria-label={n.liveAlertLabel}
      onMouseEnter={() => onPauseChange(true)}
      onMouseLeave={() => onPauseChange(false)}
      onFocus={() => onPauseChange(true)}
      onBlur={() => onPauseChange(false)}
      className="cs-fade hidden md:flex fixed bottom-5 right-5 z-30 w-[360px] max-w-[calc(100vw-40px)] flex-col gap-1.5 rounded-2xl border border-[#DDD7CB] bg-[#FDFCFB]/95 backdrop-blur-md px-3.5 py-2.5 shadow-[0_10px_28px_-6px_rgba(31,30,27,0.16)]"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1.5">
          <span className="size-1.5 shrink-0 rounded-full bg-[#1F5C50]" />
          <p className="truncate font-sans text-[11px] font-semibold tracking-[0.02em] text-[#1F5C50]">
            {catLabel} · {index + 1}/{total}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-0.5 text-[#6B655B]">
          {total > 1 && (
            <>
              <button
                type="button"
                onClick={onPrev}
                aria-label="Previous"
                className="flex size-6 items-center justify-center rounded-full transition-colors hover:bg-[#EFECE4] hover:text-[#1E1D1A] cursor-pointer"
              >
                <ChevronLeft className="size-3.5" />
              </button>
              <button
                type="button"
                onClick={onNext}
                aria-label="Next"
                className="flex size-6 items-center justify-center rounded-full transition-colors hover:bg-[#EFECE4] hover:text-[#1E1D1A] cursor-pointer"
              >
                <ChevronRight className="size-3.5" />
              </button>
            </>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label={LAWYER_I18N[language].newsPopup.dismissAria}
            className="flex size-6 items-center justify-center rounded-full transition-colors hover:bg-[#EFECE4] hover:text-[#1E1D1A] cursor-pointer"
          >
            <X className="size-3.5" />
          </button>
        </div>
      </div>

      <a
        href={article.url}
        target="_blank"
        rel="noopener noreferrer"
        className="group flex items-center justify-between gap-3 text-left"
      >
        <div className="min-w-0 flex-1">
          <p
            key={article.id}
            className="cs-fade font-sans text-[13px] font-semibold leading-[1.35] text-[#1E1D1A] line-clamp-2 transition-colors group-hover:text-[#1F5C50]"
          >
            {article.title}
          </p>
          <p className="mt-0.5 truncate font-sans text-[11px] text-[#7D766A]">
            {article.sourceName} · {formatLocalizedIntlDateTime(article.publishedAt, language)}
          </p>
        </div>
        <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[#1E1D1A] text-white transition-colors group-hover:bg-[#1F5C50]">
          <ArrowUpRight className="size-3.5" />
        </span>
      </a>
    </aside>
  );
};

interface NewsSectionProps {
  demoCirculars: CourtNewsItem[];
  onReadDemoStory: (item: CourtNewsItem) => void;
  onMarkAllDemoRead: () => void;
}

export const NewsSection: React.FC<NewsSectionProps> = ({
  demoCirculars,
  onReadDemoStory,
  onMarkAllDemoRead,
}) => {
  const { language } = useLanguage();
  const n = LAWYER_I18N[language].news;
  const [selectedCategory, setSelectedCategory] = useState<NewsCategoryId>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [errorState, setErrorState] = useState<NewsApiError | null>(null);
  const [dataByCategory, setDataByCategory] = useState<
    Partial<Record<NewsCategoryId, NewsApiSuccess>>
  >({});
  const [showDemoCirculars, setShowDemoCirculars] = useState(false);
  const [popupOpen, setPopupOpen] = useState(true);
  const [popupIndex, setPopupIndex] = useState(0);
  const [popupPaused, setPopupPaused] = useState(false);

  const abortRef = useRef<AbortController | null>(null);
  const cacheRef = useRef<Partial<Record<NewsCategoryId, NewsApiSuccess>>>({});

  const fetchCategoryNews = useCallback(
    async (category: NewsCategoryId, forceRefresh = false) => {
      if (!forceRefresh && cacheRef.current[category]) {
        setErrorState(null);
        setLoading(false);
        return;
      }

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      if (!forceRefresh) {
        setLoading(true);
      }
      setErrorState(null);

      try {
        const params = new URLSearchParams({ category });
        if (forceRefresh) params.set("refresh", "1");

        const res = await fetch(`/api/news?${params.toString()}`, {
          signal: controller.signal,
        });
        const body = (await res.json().catch(() => null)) as NewsApiResponse | null;

        if (!body || !body.ok || !res.ok) {
          const errPayload: NewsApiError =
            body && body.ok === false
              ? body
              : {
                  ok: false,
                  code: "UPSTREAM_ERROR",
                  error: "Could not load live news right now. Please try again.",
                };
          setErrorState(errPayload);
          return;
        }

        cacheRef.current[category] = body;
        setDataByCategory((prev) => ({ ...prev, [category]: body }));
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") return;
        setErrorState({
          ok: false,
          code: "UPSTREAM_ERROR",
          error: "Network error while contacting the news service. Please retry.",
        });
      } finally {
        if (abortRef.current === controller) {
          setLoading(false);
        }
      }
    },
    [],
  );

  useEffect(() => {
    void fetchCategoryNews(selectedCategory, false);
    return () => abortRef.current?.abort();
  }, [selectedCategory, fetchCategoryNews]);

  const currentPayload = dataByCategory[selectedCategory];
  const categoryCopy = n.categories[selectedCategory] ?? n.categories.all;

  const filteredArticles = useMemo(() => {
    const list = currentPayload?.articles ?? [];
    const q = searchQuery.trim().toLowerCase();
    if (!q) return list;
    return list.filter((a) => a.title.toLowerCase().includes(q));
  }, [currentPayload, searchQuery]);

  // Reset popup cycle when category changes or fresh articles load
  useEffect(() => {
    setPopupIndex(0);
    setPopupOpen(true);
  }, [selectedCategory, currentPayload?.fetchedAt]);

  // Automatically rotate lower-right popup through every loaded news item one by one
  useEffect(() => {
    if (!popupOpen || popupPaused || filteredArticles.length <= 1) return;
    const timer = window.setInterval(() => {
      setPopupIndex((prev) => (prev + 1) % filteredArticles.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [popupOpen, popupPaused, filteredArticles.length]);

  const activePopupArticle =
    filteredArticles.length > 0
      ? filteredArticles[popupIndex % filteredArticles.length]
      : null;

  const isMissingKey = errorState?.code === "MISSING_API_KEY";

  return (
    <div className="flex flex-col gap-3 sm:gap-[16px]">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-2 sm:gap-4 pb-[2px] sm:pb-[4px]">
        <div>
          <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
            <h1 className="font-serif text-[28px] sm:text-[36px] lg:text-[44px] font-semibold leading-[1.08] tracking-[-0.44px] text-[#1E1D1A]">
              {n.title}
            </h1>
            <StatusBadge label={n.liveBadge} tone="green" />
          </div>
          <p className="mt-1 sm:mt-[6px] text-[13.5px] sm:text-[15px] leading-[1.45] text-[#6B655B]">
            {n.subtitle}
          </p>
        </div>

        {currentPayload?.fetchedAt && (
          <span className="text-[12px] sm:text-[12.5px] text-[#6B655B]">
            {n.lastUpdated}{" "}
            <strong className="text-[#1E1D1A]">
              {formatLocalizedTime(currentPayload.fetchedAt, language)}
            </strong>
            {currentPayload.cached ? ` ${n.cached}` : ""}
          </span>
        )}
      </div>

      {/* Category Pills & Search */}
      <div className="rounded-[14px] sm:rounded-[16px] border border-[#E8E4DB] bg-[#FDFCFB] p-3.5 sm:p-[20px] space-y-2.5 sm:space-y-3">
        <div
          role="tablist"
          aria-label={n.title}
          className="flex flex-wrap gap-1.5 sm:gap-[8px]"
        >
          {NEWS_CATEGORIES.map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(cat.id)}
                className={`rounded-[99px] px-3 py-1.5 sm:px-[14px] sm:py-[7px] font-sans text-[12px] sm:text-[13px] font-medium transition-colors cursor-pointer ${
                  active
                    ? "bg-[#1E1D1A] text-white"
                    : "border border-[#E8E4DB] bg-[#FAF9F6] text-[#6B655B] hover:border-[#CFC8BA] hover:text-[#1E1D1A]"
                }`}
              >
                {n.categories[cat.id]?.label ?? cat.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between pt-1">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-[#6B655B]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={n.searchPlaceholder}
              aria-label={n.searchPlaceholder}
              className="w-full rounded-full border border-[#E8E4DB] bg-[#FAF9F6] py-2 pl-10 pr-9 text-[13.5px] text-[#1E1D1A] outline-none placeholder:text-[#9C9588] focus:border-[#1F5C50] focus:bg-white [&::-webkit-search-cancel-button]:hidden"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label={n.clearSearchAria}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B655B] hover:text-[#1E1D1A] cursor-pointer"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>

          <p className="text-[12.5px] text-[#6B655B]">
            {categoryCopy.description}
          </p>
        </div>
      </div>

      {/* Inline error banner when refreshing over already-loaded articles */}
      {errorState && currentPayload && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-[#E8C7BE] bg-[#F8E9E5] px-4 py-3 text-[13.5px] text-[#A33A2C]"
        >
          <span className="flex items-center gap-2">
            <AlertCircle className="size-4 shrink-0" />
            {errorState.error}
          </span>
          <PillButton
            label={n.retry}
            size="Small"
            variant="Secondary"
            onClick={() => void fetchCategoryNews(selectedCategory, true)}
          />
        </div>
      )}

      {/* Main content states */}
      {loading && !currentPayload ? (
        <SkeletonGrid />
      ) : errorState && !currentPayload ? (
        <div
          role="alert"
          className="rounded-[16px] border border-[#E8E4DB] bg-[#FDFCFB] p-8 text-center"
        >
          <div
            className={`mx-auto flex size-12 items-center justify-center rounded-full ${
              isMissingKey ? "bg-[#F6EEDC] text-[#8A6420]" : "bg-[#F8E9E5] text-[#A33A2C]"
            }`}
          >
            {isMissingKey ? <KeyRound className="size-5" /> : <AlertCircle className="size-5" />}
          </div>

          <h2 className="mt-4 font-serif text-[26px] font-semibold text-[#1E1D1A]">
            {isMissingKey ? n.missingKeyTitle : n.loadErrorTitle}
          </h2>

          <p className="mx-auto mt-2 max-w-lg text-[14px] leading-relaxed text-[#6B655B]">
            {errorState.error}
          </p>

          {isMissingKey && (
            <div className="mx-auto mt-4 max-w-md rounded-xl border border-[#E8E4DB] bg-[#FAF9F6] px-4 py-3 text-left font-mono text-[12.5px] text-[#1E1D1A]">
              GNEWS_API_KEY=your_api_key
            </div>
          )}

          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <PillButton
              label={n.retry}
              variant="Primary"
              onClick={() => void fetchCategoryNews(selectedCategory, true)}
            />
            <PillButton
              label={showDemoCirculars ? n.hideSamples : n.viewSamplesDemo}
              variant="Secondary"
              onClick={() => setShowDemoCirculars((v) => !v)}
            />
          </div>
        </div>
      ) : filteredArticles.length === 0 ? (
        <div className="rounded-[16px] border border-[#E8E4DB] bg-[#FDFCFB] p-8 text-center">
          <Newspaper className="mx-auto size-7 text-[#8C8479]" />
          <h2 className="mt-3 font-serif text-[24px] font-semibold text-[#1E1D1A]">
            {n.noArticlesTitle}
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-[14px] text-[#6B655B]">
            {searchQuery
              ? n.noMatchForQuery(categoryCopy.label, searchQuery)
              : n.noArticlesInCat(categoryCopy.label)}
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {searchQuery && (
              <PillButton
                label={n.clearSearch}
                size="Small"
                variant="Secondary"
                onClick={() => setSearchQuery("")}
              />
            )}
            {selectedCategory !== "all" && (
              <PillButton
                label={n.switchAllNews}
                size="Small"
                variant="Primary"
                onClick={() => setSelectedCategory("all")}
              />
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-[16px] md:grid-cols-2 xl:grid-cols-3">
          {filteredArticles.map((article) => (
            <ArticleCard key={article.id} article={article} />
          ))}
        </div>
      )}

      {/* Clearly separated Demo / Sample Court Circulars drawer */}
      <div className="rounded-[16px] border border-[#E8E4DB] bg-[#FDFCFB] p-[18px]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <StatusBadge label={n.demoCircularsBadge} tone="amber" />
            <span className="text-[13px] text-[#6B655B]">
              {n.demoCircularsNote}
            </span>
          </div>
          <div className="flex items-center gap-2">
            {showDemoCirculars && (
              <PillButton
                label={n.markAllRead}
                size="Small"
                variant="Secondary"
                onClick={onMarkAllDemoRead}
              />
            )}
            <PillButton
              label={showDemoCirculars ? n.hideSamples : n.showSamples(demoCirculars.length)}
              size="Small"
              variant="Secondary"
              onClick={() => setShowDemoCirculars((v) => !v)}
            />
          </div>
        </div>

        {showDemoCirculars && (
          <div className="mt-4 grid grid-cols-1 gap-[16px] md:grid-cols-2 xl:grid-cols-3">
            {demoCirculars.map((item) => (
              <NewsCard key={item.id} item={item} onClick={onReadDemoStory} />
            ))}
          </div>
        )}
      </div>

      {popupOpen && activePopupArticle && (
        <LiveNewsPopup
          article={activePopupArticle}
          index={popupIndex % filteredArticles.length}
          total={filteredArticles.length}
          onPrev={() =>
            setPopupIndex(
              (prev) => (prev - 1 + filteredArticles.length) % filteredArticles.length,
            )
          }
          onNext={() =>
            setPopupIndex((prev) => (prev + 1) % filteredArticles.length)
          }
          onClose={() => setPopupOpen(false)}
          onPauseChange={setPopupPaused}
        />
      )}
    </div>
  );
};
