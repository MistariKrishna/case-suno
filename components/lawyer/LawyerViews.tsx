"use client";

import React, { useMemo, useState } from "react";
import { Check, Search } from "lucide-react";
import { useLanguage } from "../../context/LanguageContext";
import {
  LAWYER_I18N,
  MONTHS_FULL_BY_LANG,
  MONTHS_SHORT_BY_LANG,
  WEEKDAYS_SHORT_BY_LANG,
  formatLocalizedRelativeLabel,
  formatLocalizedShortDate,
  formatLocalizedWeekdayHeading,
} from "../../lib/lawyerI18n";
import {
  ANCHOR_TODAY_ISO,
  dateToIso,
  formatDisplayDate,
  formatShortDate,
  isTodayIso,
  isUpcomingIso,
  normalizeToIso,
  relativeLabelFromIso,
  toLocalDate,
} from "../../lib/lawyerDates";
import {
  INITIAL_MONTH_HEARINGS,
  SEARCHABLE_ECORTS_RECORDS,
  type CalendarHearing,
  type CalendarHearingKind,
  type CourtNewsItem,
  type LawyerCase,
} from "../../lib/lawyerPanelData";
import { CaseRow, PillButton, StatusBadge } from "./DashboardPrimitives";
import { NewsSection } from "./NewsSection";
export { ProfileSettingsView } from "./ProfileSettingsView";

