"use client";

import React, { useState } from "react";
import { Menu, X } from "lucide-react";
import { useLanguage } from "../../context/LanguageContext";
import { LANG_OPTIONS, LAWYER_I18N } from "../../lib/lawyerI18n";
import type { NavTab } from "../../lib/lawyerPanelData";

interface NavItem {
  id: NavTab;
  icon: string;
}

const NAV_ITEMS: NavItem[] = [
  { id: "dashboard", icon: "/images/lawyer/icon-dashboard.svg" },
  { id: "search", icon: "/images/lawyer/icon-search.svg" },
  { id: "cases", icon: "/images/lawyer/icon-cases.svg" },
  { id: "calendar", icon: "/images/lawyer/icon-calendar.svg" },
  { id: "news", icon: "/images/lawyer/icon-news.svg" },
  { id: "profile", icon: "/images/lawyer/icon-profile.svg" },
];

interface SidebarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  lawyerName: string;
  enrolmentNo: string;
}

function BrandLogo({ panelTitle }: { panelTitle: string }) {
  return (
    <div className="flex flex-col items-start min-w-0">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/logo.png"
        alt="CASE SUNO"
        className="h-9 w-auto max-w-[140px] object-contain object-left sm:h-12 sm:max-w-[188px] lg:h-[60px]"
      />
      <p className="-mt-0.5 pl-[6px] sm:pl-[10px] font-sans font-normal leading-[1.35] text-[11.5px] sm:text-[13px] text-[#6B655B] truncate">
        {panelTitle}
      </p>
    </div>
  );
}

const LanguagePill: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { language, setLanguage } = useLanguage();
  const copy = LAWYER_I18N[language];

  return (
    <div
      role="group"
      aria-label={copy.brand.languageLabel}
      className={`inline-flex items-center gap-0.5 rounded-full border border-[#E8E4DB] bg-[#FDFCFB] p-[2px] sm:p-[3px] shrink-0 ${
        compact ? "" : "w-full justify-between"
      }`}
    >
      {LANG_OPTIONS.map((opt) => {
        const active = language === opt.code;
        return (
          <button
            key={opt.code}
            type="button"
            onClick={() => setLanguage(opt.code)}
            aria-pressed={active}
            title={opt.native}
            className={`rounded-full font-sans font-medium transition-colors cursor-pointer ${
              compact ? "px-2 py-1 text-[11px]" : "flex-1 px-2 py-1.5 text-[12px]"
            } ${
              active
                ? "bg-[#1E1D1A] text-white"
                : "text-[#6B655B] hover:bg-[#F2EFE9] hover:text-[#1E1D1A]"
            }`}
          >
            {compact ? opt.short : opt.label}
          </button>
        );
      })}
    </div>
  );
};

/**
 * Left navigation rail for the Lawyer Panel.
 * Matches the 232px desktop rail in Figma and adapts into a top bar + drawer on smaller screens.
 */
