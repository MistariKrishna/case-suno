import React from "react";

/**
 * Route-level skeleton for the Admin Panel overview, requests, lawyers, and payments pages.
 */
export const AdminPanelSkeleton: React.FC = () => (
  <div
    aria-label="Loading Admin Panel"
    aria-busy="true"
    className="mx-auto max-w-[1300px] space-y-6 animate-pulse"
  >
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div className="space-y-2">
        <div className="h-8 w-52 rounded-xl bg-[#EAE5DB]" />
        <div className="h-3.5 w-64 rounded bg-[#EFECE4]" />
      </div>
      <div className="h-9 w-40 rounded-full bg-[#E2DDD2]" />
    </div>

    <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i} className="rounded-2xl border border-[#E8E4DB] bg-white p-5 space-y-3">
          <div className="flex items-start justify-between">
            <div className="h-3.5 w-20 rounded bg-[#EFECE4]" />
            <div className="size-9 rounded-xl bg-[#E6EFEC]" />
          </div>
          <div className="h-7 w-14 rounded-lg bg-[#EAE5DB]" />
        </div>
      ))}
    </div>

    <div className="overflow-hidden rounded-2xl border border-[#E8E4DB] bg-white">
      <div className="border-b border-[#F0ECE4] px-5 py-3.5 flex items-center justify-between">
        <div className="h-4 w-40 rounded bg-[#EAE5DB]" />
        <div className="h-4 w-16 rounded bg-[#EFECE4]" />
      </div>
      <div className="divide-y divide-[#F0ECE4]">
        {Array.from({ length: 5 }, (_, i) => (
          <div key={i} className="flex items-center justify-between gap-4 px-5 py-4">
            <div className="flex items-center gap-3 flex-1 min-w-0">
              <div className="size-9 shrink-0 rounded-full bg-[#EAE5DB]" />
              <div className="space-y-2 flex-1">
                <div className="h-4 w-48 rounded bg-[#EAE5DB]" />
                <div className="h-3 w-64 rounded bg-[#EFECE4]" />
              </div>
            </div>
            <div className="h-6 w-20 rounded-full bg-[#EFECE4]" />
          </div>
        ))}
      </div>
    </div>
  </div>
);

/**
 * Skeleton for the individual advocate verification review page (/admin/verification/[id]).
 */
export const VerificationReviewSkeleton: React.FC = () => (
  <div
    aria-label="Loading verification review"
    aria-busy="true"
    className="mx-auto max-w-[1300px] space-y-5 animate-pulse"
  >
    <div className="h-4 w-40 rounded bg-[#EFECE4]" />
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div className="flex items-center gap-3.5">
        <div className="size-12 rounded-full bg-[#EAE5DB]" />
        <div className="space-y-2">
          <div className="h-7 w-52 rounded-lg bg-[#EAE5DB]" />
          <div className="h-3.5 w-64 rounded bg-[#EFECE4]" />
        </div>
      </div>
      <div className="h-7 w-24 rounded-full bg-[#E6EFEC]" />
    </div>

    <div className="mt-6 grid gap-5 lg:grid-cols-[minmax(0,1fr)_400px]">
      <div className="space-y-5">
        <div className="rounded-2xl border border-[#E8E4DB] bg-[#FDFCFB] p-5 space-y-4">
          <div className="h-5 w-32 rounded bg-[#EAE5DB]" />
          <div className="h-[260px] w-full rounded-xl bg-[#EFECE4]" />
        </div>
        <div className="rounded-2xl border border-[#E8E4DB] bg-[#FDFCFB] p-5 space-y-3">
          <div className="h-5 w-44 rounded bg-[#EAE5DB]" />
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="h-10 w-full rounded-xl bg-[#FAF9F6]" />
          ))}
        </div>
      </div>
      <div className="rounded-2xl border border-[#E8E4DB] bg-[#FDFCFB] p-5 space-y-3 h-fit">
        <div className="h-5 w-28 rounded bg-[#EAE5DB]" />
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="flex justify-between gap-3 py-1.5">
            <div className="h-3.5 w-24 rounded bg-[#EFECE4]" />
            <div className="h-3.5 w-32 rounded bg-[#EAE5DB]" />
          </div>
        ))}
      </div>
    </div>
  </div>
);