/* =====================================================================
   Search Cases View
===================================================================== */
export const SearchCasesView: React.FC<{
  savedCases: LawyerCase[];
  onImportCase: (c: LawyerCase) => void;
  onSelectCase: (c: LawyerCase) => void;
}> = ({ savedCases, onImportCase, onSelectCase }) => {
  const { language } = useLanguage();
  const copy = LAWYER_I18N[language];
  const s = copy.search;
  const [query, setQuery] = useState("");
  const [courtFilter, setCourtFilter] = useState("All");

  const q = query.trim().toLowerCase();
  const savedMatch = useMemo(
    () =>
      savedCases.filter(
        (c) =>
          (courtFilter === "All" || c.court.includes(courtFilter)) &&
          (!q ||
            c.title.toLowerCase().includes(q) ||
            c.caseNumber.toLowerCase().includes(q) ||
            c.court.toLowerCase().includes(q)),
      ),
    [savedCases, q, courtFilter],
  );

  const ecourtsMatch = useMemo(
    () =>
      SEARCHABLE_ECORTS_RECORDS.filter(
        (r) =>
          (courtFilter === "All" || r.court.includes(courtFilter)) &&
          (!q ||
            r.title.toLowerCase().includes(q) ||
            r.caseNumber.toLowerCase().includes(q) ||
            r.court.toLowerCase().includes(q)),
      ),
    [q, courtFilter],
  );

  const savedNumbers = useMemo(
    () => new Set(savedCases.map((c) => c.caseNumber.toLowerCase())),
    [savedCases],
  );

  return (
    <div className="flex flex-col gap-3.5 sm:gap-[16px]">
      <div className="flex flex-wrap items-end justify-between gap-3 sm:gap-4 pb-[4px] sm:pb-[8px]">
        <div>
          <h1 className="font-serif text-[28px] sm:text-[36px] lg:text-[44px] font-semibold leading-[1.08] tracking-[-0.44px] text-[#1E1D1A]">
            {s.title}
          </h1>
          <p className="mt-1 sm:mt-[6px] text-[13.5px] sm:text-[15px] leading-[1.45] text-[#6B655B]">
            {s.subtitle}
          </p>
        </div>
      </div>

      <div className="bg-[#FDFCFB] border border-[#E8E4DB] rounded-[14px] sm:rounded-[16px] p-3.5 sm:p-[20px] flex flex-col gap-2.5 sm:gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-[#6B655B]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={s.placeholder}
            className="w-full rounded-full border border-[#E8E4DB] bg-[#FAF9F6] py-2 sm:py-2.5 pl-10 pr-4 text-[13.5px] sm:text-[14px] text-[#1E1D1A] outline-none focus:border-[#1F5C50] focus:bg-white"
          />
        </div>
        <select
          value={courtFilter}
          onChange={(e) => setCourtFilter(e.target.value)}
          className="w-full sm:w-auto rounded-full border border-[#E8E4DB] bg-[#FAF9F6] px-4 py-2 sm:py-2.5 text-[13.5px] sm:text-[14px] text-[#1E1D1A] outline-none focus:border-[#1F5C50]"
        >
          <option value="All">{s.allCourts}</option>
          <option value="Gujarat">{s.courtGujaratHc}</option>
          <option value="Ahmedabad">{s.courtAhmedabad}</option>
          <option value="Surat">{s.courtSurat}</option>
          <option value="Vadodara">{s.courtVadodara}</option>
          <option value="Rajkot">{s.courtRajkot}</option>
        </select>
      </div>

      <div className="bg-[#FDFCFB] border border-[#E8E4DB] rounded-[14px] sm:rounded-[16px] p-4 sm:p-[20px]">
        <div className="flex items-center justify-between pb-2">
          <p className="font-sans text-[15px] sm:text-[16px] font-semibold text-[#1E1D1A]">
            {s.inSavedDiary(savedMatch.length)}
          </p>
        </div>
        {savedMatch.length === 0 ? (
          <p className="py-6 text-center text-[13.5px] sm:text-[14px] text-[#6B655B]">
            {s.noSavedMatch}
          </p>
        ) : (
          <div className="divide-y divide-[#E8E4DB]">
            {savedMatch.map((c) => (
              <CaseRow key={c.id} item={c} onClick={onSelectCase} />
            ))}
          </div>
        )}
      </div>

      <div className="bg-[#FDFCFB] border border-[#E8E4DB] rounded-[14px] sm:rounded-[16px] p-4 sm:p-[20px]">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
          <p className="font-sans text-[15px] sm:text-[16px] font-semibold text-[#1E1D1A]">
            {s.ecourtsMatches}
          </p>
          <StatusBadge label={s.liveSyncReady} tone="green" />
        </div>
        <div className="divide-y divide-[#E8E4DB]">
          {ecourtsMatch.map((r) => {
            const alreadySaved = savedNumbers.has(r.caseNumber.toLowerCase());
            const rIso = normalizeToIso(r.nextDate);
            return (
              <div
                key={r.id}
                className="flex flex-wrap items-center justify-between gap-4 px-[8px] py-[12px]"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-[14px] font-semibold text-[#1E1D1A] truncate">{r.title}</p>
                  <p className="text-[13px] text-[#6B655B] truncate">
                    {r.caseNumber} · {r.court} · {r.courtroom}
                  </p>
                  <p className="mt-1 text-[12px] text-[#6B655B]">
                    {s.nextPrefix} {formatLocalizedShortDate(rIso, language)} (
                    {formatLocalizedRelativeLabel(rIso, language)}) · {r.stage}
                  </p>
                </div>
                {alreadySaved ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#E6EFEC] px-3 py-1.5 text-[12px] font-semibold text-[#1F5C50]">
                    <Check className="size-3.5" /> {s.saved}
                  </span>
                ) : (
                  <PillButton
                    label={s.addToMyCases}
                    size="Small"
                    variant="Secondary"
                    onClick={() => {
                      const dateIso = normalizeToIso(r.nextDate);
                      const disp = formatDisplayDate(dateIso);
                      onImportCase({
                        id: `case-${r.id}-${Date.now()}`,
                        title: r.title,
                        shortName: r.title.split(/\s+/)[0],
                        caseNumber: r.caseNumber,
                        court: r.court,
                        courtroom: r.courtroom,
                        subtitle: `${r.caseNumber} · ${r.court} · ${r.courtroom}`,
                        dateIso,
                        dateLabel: formatShortDate(dateIso),
                        relativeLabel: relativeLabelFromIso(dateIso),
                        dayOfMonth: toLocalDate(dateIso).getDate(),
                        time: "10:30 AM",
                        status: "api",
                        badgeLabel: "API date",
                        isToday: isTodayIso(dateIso),
                        isUpcoming: isUpcomingIso(dateIso),
                        stage: r.stage,
                        courtDate: disp,
                        diaryDate: disp,
                      });
                    }}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* =====================================================================
   My Cases View
===================================================================== */
export const MyCasesView: React.FC<{
  cases: LawyerCase[];
  onSelectCase: (c: LawyerCase) => void;
  onAddCase: () => void;
}> = ({ cases, onSelectCase, onAddCase }) => {
  const { language } = useLanguage();
  const mc = LAWYER_I18N[language].myCases;
  const [filter, setFilter] = useState<"all" | "today" | "attention" | "api" | "manual">("all");

  const filtered = useMemo(() => {
    switch (filter) {
      case "today":
        return cases.filter((c) => c.isToday);
      case "attention":
        return cases.filter((c) => c.needsAttention);
      case "api":
        return cases.filter((c) => c.status === "api");
      case "manual":
        return cases.filter((c) => c.status === "manual");
      default:
        return cases;
    }
  }, [cases, filter]);

  const tabs: { id: typeof filter; label: string }[] = [
    { id: "all", label: mc.tabAll(cases.length) },
    { id: "today", label: mc.tabToday(cases.filter((c) => c.isToday).length) },
    { id: "attention", label: mc.tabAttention(cases.filter((c) => c.needsAttention).length) },
    { id: "api", label: mc.tabApi },
    { id: "manual", label: mc.tabManual },
  ];

  return (
    <div className="flex flex-col gap-3.5 sm:gap-[16px]">
      <div className="flex flex-wrap items-end justify-between gap-3 sm:gap-4 pb-[4px] sm:pb-[8px]">
        <div>
          <h1 className="font-serif text-[28px] sm:text-[36px] lg:text-[44px] font-semibold leading-[1.08] tracking-[-0.44px] text-[#1E1D1A]">
            {mc.title}
          </h1>
          <p className="mt-1 sm:mt-[6px] text-[13.5px] sm:text-[15px] leading-[1.45] text-[#6B655B]">
            {mc.subtitle(cases.length)}
          </p>
        </div>
        <PillButton label={mc.addCase} variant="Primary" onClick={onAddCase} />
      </div>

      <div className="flex flex-wrap gap-1.5 sm:gap-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setFilter(t.id)}
            className={`rounded-full px-3 py-1.5 sm:px-4 text-[12px] sm:text-[13px] font-medium transition-colors cursor-pointer ${
              filter === t.id
                ? "bg-[#1E1D1A] text-white"
                : "border border-[#E8E4DB] bg-[#FDFCFB] text-[#6B655B] hover:text-[#1E1D1A]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="bg-[#FDFCFB] border border-[#E8E4DB] rounded-[14px] sm:rounded-[16px] p-4 sm:p-[20px]">
        <div className="divide-y divide-[#E8E4DB]">
          {filtered.map((c) => (
            <CaseRow
              key={c.id}
              item={c}
              variant={c.needsAttention && filter === "attention" ? "attention" : "default"}
              onClick={onSelectCase}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

/* =====================================================================
   Case Calendar View
===================================================================== */
const HEARING_BADGE_CLASSES: Record<CalendarHearingKind, string> = {
  verified: "bg-[#E6EFEC] text-[#1F5C50]",
  manual: "bg-[#F6EEDC] text-[#8A6420]",
  pending: "bg-[#F0ECE4] text-[#5C564C]",
  mismatch: "bg-[#F8E9E5] text-[#A33A2C]",
};

function buildMonthGrid(year: number, monthIndex: number) {
  const firstDay = new Date(year, monthIndex, 1);
  // Monday = 0, Tuesday = 1, ..., Sunday = 6
  const startOffset = (firstDay.getDay() + 6) % 7;
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const prevMonthDate = new Date(year, monthIndex, 0);
  const daysInPrevMonth = prevMonthDate.getDate();

  const totalCells = Math.ceil((startOffset + daysInMonth) / 7) * 7;
  const cells: {
    dateKey: string;
    day: number;
    inMonth: boolean;
    year: number;
    monthIndex: number;
  }[] = [];

  for (let i = 0; i < totalCells; i++) {
    if (i < startOffset) {
      const d = daysInPrevMonth - startOffset + i + 1;
      const prev = new Date(year, monthIndex - 1, d);
      cells.push({
        dateKey: dateToIso(prev),
        day: d,
        inMonth: false,
        year: prev.getFullYear(),
        monthIndex: prev.getMonth(),
      });
    } else if (i < startOffset + daysInMonth) {
      const d = i - startOffset + 1;
      cells.push({
        dateKey: dateToIso(new Date(year, monthIndex, d)),
        day: d,
        inMonth: true,
        year,
        monthIndex,
      });
    } else {
      const d = i - (startOffset + daysInMonth) + 1;
      const next = new Date(year, monthIndex + 1, d);
      cells.push({
        dateKey: dateToIso(next),
        day: d,
        inMonth: false,
        year: next.getFullYear(),
        monthIndex: next.getMonth(),
      });
    }
  }

  return cells;
}

export const CaseCalendarView: React.FC<{
  cases: LawyerCase[];
  onSelectCase: (c: LawyerCase) => void;
  onAddDate?: () => void;
}> = ({ cases, onSelectCase, onAddDate }) => {
  const { language } = useLanguage();
  const cal = LAWYER_I18N[language].calendar;
  const [viewMonth, setViewMonth] = useState<{ year: number; monthIndex: number }>({
    year: 2026,
    monthIndex: 11, // December 2026
  });
  const [selectedDateKey, setSelectedDateKey] = useState<string>("2026-12-01");
  const [kindFilter, setKindFilter] = useState<"all" | "verified" | "manual" | "mismatch">("all");

  // Single unified hearing list: active cases (using live `dateIso`) + supplemental chamber hearings.
  const allHearings = useMemo<CalendarHearing[]>(() => {
    const activeCases = cases.filter((c) => !c.disposed);
    const caseIds = new Set(cases.map((c) => c.id));
    const caseNumbers = new Set(cases.map((c) => c.caseNumber.toLowerCase()));

    const fromCases: CalendarHearing[] = activeCases.map((c) => ({
      id: `cal-case-${c.id}`,
      dateKey: normalizeToIso(c.dateIso || c.dateLabel),
      title: c.title,
      caseNumber: c.caseNumber,
      court: c.court,
      courtroom: c.courtroom || "Court 1",
      time: c.time || "10:30 AM",
      kind: c.status === "mismatch" ? "mismatch" : c.status === "manual" ? "manual" : "verified",
      caseId: c.id,
    }));

    const extraChamber = INITIAL_MONTH_HEARINGS.filter(
      (h) =>
        !caseIds.has(h.id) &&
        (!h.caseId || !caseIds.has(h.caseId)) &&
        !caseNumbers.has(h.caseNumber.toLowerCase()),
    );

    return [...fromCases, ...extraChamber];
  }, [cases]);

  const filteredHearings = useMemo(() => {
    if (kindFilter === "all") return allHearings;
    if (kindFilter === "manual") {
      return allHearings.filter((h) => h.kind === "manual" || h.kind === "pending");
    }
    return allHearings.filter((h) => h.kind === kindFilter);
  }, [allHearings, kindFilter]);

  const hearingsByDate = useMemo(() => {
    const map = new Map<string, CalendarHearing[]>();
    filteredHearings.forEach((h) => {
      const list = map.get(h.dateKey) ?? [];
      list.push(h);
      map.set(h.dateKey, list);
    });
    return map;
  }, [filteredHearings]);

  const cells = useMemo(
    () => buildMonthGrid(viewMonth.year, viewMonth.monthIndex),
    [viewMonth.year, viewMonth.monthIndex],
  );

  const prevMonthDate = new Date(viewMonth.year, viewMonth.monthIndex - 1, 1);
  const nextMonthDate = new Date(viewMonth.year, viewMonth.monthIndex + 1, 1);
  const prevLabel = MONTHS_SHORT_BY_LANG[language][prevMonthDate.getMonth()];
  const nextLabel = MONTHS_SHORT_BY_LANG[language][nextMonthDate.getMonth()];

  const shiftMonth = (delta: number) => {
    const next = new Date(viewMonth.year, viewMonth.monthIndex + delta, 1);
    setViewMonth({ year: next.getFullYear(), monthIndex: next.getMonth() });
    setSelectedDateKey(dateToIso(next));
  };

  const jumpToToday = () => {
    const today = toLocalDate(ANCHOR_TODAY_ISO);
    setViewMonth({ year: today.getFullYear(), monthIndex: today.getMonth() });
    setSelectedDateKey(ANCHOR_TODAY_ISO);
  };

  const selectedHearings = hearingsByDate.get(selectedDateKey) ?? [];
  const monthPrefix = `${viewMonth.year}-${String(viewMonth.monthIndex + 1).padStart(2, "0")}`;
  const datesThisMonthCount = allHearings.filter((h) => h.dateKey.startsWith(monthPrefix)).length;
  const mismatchCount = allHearings.filter((h) => h.kind === "mismatch").length;

  const badgeLabels: Record<CalendarHearingKind, string> = {
    verified: cal.badgeVerified,
    manual: cal.badgeManual,
    pending: cal.badgePending,
    mismatch: cal.badgeMismatch,
  };

  const handleOpenHearing = (h: CalendarHearing) => {
    const existing =
      (h.caseId ? cases.find((c) => c.id === h.caseId) : undefined) ??
      cases.find((c) => c.id === h.id);
    if (existing) {
      onSelectCase(existing);
      return;
    }
    const dt = toLocalDate(h.dateKey);
    const fullDisp = formatDisplayDate(h.dateKey);
    onSelectCase({
      id: h.id,
      title: h.title,
      shortName: h.title.split(/\s+/)[0] || "Case",
      caseNumber: h.caseNumber,
      court: h.court,
      courtroom: h.courtroom,
      subtitle: `${h.caseNumber} · ${h.court} · ${h.courtroom}`,
      dateIso: h.dateKey,
      dateLabel: formatShortDate(h.dateKey),
      relativeLabel: relativeLabelFromIso(h.dateKey),
      dayOfMonth: dt.getDate(),
      time: h.time,
      status: h.kind === "mismatch" ? "mismatch" : h.kind === "manual" || h.kind === "pending" ? "manual" : "api",
      badgeLabel:
        h.kind === "verified"
          ? "API date"
          : h.kind === "mismatch"
            ? "Date mismatch"
            : "Manual – awaiting verification",
      isToday: isTodayIso(h.dateKey),
      isUpcoming: isUpcomingIso(h.dateKey),
      stage: `Listed at ${h.time}`,
      courtDate: fullDisp,
      diaryDate: fullDisp,
    });
  };

  return (
    <div className="flex flex-col gap-3.5 sm:gap-[16px]">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-3 sm:gap-4">
        <div className="flex flex-col gap-[4px]">
          <h1 className="font-serif text-[28px] sm:text-[36px] lg:text-[44px] font-semibold leading-[1.08] tracking-[-0.44px] text-[#1E1D1A]">
            {cal.title}
          </h1>
          <p className="font-sans text-[13.5px] sm:text-[15px] leading-[1.45] text-[#6B655B]">
            {cal.subtitle(allHearings.length)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 sm:gap-[8px] w-full sm:w-auto">
          <button
            type="button"
            onClick={jumpToToday}
            className="inline-flex items-center rounded-full border border-[#E8E4DB] bg-[#FDFCFB] px-2.5 py-1 sm:px-3 sm:py-1.5 text-[12px] sm:text-[12.5px] font-medium text-[#1F5C50] transition-colors hover:bg-[#E6EFEC] cursor-pointer"
          >
            {cal.today}
          </button>
          <button
            type="button"
            onClick={() => shiftMonth(-1)}
            className="inline-flex items-center gap-1 rounded-full border border-[#E8E4DB] bg-[#FDFCFB] px-2.5 py-1 sm:px-3.5 sm:py-1.5 text-[12px] sm:text-[13px] font-medium text-[#1E1D1A] transition-colors hover:bg-[#F5F2EB] cursor-pointer"
          >
            ‹ {prevLabel}
          </button>
          <span className="px-1.5 sm:px-2 font-serif text-[17px] sm:text-[22px] font-semibold leading-none text-[#1E1D1A]">
            {MONTHS_FULL_BY_LANG[language][viewMonth.monthIndex]} {viewMonth.year}
          </span>
          <button
            type="button"
            onClick={() => shiftMonth(1)}
            className="inline-flex items-center gap-1 rounded-full border border-[#E8E4DB] bg-[#FDFCFB] px-2.5 py-1 sm:px-3.5 sm:py-1.5 text-[12px] sm:text-[13px] font-medium text-[#1E1D1A] transition-colors hover:bg-[#F5F2EB] cursor-pointer"
          >
            {nextLabel} ›
          </button>
          {onAddDate && (
            <PillButton
              label={cal.addDate}
              size="Small"
              variant="Primary"
              onClick={onAddDate}
              className="ml-auto sm:ml-1"
            />
          )}
        </div>
      </div>

      {/* Legend / Filter Pills */}
      <div className="flex flex-wrap items-center gap-1.5 sm:gap-[8px]">
        {(
          [
            { id: "verified", label: cal.legendVerified, classes: "bg-[#E6EFEC] text-[#1F5C50] ring-[#1F5C50]/30" },
            { id: "manual", label: cal.legendManual, classes: "bg-[#F6EEDC] text-[#8A6420] ring-[#8A6420]/30" },
            { id: "mismatch", label: cal.legendMismatch, classes: "bg-[#F8E9E5] text-[#A33A2C] ring-[#A33A2C]/30" },
          ] as const
        ).map((pill) => {
          const active = kindFilter === pill.id;
          return (
            <button
              key={pill.id}
              type="button"
              onClick={() => setKindFilter((cur) => (cur === pill.id ? "all" : pill.id))}
              aria-pressed={active}
              className={`rounded-full px-2.5 py-1 sm:px-3 text-[11.5px] sm:text-[12px] font-semibold transition-all cursor-pointer ${pill.classes} ${
                active ? "ring-2" : "hover:opacity-85"
              }`}
            >
              {pill.label}
            </button>
          );
        })}
        {kindFilter !== "all" && (
          <button
            type="button"
            onClick={() => setKindFilter("all")}
            className="px-2 py-1 text-[12px] font-medium text-[#6B655B] hover:text-[#1E1D1A] cursor-pointer"
          >
            {cal.showAll}
          </button>
        )}
      </div>

      {/* 2-Column Main Calendar + Details */}
      <div className="grid grid-cols-1 items-start gap-3.5 sm:gap-[16px] lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_360px]">
        {/* Left: Month grid */}
        <section className="rounded-[14px] sm:rounded-[16px] border border-[#E8E4DB] bg-[#FDFCFB] p-2.5 sm:p-[20px]">
          <div className="grid grid-cols-7 gap-1 sm:gap-[8px] pb-1.5 sm:pb-[8px]">
            {WEEKDAYS_SHORT_BY_LANG[language].map((w) => (
              <div
                key={w}
                className="text-center sm:text-left sm:pl-[6px] font-sans text-[11px] sm:text-[12px] font-medium text-[#6B655B]"
              >
                {w}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1 sm:gap-[8px]">
            {cells.map((cell) => {
              const dayHearings = hearingsByDate.get(cell.dateKey) ?? [];
              const count = dayHearings.length;
              const isSelected = selectedDateKey === cell.dateKey;
              const isToday = cell.dateKey === ANCHOR_TODAY_ISO;
              const hasMismatch = dayHearings.some((h) => h.kind === "mismatch");
              const hasOnlyManual =
                count > 0 &&
                !hasMismatch &&
                dayHearings.every((h) => h.kind === "manual" || h.kind === "pending");

              const countColor = hasMismatch
                ? "text-[#A33A2C]"
                : hasOnlyManual
                  ? "text-[#8A6420]"
                  : "text-[#1F5C50]";

              const dotColor = hasMismatch
                ? "bg-[#A33A2C]"
                : hasOnlyManual
                  ? "bg-[#8A6420]"
                  : "bg-[#1F5C50]";

              return (
                <button
                  key={cell.dateKey}
                  type="button"
                  onClick={() => {
                    if (!cell.inMonth) {
                      setViewMonth({ year: cell.year, monthIndex: cell.monthIndex });
                    }
                    setSelectedDateKey(cell.dateKey);
                  }}
                  className={`flex min-h-[54px] sm:min-h-[86px] flex-col items-center sm:items-start justify-between rounded-[10px] sm:rounded-[12px] p-1 sm:p-[10px] text-center sm:text-left transition-all cursor-pointer min-w-0 ${
                    isSelected
                      ? "bg-[#1E1D1A] text-white shadow-sm"
                      : !cell.inMonth
                        ? "bg-[#FAF9F6]/50 text-[#B5AEA2] hover:bg-[#FAF9F6]"
                        : isToday
                          ? "border-[1.5px] border-[#1F5C50] bg-[#FAF9F6] hover:bg-[#F3F0E8]"
                          : "bg-[#FAF9F6] hover:bg-[#F3F0E8]"
                  }`}
                >
                  <span
                    className={`font-sans text-[13px] sm:text-[15px] font-semibold leading-none ${
                      isSelected
                        ? "text-white"
                        : !cell.inMonth
                          ? "text-[#B5AEA2]"
                          : "text-[#1E1D1A]"
                    }`}
                  >
                    {cell.day}
                  </span>

                  {count > 0 && (
                    <>
                      <span
                        className={`sm:hidden inline-flex items-center gap-1 rounded-full px-1.5 py-[1px] font-sans text-[10px] font-semibold leading-tight ${
                          isSelected
                            ? "bg-white text-[#1E1D1A]"
                            : `${countColor} bg-white/80`
                        }`}
                      >
                        <span className={`size-1.5 rounded-full ${isSelected ? "bg-[#1E1D1A]" : dotColor}`} />
                        {count}
                      </span>
                      <span
                        className={
                          isSelected
                            ? "hidden sm:inline-flex items-center rounded-full bg-white px-2 py-[2px] font-sans text-[11px] font-semibold leading-tight text-[#1E1D1A] whitespace-nowrap"
                            : `hidden sm:inline font-sans text-[11.5px] font-semibold leading-tight whitespace-nowrap ${countColor}`
                        }
                      >
                        {count} {count === 1 ? cal.hearingSingular : cal.hearingPlural}
                      </span>
                    </>
                  )}
                </button>
              );
            })}
          </div>
        </section>

        {/* Right: Selected day list + Sync status */}
        <div className="flex flex-col gap-3.5 sm:gap-[16px]">
          <section className="rounded-[14px] sm:rounded-[16px] border border-[#E8E4DB] bg-[#FDFCFB] p-4 sm:p-[20px]">
            <div className="flex items-center justify-between gap-2 pb-[12px]">
              <h2 className="font-sans text-[16px] font-semibold leading-[1.3] text-[#1E1D1A]">
                {formatLocalizedWeekdayHeading(selectedDateKey, language)}
              </h2>
              <span className="font-sans text-[13px] font-medium text-[#1F5C50]">
                {selectedHearings.length}{" "}
                {selectedHearings.length === 1 ? cal.hearingSingular : cal.hearingPlural}
              </span>
            </div>

            {selectedHearings.length === 0 ? (
              <p className="border-t border-[#E8E4DB] py-6 text-[13.5px] text-[#6B655B]">
                {cal.noHearingsForDate}
              </p>
            ) : (
              <div className="divide-y divide-[#E8E4DB] border-t border-[#E8E4DB]">
                {selectedHearings.map((h) => (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => handleOpenHearing(h)}
                    className="flex w-full items-start justify-between gap-3 py-[12px] text-left transition-colors hover:bg-[#FAF9F6] rounded-md px-1 -mx-1 cursor-pointer"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-sans text-[14px] font-semibold leading-[1.35] text-[#1E1D1A]">
                        {h.title}
                      </p>
                      <p className="mt-0.5 truncate font-sans text-[12.5px] leading-[1.4] text-[#6B655B]">
                        {h.caseNumber} · {h.court}
                      </p>
                      <span
                        className={`mt-2 inline-flex items-center rounded-full px-2 py-[2px] font-sans text-[11px] font-semibold leading-[1.3] ${HEARING_BADGE_CLASSES[h.kind]}`}
                      >
                        {badgeLabels[h.kind]}
                      </span>
                    </div>
                    <div className="shrink-0 text-right whitespace-nowrap">
                      <p className="font-sans text-[13px] font-semibold text-[#1E1D1A]">
                        {h.time}
                      </p>
                      <p className="mt-0.5 font-sans text-[12px] text-[#6B655B]">
                        {h.courtroom}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </section>

          <section className="rounded-[16px] border border-[#E8E4DB] bg-[#FDFCFB] p-[20px]">
            <h2 className="font-sans text-[16px] font-semibold leading-[1.3] text-[#1E1D1A]">
              {cal.syncStatus}
            </h2>
            <dl className="mt-[12px] space-y-[8px] text-[13px]">
              <div className="flex items-center justify-between gap-2">
                <dt className="text-[#6B655B]">{cal.lastRefresh}</dt>
                <dd className="font-semibold text-[#1E1D1A]">{cal.lastRefreshValue}</dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-[#6B655B]">{cal.datesCheckedMonth}</dt>
                <dd className="font-semibold tabular-nums text-[#1E1D1A]">{datesThisMonthCount}</dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-[#6B655B]">{cal.mismatchesReview}</dt>
                <dd className="font-semibold tabular-nums text-[#1E1D1A]">
                  {mismatchCount}
                </dd>
              </div>
            </dl>
            <p className="mt-[12px] border-t border-[#E8E4DB] pt-[12px] font-sans text-[12px] leading-[1.45] text-[#6B655B]">
              {cal.syncNote}
            </p>
          </section>
        </div>
      </div>
    </div>
  );
};

/* =====================================================================
   Court News View
===================================================================== */
export const CourtNewsView: React.FC<{
  news: CourtNewsItem[];
  onReadStory: (item: CourtNewsItem) => void;
  onMarkAllRead: () => void;
}> = ({ news, onReadStory, onMarkAllRead }) => (
  <NewsSection
    demoCirculars={news}
    onReadDemoStory={onReadStory}
    onMarkAllDemoRead={onMarkAllRead}
  />
);