export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  lawyerName,
  enrolmentNo,
}) => {
  const { language } = useLanguage();
  const copy = LAWYER_I18N[language];
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSelect = (tab: NavTab) => {
    onSelectTab(tab);
    setMobileOpen(false);
  };

  const renderNavItems = () =>
    NAV_ITEMS.map((item) => {
      const isActive = activeTab === item.id;
      // icon-dashboard.svg is exported white for the dark active pill; the remaining icons are muted ink.
      const iconFilterClass =
        item.id === "dashboard"
          ? isActive
            ? ""
            : "brightness-0 opacity-60"
          : isActive
            ? "brightness-0 invert"
            : "";

      return (
        <button
          key={item.id}
          type="button"
          onClick={() => handleSelect(item.id)}
          aria-current={isActive ? "page" : undefined}
          className={`flex gap-[12px] h-[40px] items-center px-[14px] py-[10px] rounded-[99px] w-full text-left transition-colors cursor-pointer ${
            isActive
              ? "bg-[#1E1D1A] text-white"
              : "text-[#6B655B] hover:bg-[#F2EFE9] hover:text-[#1E1D1A]"
          }`}
        >
          <span className="relative shrink-0 size-[18px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={item.icon}
              alt=""
              width={18}
              height={18}
              className={`block size-full ${iconFilterClass}`}
            />
          </span>
          <span className="font-sans font-medium leading-[1.4] text-[14px] whitespace-nowrap truncate">
            {copy.nav[item.id]}
          </span>
        </button>
      );
    });

  return (
    <>
      {/* Mobile / tablet header */}
      <header className="sticky top-0 z-30 flex items-center justify-between gap-2 border-b border-[#E8E4DB] bg-[#FAF9F6]/95 backdrop-blur-sm px-3.5 py-2.5 sm:px-4 sm:py-3 lg:hidden">
        <button
          type="button"
          onClick={() => handleSelect("dashboard")}
          className="min-w-0 text-left cursor-pointer"
        >
          <BrandLogo panelTitle={copy.brand.panelTitle} />
        </button>
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <LanguagePill compact />
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? copy.brand.closeNav : copy.brand.openNav}
            className="inline-flex size-9 sm:size-10 items-center justify-center rounded-full border border-[#E8E4DB] bg-[#FDFCFB] text-[#1E1D1A] cursor-pointer"
          >
            {mobileOpen ? <X className="size-4 sm:size-5" /> : <Menu className="size-4 sm:size-5" />}
          </button>
        </div>
      </header>

      {/* Mobile slide-down drawer */}
      {mobileOpen && (
        <div className="sticky top-[57px] sm:top-[69px] z-30 border-b border-[#E8E4DB] bg-[#FAF9F6] px-3.5 py-3 shadow-md lg:hidden cs-slide-down">
          <nav className="flex flex-col gap-[4px]" aria-label={copy.brand.panelTitle}>
            {renderNavItems()}
          </nav>
          <div className="mt-3 border-t border-[#E8E4DB] px-[12px] pt-3 pb-1">
            <p className="font-sans font-semibold leading-[1.4] text-[14px] text-[#1E1D1A]">
              {copy.brand.advocatePrefix} {lawyerName}
            </p>
            <p className="font-sans font-normal leading-[1.45] text-[13px] text-[#6B655B]">
              {enrolmentNo}
            </p>
          </div>
        </div>
      )}

      {/* Desktop 232px sidebar */}
      <aside
        className="hidden lg:flex lg:flex-col lg:w-[232px] lg:shrink-0 lg:sticky lg:top-0 lg:h-screen bg-[#FAF9F6] border-r border-[#E8E4DB] gap-[4px] items-start pb-[16px] pt-[24px] px-[16px]"
        aria-label={copy.brand.panelTitle}
      >
        <button
          type="button"
          onClick={() => handleSelect("dashboard")}
          className="flex items-start pb-[18px] pl-[4px] shrink-0 text-left cursor-pointer"
        >
          <BrandLogo panelTitle={copy.brand.panelTitle} />
        </button>

        <nav className="flex flex-col gap-[4px] w-full" aria-label={copy.brand.panelTitle}>
          {renderNavItems()}
        </nav>

        <div className="flex-1 min-h-px w-full" />

        <div className="w-full pb-[8px]">
          <LanguagePill />
        </div>

        <button
          type="button"
          onClick={() => handleSelect("profile")}
          className="border-t border-[#E8E4DB] flex flex-col gap-[2px] items-start p-[12px] shrink-0 w-full text-left whitespace-nowrap hover:bg-[#F2EFE9]/60 rounded-b-lg transition-colors cursor-pointer"
        >
          <p className="font-sans font-semibold leading-[1.4] text-[14px] text-[#1E1D1A] truncate w-full">
            {copy.brand.advocatePrefix} {lawyerName}
          </p>
          <p className="font-sans font-normal leading-[1.45] text-[13px] text-[#6B655B]">
            {enrolmentNo}
          </p>
        </button>
      </aside>
    </>
  );
};
