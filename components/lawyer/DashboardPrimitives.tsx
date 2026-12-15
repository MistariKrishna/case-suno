"use client";

import React from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight, X } from "lucide-react";
import { useLanguage } from "../../context/LanguageContext";
import {
  LAWYER_I18N,
  formatLocalizedRelativeLabel,
  formatLocalizedShortDate,
  localizedAttentionBadge,
  localizedAttentionReason,
  localizedCaseStatusBadge,
} from "../../lib/lawyerI18n";
import type { CalendarDay, CaseStatus, CourtNewsItem, LawyerCase } from "../../lib/lawyerPanelData";

interface PillButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  size?: "Default" | "Small";
  variant?: "Primary" | "Secondary";
}

export const PillButton: React.FC<PillButtonProps> = ({
  label,
  size = "Default",
  variant = "Primary",
  className = "",
  type = "button",
  ...rest
}) => {
  const isSmall = size === "Small";
  const isPrimary = variant === "Primary";

  const toneClasses = isPrimary
    ? "bg-[#1E1D1A] text-white hover:bg-[#312F2A]"
    : "bg-[#FDFCFB] border border-[#E8E4DB] text-[#1E1D1A] hover:bg-[#F5F2EB]";

  const sizeClasses = isSmall
    ? "px-[12px] py-[6px] text-[12.5px] sm:text-[13px]"
    : "px-[15px] py-[8px] text-[13px] sm:px-[20px] sm:py-[10px] sm:text-[14px]";

  return (
    <button
      type={type}
      className={`inline-flex gap-[6px] sm:gap-[8px] items-center justify-center rounded-[99px] font-sans font-medium leading-[1.35] whitespace-nowrap transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${toneClasses} ${sizeClasses} ${className}`}
      {...rest}
    >
      {label}
    </button>
  );
};

export type BadgeTone = "green" | "amber" | "red";

const BADGE_CLASSES: Record<BadgeTone, string> = {
  green: "bg-[#E6EFEC] text-[#1F5C50]",
  amber: "bg-[#F6EEDC] text-[#8A6420]",
  red: "bg-[#F8E9E5] text-[#A33A2C]",
};

export function toneForCaseStatus(status: CaseStatus): BadgeTone {
  if (status === "manual") return "amber";
  if (status === "mismatch" || status === "sync_failed") return "red";
  return "green";
}

export const StatusBadge: React.FC<{ label: string; tone?: BadgeTone }> = ({
  label,
  tone = "green",
}) => (
  <span
    className={`inline-flex max-w-full items-center truncate px-[8px] py-[2px] rounded-[99px] font-sans font-semibold leading-[1.3] text-[11.5px] sm:text-[12px] whitespace-nowrap shrink-0 ${BADGE_CLASSES[tone]}`}
  >
    {label}
  </span>
);

export const StatCard: React.FC<{
  value: string | number;
  label: string;
  alert?: boolean;
  onClick?: () => void;
}> = ({ value, label, alert = false, onClick }) => {
  const baseClass =
    "bg-[#FDFCFB] border border-[#E8E4DB] flex flex-col gap-[4px] items-start px-3.5 py-3 sm:px-[18px] sm:py-[16px] rounded-[14px] sm:rounded-[16px] w-full text-left";
  const interactiveClass = onClick
    ? "hover:border-[#D4CEC2] transition-colors cursor-pointer"
    : "";

  const content = (
    <>
      <p
        className={`font-serif font-semibold leading-[1.05] text-[30px] sm:text-[38px] tracking-[-0.38px] ${
          alert ? "text-[#A33A2C]" : "text-[#1E1D1A]"
        }`}
      >
        {value}
      </p>
      <p className="font-sans font-normal leading-[1.4] text-[12.5px] sm:text-[13px] text-[#6B655B]">
        {label}
      </p>
    </>
  );

  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={`${baseClass} ${interactiveClass}`}>
        {content}
      </button>
    );
  }

  return <div className={baseClass}>{content}</div>;
};

const CHIP_BAR_COLOR = {
  green: "bg-[#1F5C50]",
  amber: "bg-[#8A6420]",
  red: "bg-[#A33A2C]",
} as const;

