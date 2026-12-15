import React from "react";

/**
 * Full-page skeleton matching the CASE SUNO Lawyer Panel layout
 * (mobile top bar / desktop 232px rail + dashboard cards).
 */
export const LawyerPanelSkeleton: React.FC = () => (
  <div
    aria-label="Loading Lawyer Panel"
    aria-busy="true"
    className="min-h-screen bg-[#FAF9F6] text-[#1E1D1A] flex flex-col lg:flex-row overflow-x-clip"
  >
    {/* Mobile header skeleton */}
    <header className="flex items-center justify-between border-b border-[#E8E4DB] bg-[#FAF9F6] px-3.5 py-2.5 sm:px-4 sm:py-3 lg:hidden animate-pulse">
      <div className="space-y-1.5">
        <div className="h-7 w-28 rounded-md bg-[#EAE5DB]" />
        <div className="h-3 w-20 rounded bg-[#EFECE4]" />
      </div>
      <div className="flex items-center gap-2">
        <div className="h-7 w-24 rounded-full bg-[#EFECE4]" />
        <div className="size-9 rounded-full border border-[#E8E4DB] bg-[#FDFCFB]" />
      </div>
    </header>

    {/* Desktop sidebar skeleton */}
    <aside className="hidden lg:flex lg:flex-col lg:w-[232px] lg:shrink-0 lg:sticky lg:top-0 lg:h-screen bg-[#FAF9F6] border-r border-[#E8E4DB] gap-[8px] pb-[16px] pt-[24px] px-[16px] animate-pulse">
      <div className="pb-[18px] pl-[4px] space-y-2">
        <div className="h-10 w-36 rounded-lg bg-[#EAE5DB]" />
        <div className="h-3.5 w-24 rounded bg-[#EFECE4]" />
      </div>
      <div className="space-y-2 w-full">
        <div className="h-[40px] w-full rounded-[99px] bg-[#E2DDD2]" />
        {Array.from({ length: 5 }, (_, i) => (
          <div key={i} className="h-[40px] w-full rounded-[99px] bg-[#EFECE4]" />
        ))}
      </div>
      <div className="flex-1 min-h-px w-full" />
      <div className="h-8 w-full rounded-full bg-[#EFECE4]" />
      <div className="border-t border-[#E8E4DB] pt-3 px-2 space-y-1.5">
        <div className="h-4 w-28 rounded bg-[#EAE5DB]" />
        <div className="h-3.5 w-24 rounded bg-[#EFECE4]" />
      </div>
    </aside>

    {/* Main dashboard skeleton */}
    <main className="flex-1 min-w-0 px-3.5 sm:px-8 lg:px-[48px] pt-4 sm:pt-[24px] lg:pt-[28px] pb-10 sm:pb-[56px] animate-pulse">
      <div className="flex flex-col gap-3.5 sm:gap-[16px]">
        {/* Header */}
        <div className="flex flex-wrap items-end justify-between gap-3 pb-[4px] sm:pb-[8px]">
          <div className="space-y-2">
            <div className="h-9 sm:h-11 w-56 sm:w-72 rounded-xl bg-[#EAE5DB]" />
            <div className="h-4 w-48 rounded bg-[#EFECE4]" />
          </div>
          <div className="flex items-center gap-2">
            <div className="h-10 w-40 rounded-full bg-[#EFECE4]" />
            <div className="h-10 w-32 rounded-full bg-[#E2DDD2]" />
          </div>
        </div>

        {/* 4 stat cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-[12px] w-full">
          {Array.from({ length: 4 }, (_, i) => (
            <div
              key={i}
              className="bg-[#FDFCFB] border border-[#E8E4DB] rounded-[14px] sm:rounded-[16px] px-3.5 py-3 sm:px-[18px] sm:py-[16px] space-y-2"
            >
              <div className="h-8 sm:h-9 w-12 rounded-lg bg-[#EAE5DB]" />
              <div className="h-3.5 w-24 rounded bg-[#EFECE4]" />
            </div>
          ))}
        </div>

        {/* Today's hearings & Needs attention */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5 sm:gap-[16px]">
          {Array.from({ length: 2 }, (_, col) => (
            <div
              key={col}
              className="bg-[#FDFCFB] border border-[#E8E4DB] rounded-[14px] sm:rounded-[16px] p-4 sm:p-[20px] space-y-4"
            >
              <div className="h-5 w-36 rounded bg-[#EAE5DB]" />
              {Array.from({ length: 2 }, (_, row) => (
                <div key={row} className="flex items-center justify-between gap-3 pt-2 border-t border-[#F0ECE4]">
                  <div className="space-y-2 flex-1">
                    <div className="h-4 w-3/4 rounded bg-[#EAE5DB]" />
                    <div className="h-3.5 w-1/2 rounded bg-[#EFECE4]" />
                    <div className="h-5 w-20 rounded-full bg-[#E6EFEC]" />
                  </div>
                  <div className="space-y-1.5 shrink-0 flex flex-col items-end">
                    <div className="h-4 w-12 rounded bg-[#EAE5DB]" />
                    <div className="h-3 w-10 rounded bg-[#EFECE4]" />
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>

        {/* Upcoming card */}
        <div className="bg-[#FDFCFB] border border-[#E8E4DB] rounded-[14px] sm:rounded-[16px] p-4 sm:p-[20px] space-y-4">
          <div className="flex items-center justify-between">
            <div className="h-5 w-28 rounded bg-[#EAE5DB]" />
            <div className="h-4 w-20 rounded bg-[#EFECE4]" />
          </div>
          {Array.from({ length: 3 }, (_, row) => (
            <div key={row} className="flex items-center justify-between gap-3 pt-2 border-t border-[#F0ECE4]">
              <div className="space-y-2 flex-1">
                <div className="h-4 w-2/3 rounded bg-[#EAE5DB]" />
                <div className="h-3.5 w-1/2 rounded bg-[#EFECE4]" />
              </div>
              <div className="h-4 w-14 rounded bg-[#EAE5DB]" />
            </div>
          ))}
        </div>
      </div>
    </main>
  </div>
);
