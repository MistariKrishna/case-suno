"use client";

import Link from "next/link";
import React from "react";
import { UserCheck } from "lucide-react";
import { formatWhen, useApplications, useChangeRequests } from "@/lib/lawyerStore";
import { Card } from "./ui";
import { Avatar, StatusBadge } from "./verificationUi";

/**
 * Surfaces pending advocate registration requests directly inside the Admin Panel
 * (Dashboard overview and Lawyers page) so admins don't need a separate link.
 */
export function PendingLawyerRequestsCard({ compact = false }: { compact?: boolean }) {
  const { apps, ready } = useApplications();
  const { requests: changeRequests } = useChangeRequests();
  const pendingChanges = changeRequests.filter((r) => r.status === "pending");

  const pending = apps
    .filter((a) => a.status === "pending" || a.status === "more_docs")
    .sort((a, b) => +new Date(a.submittedAt) - +new Date(b.submittedAt));

  if (compact) {
    if (!ready || (pending.length === 0 && pendingChanges.length === 0)) return null;
    const pendingCount = apps.filter((a) => a.status === "pending").length;
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E8E4DB] bg-[#FDFCFB] px-5 py-3.5">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F6EEDC] text-[#8A6420]">
            <UserCheck className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[13.5px] font-semibold text-[#1E1D1A]">
              {pendingCount > 0
                ? `${pendingCount} registration request${pendingCount === 1 ? "" : "s"}`
                : `${pending.length} document follow-up`}
              {pendingChanges.length > 0
                ? ` · ${pendingChanges.length} profile change request${pendingChanges.length === 1 ? "" : "s"}`
                : ""}
            </p>
            <p className="text-[12px] text-[#6B655B]">
              Verify Sanad &amp; Bar Council roll details or review locked-field change requests.
            </p>
          </div>
        </div>
        <Link
          href="/admin/verification"
          className="inline-flex h-9 items-center rounded-full bg-[#1F1E1B] px-4 text-[12.5px] font-medium text-white transition-colors hover:bg-[#1F5C50]"
        >
          Review lawyer requests →
        </Link>
      </div>
    );
  }

  return (
    <Card
      title={`Lawyer verification & change requests${ready ? ` (${pending.length + pendingChanges.length})` : ""}`}
      icon={<UserCheck className="h-4 w-4 text-[#1F5C50]" />}
      bodyClassName="p-0"
      action={
        <Link href="/admin/verification" className="text-[12px] font-semibold text-[#1F5C50] hover:underline">
          Open queue
        </Link>
      }
    >
      <ul className="divide-y divide-[#F0ECE4]">
        {!ready &&
          Array.from({ length: 3 }, (_, idx) => (
            <li key={idx} className="flex items-center gap-3 px-5 py-3 animate-pulse">
              <div className="size-[34px] shrink-0 rounded-full bg-[#EAE5DB]" />
              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="h-3.5 w-44 rounded bg-[#EAE5DB]" />
                <div className="h-3 w-36 rounded bg-[#EFECE4]" />
              </div>
              <div className="h-5 w-16 rounded-full bg-[#EFECE4]" />
            </li>
          ))}
        {ready && pending.length === 0 && pendingChanges.length === 0 && (
          <li className="px-5 py-6 text-center text-[13px] text-[#8C8479]">
            No advocate applications or change requests awaiting review.
          </li>
        )}
        {ready &&
          pending.slice(0, 5).map((a) => (
            <li key={a.id}>
              <Link
                href={`/admin/verification/${a.id}`}
                className="flex items-center gap-3 px-5 py-3 transition-colors hover:bg-[#FAF9F6]"
              >
                <Avatar app={a} size={34} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13.5px] font-semibold text-[#1E1D1A]">
                    Adv. {a.fullName}{" "}
                    <span className="font-mono text-[11.5px] font-normal text-[#8C8479]">{a.enrolmentNo}</span>
                  </p>
                  <p className="truncate text-[12px] text-[#6B655B]">
                    {a.barCouncil} · {a.city} · {formatWhen(a.submittedAt)}
                  </p>
                </div>
                <StatusBadge status={a.status} />
              </Link>
            </li>
          ))}
        {ready &&
          pendingChanges.slice(0, 5).map((req) => (
            <li key={req.id}>
              <Link
                href="/admin/verification"
                className="flex items-center gap-3 px-5 py-3 transition-colors hover:bg-[#FAF9F6]"
              >
                <span className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-full bg-[#F6EEDC] text-[11px] font-semibold text-[#8A6420]">
                  CR
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13.5px] font-semibold text-[#1E1D1A]">
                    Adv. {req.lawyerName}{" "}
                    <span className="font-mono text-[11.5px] font-normal text-[#8C8479]">{req.enrolmentNo}</span>
                  </p>
                  <p className="truncate text-[12px] text-[#6B655B]">
                    Change request: {req.changes.map((c) => c.label).join(", ")} · {formatWhen(req.submittedAt)}
                  </p>
                </div>
                <span className="inline-flex shrink-0 items-center rounded-full border border-[#E5D3A7] bg-[#FBF4E4] px-2.5 py-0.5 text-[11px] font-medium text-[#8A6420]">
                  Change Request
                </span>
              </Link>
            </li>
          ))}
      </ul>
    </Card>
  );
}