export const DayCell: React.FC<{
  day: CalendarDay;
  selected?: boolean;
  onSelectDay?: (day: CalendarDay) => void;
  onSelectCase?: (caseId: string) => void;
}> = ({ day, selected = false, onSelectDay, onSelectCase }) => {
  const bgClass = day.isToday
    ? "bg-[#E6EFEC]"
    : selected
      ? "bg-[#F3F0E8] ring-1 ring-[#D7D1C4]"
      : "bg-[#FAF9F6]";

  return (
    <div
      onClick={() => onSelectDay?.(day)}
      role={onSelectDay ? "button" : undefined}
      tabIndex={onSelectDay ? 0 : undefined}
      onKeyDown={(e) => {
        if (onSelectDay && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          onSelectDay(day);
        }
      }}
      className={`${bgClass} flex flex-col gap-[4px] h-[112px] items-start min-w-0 px-[6px] py-[8px] rounded-[12px] transition-colors ${
        onSelectDay ? "cursor-pointer hover:ring-1 hover:ring-[#D7D1C4]" : ""
      }`}
    >
      <p className="font-sans font-normal leading-[1.45] text-[12px] text-[#6B655B] whitespace-nowrap">
        {day.weekday}
      </p>
      <p
        className={`font-serif font-semibold leading-[1.2] text-[22px] tracking-[-0.22px] whitespace-nowrap ${
          day.isWeekend ? "text-[#6B655B]" : "text-[#1E1D1A]"
        }`}
      >
        {day.day}
      </p>
      {day.chips.slice(0, 2).map((chip) => (
        <button
          key={`${day.day}-${chip.caseId}`}
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onSelectCase?.(chip.caseId);
          }}
          className="bg-[#FDFCFB] flex gap-[4px] items-center overflow-hidden pr-[4px] rounded-[5px] shrink-0 w-full text-left hover:bg-white cursor-pointer"
        >
          <span className={`${CHIP_BAR_COLOR[chip.tone]} h-[18px] shrink-0 w-[3px]`} />
          <span className="flex-1 min-w-0 font-sans font-normal leading-[1.45] text-[11px] text-[#1E1D1A] truncate">
            {chip.label}
          </span>
        </button>
      ))}
    </div>
  );
};

export const CaseRow: React.FC<{
  item: LawyerCase;
  variant?: "default" | "attention";
  onClick?: (item: LawyerCase) => void;
}> = ({ item, variant = "default", onClick }) => {
  const { language } = useLanguage();
  const isAttention = variant === "attention";
  const subtitle = isAttention && item.attentionReason
    ? (localizedAttentionReason(item.attentionReason, language) ?? item.attentionReason)
    : item.subtitle;
  const badgeLabel = isAttention && item.attentionBadgeLabel
    ? (localizedAttentionBadge(item.attentionBadgeLabel, language) ?? item.attentionBadgeLabel)
    : item.status === "api" || item.status === "manual" || item.status === "mismatch" || item.status === "sync_failed"
      ? localizedCaseStatusBadge(item.status, language)
      : item.badgeLabel;
  const badgeTone: BadgeTone = isAttention ? "red" : toneForCaseStatus(item.status);
  const dateLabel = item.dateIso ? formatLocalizedShortDate(item.dateIso, language) : item.dateLabel;
  const relativeLabel = item.dateIso ? formatLocalizedRelativeLabel(item.dateIso, language) : item.relativeLabel;

  return (
    <button
      type="button"
      onClick={() => onClick?.(item)}
      className="flex gap-3 sm:gap-[16px] items-start sm:items-center px-1.5 py-2.5 sm:px-[8px] sm:py-[12px] rounded-[8px] w-full text-left transition-colors hover:bg-[#FAF9F6] cursor-pointer"
    >
      <div className="flex flex-1 flex-col gap-[2px] items-start min-w-0">
        <p className="font-sans font-semibold leading-[1.38] text-[13.5px] sm:text-[14px] text-[#1E1D1A] line-clamp-2 sm:line-clamp-none sm:truncate w-full">
          {item.title}
        </p>
        <p className="font-sans font-normal leading-[1.4] text-[12.5px] sm:text-[13px] text-[#6B655B] truncate w-full">
          {subtitle}
        </p>
        <div className="flex items-start pt-[5px] sm:pt-[6px] max-w-full">
          <StatusBadge label={badgeLabel} tone={badgeTone} />
        </div>
      </div>

      <div className="flex flex-col gap-[2px] items-end shrink-0 whitespace-nowrap">
        <p className="font-sans font-semibold leading-[1.38] text-[13px] sm:text-[14px] text-[#1E1D1A]">
          {dateLabel}
        </p>
        <p className="font-sans font-normal leading-[1.4] text-[12px] sm:text-[13px] text-[#6B655B]">
          {relativeLabel}
        </p>
      </div>
    </button>
  );
};

