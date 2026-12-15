"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useLanguage } from "../../context/LanguageContext";
import { LAWYER_I18N } from "../../lib/lawyerI18n";
import {
  STORAGE_KEYS,
  clearSession,
  getApplication,
  getSession,
  type LawyerApplication,
} from "../../lib/lawyerStore";
import {
  INITIAL_CASES,
  INITIAL_NEWS,
  normalizeLawyerCase,
  type CourtNewsItem,
  type LawyerCase,
  type NavTab,
} from "../../lib/lawyerPanelData";
import {
  formatDisplayDate,
  formatShortDate,
  isTodayIso,
  isUpcomingIso,
  isWithinNext7DaysIso,
  normalizeToIso,
  relativeLabelFromIso,
  toLocalDate,
} from "../../lib/lawyerDates";
import { Sidebar } from "../lawyer/Sidebar";
import { LawyerPanelSkeleton } from "../lawyer/LawyerSkeleton";
import {
  CaseRow,
  NewsCard,
  NewsPopup,
  PillButton,
  StatCard,
  StatusBadge,
} from "../lawyer/DashboardPrimitives";
import {
  AddCaseModal,
  CaseDetailModal,
  NewsStoryModal,
} from "../lawyer/LawyerModals";
import {
  CaseCalendarView,
  CourtNewsView,
  MyCasesView,
  ProfileSettingsView,
  SearchCasesView,
} from "../lawyer/LawyerViews";