export const NewsCard: React.FC<{
  item: CourtNewsItem;
  onClick?: (item: CourtNewsItem) => void;
}> = ({ item, onClick }) => (
  <button
    type="button"
    onClick={() => onClick?.(item)}
    className="bg-[#FDFCFB] border border-[#E8E4DB] flex flex-col gap-[8px] items-start p-[18px] rounded-[12px] h-full w-full text-left transition-colors hover:border-[#D4CEC2] cursor-pointer"
  >
    <div className="flex gap-[10px] items-center flex-wrap">
      <StatusBadge label={item.category} tone="green" />
      <span className="font-sans font-normal leading-[1.45] text-[13px] text-[#6B655B] whitespace-nowrap">
        {item.court}
      </span>
      {item.unread && (
        <span className="relative shrink-0 size-[8px]" aria-label="Unread">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/lawyer/unread.svg"
            alt=""
            width={8}
            height={8}
            className="block size-full"
          />
        </span>
      )}
    </div>
    <p className="font-serif font-semibold leading-[1.2] text-[22px] text-[#1E1D1A] tracking-[-0.22px] w-full">
      {item.title}
    </p>
    <p className="font-sans font-normal leading-[1.45] text-[14px] text-[#6B655B] w-full">
      {item.summary}
    </p>
    <p className="mt-auto font-sans font-normal leading-[1.45] text-[13px] text-[#6B655B] whitespace-nowrap">
      {item.footer}
    </p>
  </button>
);

export const NewsPopup: React.FC<{
  item: CourtNewsItem;
  index: number;
  total: number;
  onReadStory: (item: CourtNewsItem) => void;
  onPrev: () => void;
  onNext: () => void;
  onClose: () => void;
  onPauseChange?: (paused: boolean) => void;
}> = ({ item, index, total, onReadStory, onPrev, onNext, onClose, onPauseChange }) => {
  const { language } = useLanguage();
  const copy = LAWYER_I18N[language].newsPopup;
  return (
    <aside
      aria-label={copy.courtNewsLabel}
      onMouseEnter={() => onPauseChange?.(true)}
      onMouseLeave={() => onPauseChange?.(false)}
      className="hidden md:flex fixed bottom-5 right-5 z-30 w-[360px] max-w-[calc(100vw-40px)] flex-col gap-1.5 rounded-2xl border border-[#DDD7CB] bg-[#FDFCFB]/95 backdrop-blur-md px-3.5 py-2.5 shadow-[0_10px_28px_-6px_rgba(31,30,27,0.16)]"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1.5">
          <span className="size-1.5 shrink-0 rounded-full bg-[#1F5C50]" />
          <p className="truncate font-sans text-[11px] font-semibold tracking-[0.02em] text-[#1F5C50]">
            {copy.courtNewsLabel} · {item.category}
            {total > 1 ? ` · ${index + 1}/${total}` : ""}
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
            aria-label={copy.dismissAria}
            className="flex size-6 items-center justify-center rounded-full transition-colors hover:bg-[#EFECE4] hover:text-[#1E1D1A] cursor-pointer"
          >
            <X className="size-3.5" />
          </button>
        </div>
      </div>

      <button
        type="button"
        onClick={() => onReadStory(item)}
        className="group flex items-center justify-between gap-3 text-left cursor-pointer"
      >
        <div className="min-w-0 flex-1">
          <p className="font-sans text-[13px] font-semibold leading-[1.35] text-[#1E1D1A] line-clamp-2 transition-colors group-hover:text-[#1F5C50]">
            {item.title}
          </p>
          <p className="mt-0.5 truncate font-sans text-[11px] text-[#7D766A]">
            {item.popupMeta}
          </p>
        </div>
        <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[#1E1D1A] text-white transition-colors group-hover:bg-[#1F5C50]">
          <ArrowUpRight className="size-3.5" />
        </span>
      </button>
    </aside>
  );
};