export const LawyerHomePage: React.FC = () => {
  const router = useRouter();
  const { language } = useLanguage();
  const copy = LAWYER_I18N[language];
  const [lawyerId, setLawyerId] = useState<string | null>(null);
  const [sessionName, setSessionName] = useState<string | null>(null);
  const [application, setApplication] = useState<LawyerApplication | null>(null);

  const [activeTab, setActiveTab] = useState<NavTab>("dashboard");
  const [cases, setCases] = useState<LawyerCase[]>(INITIAL_CASES);
  const [casesLoaded, setCasesLoaded] = useState(false);
  const [news, setNews] = useState<CourtNewsItem[]>(INITIAL_NEWS);

  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedCase, setSelectedCase] = useState<LawyerCase | null>(null);
  const [selectedStory, setSelectedStory] = useState<CourtNewsItem | null>(null);

  const [popupOpen, setPopupOpen] = useState(true);
  const [popupIndex, setPopupIndex] = useState(0);
  const [popupPaused, setPopupPaused] = useState(false);

  const [checkingUpdates, setCheckingUpdates] = useState(false);
  const [updateBannerKind, setUpdateBannerKind] = useState<"attention" | "synced" | null>(null);

  useEffect(() => {
    const s = getSession();
    if (!s) {
      router.replace("/login");
      return;
    }
    setLawyerId(s.lawyerId);
    setSessionName(s.name);
    setApplication(getApplication(s.lawyerId));
    try {
      const savedV2 = localStorage.getItem(`cs_demo_lawyer_cases_v2_${s.lawyerId}`);
      if (savedV2) {
        const parsed = JSON.parse(savedV2) as LawyerCase[];
        if (Array.isArray(parsed)) setCases(parsed.map(normalizeLawyerCase));
      } else {
        const legacyV1 = localStorage.getItem(`cs_demo_lawyer_cases_v1_${s.lawyerId}`);
        if (legacyV1) {
          const parsedV1 = JSON.parse(legacyV1) as LawyerCase[];
          const legacySeedIds = new Set(INITIAL_CASES.map((c) => c.id));
          const customOnly = Array.isArray(parsedV1)
            ? parsedV1.filter((c) => !legacySeedIds.has(c.id)).map(normalizeLawyerCase)
            : [];
          setCases([...customOnly, ...INITIAL_CASES]);
        }
      }
      const savedNewsRead = localStorage.getItem(`${STORAGE_KEYS.newsReadPrefix}${s.lawyerId}`);
      if (savedNewsRead) {
        const readIds = JSON.parse(savedNewsRead) as string[];
        if (Array.isArray(readIds)) {
          const readSet = new Set(readIds);
          setNews(INITIAL_NEWS.map((n) => (readSet.has(n.id) ? { ...n, unread: false } : n)));
        }
      }
    } catch {
      /* ignore */
    }
    setCasesLoaded(true);
  }, [router]);

  useEffect(() => {
    if (!casesLoaded || !lawyerId) return;
    try {
      const readIds = news.filter((n) => !n.unread).map((n) => n.id);
      localStorage.setItem(`${STORAGE_KEYS.newsReadPrefix}${lawyerId}`, JSON.stringify(readIds));
    } catch {
      /* storage full / unavailable */
    }
  }, [news, casesLoaded, lawyerId]);

  useEffect(() => {
    if (!casesLoaded || !lawyerId) return;
    try {
      localStorage.setItem(`cs_demo_lawyer_cases_v2_${lawyerId}`, JSON.stringify(cases));
    } catch {
      /* storage full / unavailable */
    }
  }, [cases, casesLoaded, lawyerId]);

  useEffect(() => {
    if (activeTab !== "dashboard" || !popupOpen || popupPaused || news.length <= 1) return;
    const timer = window.setInterval(() => {
      setPopupIndex((i) => (i + 1) % news.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [activeTab, popupOpen, popupPaused, news.length]);

  const lawyerName = application?.fullName || sessionName || "Meera Joshi";
  const firstName = lawyerName.split(/\s+/)[0] || "Meera";
  const enrolmentNo = application?.enrolmentNo || "G/1482/2014";

  const todayCases = useMemo(
    () => cases.filter((c) => !c.disposed && isTodayIso(c.dateIso)),
    [cases],
  );
  const attentionCases = useMemo(
    () => cases.filter((c) => !c.disposed && c.needsAttention),
    [cases],
  );
  const upcomingCases = useMemo(
    () =>
      cases
        .filter((c) => !c.disposed && isUpcomingIso(c.dateIso))
        .sort((a, b) => a.dateIso.localeCompare(b.dateIso)),
    [cases],
  );
  const next7DaysCount = useMemo(
    () => cases.filter((c) => !c.disposed && isWithinNext7DaysIso(c.dateIso)).length,
    [cases],
  );

  const handleOpenStory = (item: CourtNewsItem) => {
    setNews((prev) =>
      prev.map((n) => (n.id === item.id ? { ...n, unread: false } : n)),
    );
    setSelectedStory({ ...item, unread: false });
  };

  const handleAddCase = (newCase: LawyerCase) => {
    setCases((prev) => [newCase, ...prev]);
  };

  const handleResolveMismatch = (caseId: string, chosen: "court" | "diary") => {
    setCases((prev) =>
      prev.map((c) => {
        if (c.id !== caseId) return c;
        const chosenIso = normalizeToIso(
          chosen === "court" ? c.courtDate || "2026-12-10" : c.diaryDate || "2026-12-12",
        );
        const disp = formatDisplayDate(chosenIso);
        return {
          ...c,
          status: "api",
          badgeLabel: "API date",
          dateIso: chosenIso,
          dateLabel: formatShortDate(chosenIso),
          relativeLabel: relativeLabelFromIso(chosenIso),
          dayOfMonth: toLocalDate(chosenIso).getDate(),
          isToday: isTodayIso(chosenIso),
          isUpcoming: isUpcomingIso(chosenIso),
          courtDate: disp,
          diaryDate: disp,
          needsAttention: false,
          attentionReason: undefined,
          attentionBadgeLabel: undefined,
        };
      }),
    );
  };

  const handleRetrySync = (caseId: string) => {
    setCases((prev) =>
      prev.map((c) =>
        c.id === caseId
          ? {
              ...c,
              status: "api",
              badgeLabel: "API date",
              needsAttention: false,
              attentionReason: undefined,
              attentionBadgeLabel: undefined,
            }
          : c,
      ),
    );
  };

  const handleUpdateCase = (updated: LawyerCase) => {
    const normalized = normalizeLawyerCase(updated);
    setSelectedCase(normalized);
    setCases((prev) =>
      prev.some((c) => c.id === normalized.id)
        ? prev.map((c) => (c.id === normalized.id ? normalized : c))
        : [normalized, ...prev],
    );
  };

  const activeSelectedCase = selectedCase
    ? (cases.find((c) => c.id === selectedCase.id) ?? selectedCase)
    : null;

  const handleCheckUpdates = () => {
    if (checkingUpdates) return;
    setCheckingUpdates(true);
    setUpdateBannerKind(null);
    window.setTimeout(() => {
      setCheckingUpdates(false);
      setUpdateBannerKind(attentionCases.length > 0 ? "attention" : "synced");
    }, 650);
  };

  const updateBannerText =
    updateBannerKind === "attention"
      ? copy.dashboard.bannerAttention(attentionCases.length)
      : updateBannerKind === "synced"
        ? copy.dashboard.bannerAllSynced(cases.length)
        : null;

  const handleSignOut = () => {
    clearSession();
    router.replace("/login");
  };

  if (!sessionName) {
    return <LawyerPanelSkeleton />;
  }

  const currentPopupNews = news[popupIndex % news.length];

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#1E1D1A] flex flex-col lg:flex-row overflow-x-clip">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        lawyerName={lawyerName}
        enrolmentNo={enrolmentNo}
      />

      <main className="flex-1 min-w-0 px-3.5 sm:px-8 lg:px-[48px] pt-4 sm:pt-[24px] lg:pt-[28px] pb-10 sm:pb-[56px]">
        {activeTab === "dashboard" && (
          <div className="flex flex-col gap-3.5 sm:gap-[16px]">
            {/* Page header */}
            <header className="flex flex-wrap items-end justify-between gap-3 sm:gap-4 pb-[4px] sm:pb-[8px]">
              <div className="flex flex-col gap-[4px] sm:gap-[6px] min-w-0">
                <h1 className="font-serif font-semibold leading-[1.08] text-[28px] sm:text-[36px] lg:text-[44px] text-[#1E1D1A] tracking-[-0.44px]">
                  {copy.dashboard.greeting(firstName)}
                </h1>
                <p className="font-sans font-normal leading-[1.45] text-[13.5px] sm:text-[15px] text-[#6B655B]">
                  {copy.dashboard.todaySummary(copy.dates.anchorTodayLabel, todayCases.length)}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-[8px] w-full sm:w-auto">
                <PillButton
                  label={
                    checkingUpdates
                      ? copy.dashboard.checkingPortals
                      : copy.dashboard.checkUpdates(attentionCases.length)
                  }
                  variant="Secondary"
                  disabled={checkingUpdates}
                  onClick={handleCheckUpdates}
                />
                <PillButton
                  label={copy.dashboard.addCase}
                  variant="Primary"
                  onClick={() => setShowAddModal(true)}
                />
              </div>
            </header>

            {updateBannerText && (
              <div
                role="status"
                className="flex items-center justify-between gap-3 rounded-[12px] border border-[#E8E4DB] bg-[#FDFCFB] px-4 py-2.5 text-[13.5px] text-[#1E1D1A]"
              >
                <span>{updateBannerText}</span>
                <button
                  type="button"
                  onClick={() => setUpdateBannerKind(null)}
                  className="text-[12.5px] font-medium text-[#6B655B] hover:text-[#1E1D1A] cursor-pointer"
                >
                  {copy.dashboard.dismiss}
                </button>
              </div>
            )}

            {/* Stats */}
            <section
              aria-label={copy.nav.dashboard}
              className="grid grid-cols-2 lg:grid-cols-4 gap-[12px] w-full"
            >
              <StatCard
                value={cases.length}
                label={copy.dashboard.statSavedCases}
                onClick={() => setActiveTab("cases")}
              />
              <StatCard value={todayCases.length} label={copy.dashboard.statHearingsToday} />
              <StatCard
                value={next7DaysCount}
                label={copy.dashboard.statNext7Days}
                onClick={() => setActiveTab("calendar")}
              />
              <StatCard
                value={attentionCases.length}
                label={copy.dashboard.statNeedAttention}
                alert={attentionCases.length > 0}
              />
            </section>

            {/* Today's hearings & Needs attention */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5 sm:gap-[16px] w-full">
              <section className="bg-[#FDFCFB] border border-[#E8E4DB] flex flex-col gap-[10px] sm:gap-[12px] p-4 sm:p-[20px] rounded-[14px] sm:rounded-[16px]">
                <div className="flex items-center justify-between w-full">
                  <h2 className="font-sans font-semibold leading-[1.3] text-[15px] sm:text-[16px] text-[#1E1D1A]">
                    {copy.dashboard.todaysHearings}
                  </h2>
                </div>
                <div className="flex flex-col gap-[10px] sm:gap-[12px]">
                  {todayCases.length === 0 ? (
                    <p className="py-4 text-[14px] text-[#6B655B]">
                      {copy.dashboard.noHearingsToday}
                    </p>
                  ) : (
                    todayCases.map((item, idx) => (
                      <React.Fragment key={item.id}>
                        {idx > 0 && <div className="bg-[#E8E4DB] h-px w-full" />}
                        <CaseRow item={item} onClick={setSelectedCase} />
                      </React.Fragment>
                    ))
                  )}
                </div>
              </section>

              <section className="bg-[#FDFCFB] border border-[#E8E4DB] flex flex-col gap-[10px] sm:gap-[12px] p-4 sm:p-[20px] rounded-[14px] sm:rounded-[16px]">
                <div className="flex items-center justify-between w-full">
                  <h2 className="font-sans font-semibold leading-[1.3] text-[15px] sm:text-[16px] text-[#1E1D1A]">
                    {copy.dashboard.needsAttention}
                  </h2>
                </div>
                <div className="flex flex-col gap-[10px] sm:gap-[12px]">
                  {attentionCases.length === 0 ? (
                    <p className="py-4 text-[14px] text-[#1F5C50]">
                      {copy.dashboard.allDatesResolved}
                    </p>
                  ) : (
                    attentionCases.map((item, idx) => (
                      <React.Fragment key={item.id}>
                        {idx > 0 && <div className="bg-[#E8E4DB] h-px w-full" />}
                        <CaseRow
                          item={item}
                          variant="attention"
                          onClick={setSelectedCase}
                        />
                      </React.Fragment>
                    ))
                  )}
                </div>
              </section>
            </div>

            {/* Upcoming */}
            <section className="bg-[#FDFCFB] border border-[#E8E4DB] flex flex-col gap-[10px] sm:gap-[12px] p-4 sm:p-[20px] rounded-[14px] sm:rounded-[16px] w-full">
              <div className="flex items-center justify-between w-full">
                <h2 className="font-sans font-semibold leading-[1.3] text-[15px] sm:text-[16px] text-[#1E1D1A]">
                  {copy.dashboard.upcoming}
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveTab("cases")}
                  className="font-sans font-normal leading-[1.45] text-[13px] text-[#6B655B] hover:text-[#1E1D1A] transition-colors cursor-pointer"
                >
                  {copy.dashboard.allCasesArrow}
                </button>
              </div>
              <div className="flex flex-col gap-[10px] sm:gap-[12px]">
                {upcomingCases.map((item, idx) => (
                  <React.Fragment key={item.id}>
                    {idx > 0 && <div className="bg-[#E8E4DB] h-px w-full" />}
                    <CaseRow item={item} onClick={setSelectedCase} />
                  </React.Fragment>
                ))}
              </div>
            </section>

            {/* Court news */}
            <section className="bg-[#FDFCFB] border border-[#E8E4DB] flex flex-col gap-[10px] sm:gap-[12px] p-4 sm:p-[20px] rounded-[14px] sm:rounded-[16px] w-full">
              <div className="flex items-center justify-between w-full">
                <div className="flex items-center gap-2">
                  <h2 className="font-sans font-semibold leading-[1.3] text-[16px] text-[#1E1D1A]">
                    {copy.dashboard.courtNews}
                  </h2>
                  <StatusBadge label={copy.dashboard.demoSample} tone="amber" />
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab("news")}
                  className="font-sans font-normal leading-[1.45] text-[13px] text-[#6B655B] hover:text-[#1E1D1A] transition-colors cursor-pointer"
                >
                  {copy.dashboard.allNewsArrow}
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-[16px] w-full">
                {news.slice(0, 3).map((item) => (
                  <NewsCard
                    key={item.id}
                    item={item}
                    onClick={handleOpenStory}
                  />
                ))}
              </div>
            </section>
          </div>
        )}

        {activeTab === "search" && (
          <SearchCasesView
            savedCases={cases}
            onImportCase={handleAddCase}
            onSelectCase={setSelectedCase}
          />
        )}

        {activeTab === "cases" && (
          <MyCasesView
            cases={cases}
            onSelectCase={setSelectedCase}
            onAddCase={() => setShowAddModal(true)}
          />
        )}

        {activeTab === "calendar" && (
          <CaseCalendarView
            cases={cases}
            onSelectCase={setSelectedCase}
            onAddDate={() => setShowAddModal(true)}
          />
        )}

        {activeTab === "news" && (
          <CourtNewsView
            news={news}
            onReadStory={handleOpenStory}
            onMarkAllRead={() =>
              setNews((prev) => prev.map((n) => ({ ...n, unread: false })))
            }
          />
        )}

        {activeTab === "profile" && (
          <ProfileSettingsView
            lawyerName={lawyerName}
            enrolmentNo={enrolmentNo}
            application={application}
            onApplicationUpdated={(updated) => {
              setApplication(updated);
              setSessionName(updated.fullName);
            }}
            onSignOut={handleSignOut}
          />
        )}
      </main>

      {activeTab === "dashboard" && popupOpen && currentPopupNews && (
        <NewsPopup
          item={currentPopupNews}
          index={popupIndex % news.length}
          total={news.length}
          onReadStory={handleOpenStory}
          onPrev={() => setPopupIndex((i) => (i - 1 + news.length) % news.length)}
          onNext={() => setPopupIndex((i) => (i + 1) % news.length)}
          onClose={() => setPopupOpen(false)}
          onPauseChange={setPopupPaused}
        />
      )}

      {showAddModal && (
        <AddCaseModal
          onClose={() => setShowAddModal(false)}
          onAdd={handleAddCase}
        />
      )}

      {activeSelectedCase && (
        <CaseDetailModal
          item={activeSelectedCase}
          onClose={() => setSelectedCase(null)}
          onResolveMismatch={handleResolveMismatch}
          onRetrySync={handleRetrySync}
          onUpdateCase={handleUpdateCase}
        />
      )}

      {selectedStory && (
        <NewsStoryModal
          item={selectedStory}
          onClose={() => setSelectedStory(null)}
        />
      )}
    </div>
  );
};
