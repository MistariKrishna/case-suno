"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, FileText, RotateCcw, Search, Trash2 } from "lucide-react";
import {
  GENDER_LABEL,
  STATUS_LABEL,
  decideChangeRequest,
  deleteApplication,
  formatDate,
  formatSize,
  formatWhen,
  openDocMeta,
  resetDemoData,
  useApplications,
  useChangeRequests,
  type ApplicationStatus,
  type DocKind,
  type Gender,
  type LockedFieldKey,
} from "../../lib/lawyerStore";
import { Avatar, StatusBadge } from "./verificationUi";

const PAGE_SIZE = 6;
const TABS: ApplicationStatus[] = ["pending", "more_docs", "approved", "rejected"];
const DOC_SHORT: Record<DocKind, string> = { sanad: "Sanad", barId: "Bar ID", cop: "COP", other: "Other" };

const waitLabel = (iso?: string) => {
  if (!iso) return "—";
  const h = Math.max(0, Math.round((Date.now() - +new Date(iso)) / 3_600_000));
  return h < 24 ? `${h} h` : `${Math.round(h / 24)} d`;
};

function formatFieldVal(field: LockedFieldKey, val: string): string {
  if (field === "gender") return GENDER_LABEL[val as Gender] ?? val;
  if (field === "mobile") return `+91 ${val}`;
  if (field === "enrolmentDate") return formatDate(val);
  return val;
}

export const VerificationQueue: React.FC<{ reviewer?: string }> = ({ reviewer = "Admin" }) => {
  const { apps, ready } = useApplications();
  const { requests: changeRequests } = useChangeRequests();
  const [section, setSection] = useState<"registrations" | "changes">("registrations");
  const [tab, setTab] = useState<ApplicationStatus>("pending");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [remarksById, setRemarksById] = useState<Record<string, string>>({});
  const [changeErrorById, setChangeErrorById] = useState<Record<string, string>>({});
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const pendingChangesCount = changeRequests.filter((r) => r.status === "pending").length;

  const counts = useMemo(() => {
    const c: Record<ApplicationStatus, number> = { pending: 0, more_docs: 0, approved: 0, rejected: 0 };
    apps.forEach((a) => (c[a.status] += 1));
    return c;
  }, [apps]);

  const oldest = useMemo(
    () => apps.filter((a) => a.status === "pending").sort((a, b) => +new Date(a.submittedAt) - +new Date(b.submittedAt))[0],
    [apps],
  );

  const decidedToday = useMemo(
    () => apps.filter((a) => a.decidedAt && new Date(a.decidedAt).toDateString() === new Date().toDateString()).length,
    [apps],
  );

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return apps
      .filter((a) => a.status === tab)
      .filter(
        (a) =>
          !q ||
          [
            a.fullName,
            a.enrolmentNo,
            a.mobile,
            a.email,
            a.city,
            a.primaryCourt,
            a.barCouncil,
            a.reference,
            a.officeAddress,
            ...(a.practiceAreas ?? []),
          ]
            .filter(Boolean)
            .join(" ")
            .toLowerCase()
            .includes(q),
      )
      .sort((a, b) => (tab === "pending" ? +new Date(a.submittedAt) - +new Date(b.submittedAt) : +new Date(b.submittedAt) - +new Date(a.submittedAt)));
  }, [apps, tab, query]);

  const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const pageRows = rows.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  const stats: [string, string][] = [
    ["Awaiting review", String(counts.pending)],
    ["Oldest waiting", waitLabel(oldest?.submittedAt)],
    ["Decided today", String(decidedToday)],
    ["Total applications", String(apps.length)],
  ];

  return (
    <div className="mx-auto w-full max-w-[1300px]">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-medium tracking-tight text-[#171613]">Lawyer requests</h1>
          <p className="mt-1 max-w-[640px] text-[13px] text-[#6B655B]">
            Review new advocate applications against the Bar Council roll. Target: a decision within 24 hours.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            if (window.confirm("Reset demo data? This deletes every application you created while testing.")) resetDemoData();
          }}
          className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#D9D3C7] bg-white px-4 text-[12.5px] font-medium text-[#4A4742] hover:bg-[#F7F5EF] cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset demo data
        </button>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map(([label, value]) => (
          <div key={label} className="rounded-2xl border border-[#E8E4DB] bg-[#FDFCFB] p-4">
            <p className="text-[12.5px] text-[#8C8479]">{label}</p>
            {ready ? (
              <p className="mt-1 font-serif text-[2rem] font-semibold leading-none text-[#1E1D1A]">{value}</p>
            ) : (
              <div className="mt-2 h-7 w-14 rounded-lg bg-[#EAE5DB] animate-pulse" />
            )}
          </div>
        ))}
      </div>

      {/* Section switch: Registration requests vs Locked-field Change requests */}
      <div className="mt-6 flex flex-wrap gap-2 border-b border-[#E8E4DB] pb-3">
        <button
          type="button"
          onClick={() => setSection("registrations")}
          className={`rounded-full px-4 py-2 text-[13px] font-semibold transition-colors cursor-pointer ${
            section === "registrations"
              ? "bg-[#1F5C50] text-white"
              : "border border-[#E2DDD2] bg-white text-[#4A4742] hover:border-[#BFB6A6]"
          }`}
        >
          New registrations ({counts.pending} pending)
        </button>
        <button
          type="button"
          onClick={() => setSection("changes")}
          className={`rounded-full px-4 py-2 text-[13px] font-semibold transition-colors cursor-pointer ${
            section === "changes"
              ? "bg-[#1F5C50] text-white"
              : "border border-[#E2DDD2] bg-white text-[#4A4742] hover:border-[#BFB6A6]"
          }`}
        >
          Profile change requests ({pendingChangesCount} pending)
        </button>
      </div>

      {section === "changes" ? (
        <div className="mt-5 space-y-4">
          {changeRequests.length === 0 ? (
            <div className="rounded-2xl border border-[#E8E4DB] bg-[#FDFCFB] p-8 text-center text-[14px] text-[#8C8479]">
              No locked-field change requests submitted yet.
            </div>
          ) : (
            changeRequests.map((req) => (
              <div
                key={req.id}
                className="rounded-2xl border border-[#E8E4DB] bg-[#FDFCFB] p-5 space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-[15px] font-semibold text-[#1E1D1A]">
                      Adv. {req.lawyerName}{" "}
                      <span className="font-mono text-[12px] font-normal text-[#8C8479]">
                        {req.enrolmentNo}
                      </span>
                    </p>
                    <p className="text-[12.5px] text-[#6B655B]">
                      Submitted {formatWhen(req.submittedAt)}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11.5px] font-semibold ${
                      req.status === "approved"
                        ? "bg-[#E6EFEC] text-[#1F5C50]"
                        : req.status === "rejected"
                          ? "bg-[#F8E9E5] text-[#A33A2C]"
                          : "bg-[#F6EEDC] text-[#8A6420]"
                    }`}
                  >
                    {req.status === "approved"
                      ? "Approved"
                      : req.status === "rejected"
                        ? "Rejected"
                        : "Pending review"}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {req.changes.map((c) => (
                    <div
                      key={c.field}
                      className="rounded-xl border border-[#EDE9E0] bg-white p-3 text-[13px]"
                    >
                      <p className="text-[11.5px] font-semibold uppercase tracking-wide text-[#8C8479]">
                        {c.label}
                      </p>
                      <p className="mt-1 text-[#6B655B]">
                        Current: <span className="text-[#1E1D1A]">{formatFieldVal(c.field, c.currentValue)}</span>
                      </p>
                      <p className="mt-0.5 font-semibold text-[#1F5C50]">
                        Requested: {formatFieldVal(c.field, c.requestedValue)}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="text-[13px] text-[#3F3F3B]">
                  <span className="font-semibold text-[#1E1D1A]">Reason: </span>
                  {req.reason}
                </div>

                <div className="flex flex-wrap gap-2">
                  {req.documents.map((d, idx) => (
                    <button
                      key={`${d.name}-${idx}`}
                      type="button"
                      onClick={() =>
                        openDocMeta(d, {
                          advocate: req.lawyerName,
                          enrolmentNo: req.enrolmentNo,
                        })
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#E8E4DB] bg-white px-3 py-1.5 text-[12px] text-[#1E1D1A] transition-colors hover:border-[#1F5C50] hover:text-[#1F5C50] cursor-pointer"
                    >
                      <FileText className="size-3.5 text-[#1F5C50]" />
                      {d.name} · {formatSize(d.size)}
                    </button>
                  ))}
                </div>

                {req.status === "pending" ? (
                  <div className="border-t border-[#EDE9E0] pt-3 space-y-2.5">
                    {changeErrorById[req.id] && (
                      <p role="alert" className="text-[12.5px] text-[#A33A2C]">
                        {changeErrorById[req.id]}
                      </p>
                    )}
                    <input
                      type="text"
                      value={remarksById[req.id] ?? ""}
                      onChange={(e) => {
                        setRemarksById((p) => ({ ...p, [req.id]: e.target.value }));
                        setChangeErrorById((p) => ({ ...p, [req.id]: "" }));
                      }}
                      placeholder="Admin remarks (required if rejecting)"
                      className="h-10 w-full rounded-xl border border-[#E2DDD2] bg-white px-3.5 text-[13.5px] outline-none focus:border-[#1F5C50]"
                    />
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          decideChangeRequest(
                            req.id,
                            "approve",
                            remarksById[req.id] ?? "",
                            reviewer,
                          )
                        }
                        className="inline-flex h-9 items-center rounded-full bg-[#1F5C50] px-4 text-[12.5px] font-medium text-white hover:bg-[#174A41] cursor-pointer"
                      >
                        Approve &amp; apply changes
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const note = (remarksById[req.id] ?? "").trim();
                          if (note.length < 4) {
                            setChangeErrorById((p) => ({
                              ...p,
                              [req.id]: "Add remarks explaining why this request was rejected.",
                            }));
                            return;
                          }
                          decideChangeRequest(req.id, "reject", note, reviewer);
                        }}
                        className="inline-flex h-9 items-center rounded-full border border-[#E8C7BE] bg-[#F8E9E5] px-4 text-[12.5px] font-medium text-[#A33A2C] hover:bg-[#f3dad3] cursor-pointer"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="border-t border-[#EDE9E0] pt-2.5 text-[12.5px] text-[#6B655B]">
                    Decided {req.decidedAt ? formatWhen(req.decidedAt) : ""} by{" "}
                    {req.decidedBy ?? "Admin"}
                    {req.adminRemarks ? ` · “${req.adminRemarks}”` : ""}
                  </p>
                )}
              </div>
            ))
          )}
        </div>
      ) : (
        <>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <div role="tablist" aria-label="Application status" className="flex flex-wrap gap-2">
          {TABS.map((t) => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={tab === t}
              onClick={() => {
                setTab(t);
                setPage(1);
              }}
              className={`rounded-full border px-4 py-2 text-[13px] font-medium transition-colors cursor-pointer ${
                tab === t ? "border-[#1E1D1A] bg-[#1E1D1A] text-white" : "border-[#E2DDD2] bg-white text-[#4A4742] hover:border-[#BFB6A6]"
              }`}
            >
              {STATUS_LABEL[t]} · {counts[t]}
            </button>
          ))}
        </div>
        <label className="relative block w-full sm:w-[300px]">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C8479]" />
          <input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Search name, enrolment, case area, city…"
            aria-label="Search applications"
            className="h-10 w-full rounded-full border border-[#E2DDD2] bg-white pl-10 pr-4 text-[14px] outline-none placeholder:text-[#9C9588] focus:border-[#1F5C50] focus:ring-4 focus:ring-[#1F5C50]/10"
          />
        </label>
      </div>

      <div className="mt-4 overflow-hidden rounded-2xl border border-[#E8E4DB] bg-[#FDFCFB]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] text-left">
            <thead>
              <tr className="border-b border-[#EDE9E0] text-[12px] font-semibold uppercase tracking-wider text-[#8C8479]">
                <th className="px-4 py-3">Advocate</th>
                <th className="px-4 py-3">Enrolment no.</th>
                <th className="px-4 py-3">Bar Council</th>
                <th className="px-4 py-3">Submitted</th>
                <th className="px-4 py-3">Documents</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {!ready &&
                Array.from({ length: 4 }, (_, idx) => (
                  <tr key={idx} className="border-b border-[#F2EEE6] last:border-0 animate-pulse">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="size-9 shrink-0 rounded-full bg-[#EAE5DB]" />
                        <div className="space-y-1.5">
                          <div className="h-3.5 w-32 rounded bg-[#EAE5DB]" />
                          <div className="h-3 w-24 rounded bg-[#EFECE4]" />
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3"><div className="h-3.5 w-24 rounded bg-[#EFECE4]" /></td>
                    <td className="px-4 py-3"><div className="h-3.5 w-20 rounded bg-[#EFECE4]" /></td>
                    <td className="px-4 py-3"><div className="h-3.5 w-24 rounded bg-[#EFECE4]" /></td>
                    <td className="px-4 py-3"><div className="h-3.5 w-28 rounded bg-[#EFECE4]" /></td>
                    <td className="px-4 py-3"><div className="h-5 w-20 rounded-full bg-[#E6EFEC]" /></td>
                    <td className="px-4 py-3 text-right"><div className="ml-auto h-8 w-20 rounded-full bg-[#EFECE4]" /></td>
                  </tr>
                ))}
              {ready && pageRows.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-[14px] text-[#8C8479]">
                    No {STATUS_LABEL[tab].toLowerCase()} applications{query ? " match your search" : ""}.
                  </td>
                </tr>
              )}
              {pageRows.map((a) => (
                <tr key={a.id} className="border-b border-[#F2EEE6] last:border-0 hover:bg-[#FAF8F4]">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <Avatar app={a} />
                      <div className="min-w-0">
                        <p className="truncate text-[14px] font-medium text-[#1E1D1A]">{a.fullName}</p>
                        <p className="truncate text-[12.5px] text-[#8C8479]">
                          {a.city} · {a.experienceYears} yrs
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-[13.5px] text-[#3F3F3B]">{a.enrolmentNo}</td>
                  <td className="px-4 py-3 text-[13.5px] text-[#3F3F3B]">{a.barCouncil}</td>
                  <td className="px-4 py-3 text-[13.5px] text-[#3F3F3B]">{formatWhen(a.submittedAt)}</td>
                  <td className="px-4 py-3 text-[13px] text-[#6B655B]">{a.documents.map((d) => DOC_SHORT[d.kind]).join(" · ") || "—"}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={a.status} />
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    {confirmDeleteId === a.id ? (
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            deleteApplication(a.id);
                            setConfirmDeleteId(null);
                          }}
                          className="inline-flex h-8 items-center rounded-full bg-[#A33A2C] px-3 text-[12px] font-semibold text-white hover:bg-[#8A2F23] cursor-pointer"
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="inline-flex h-8 items-center rounded-full border border-[#D9D3C7] bg-white px-3 text-[12px] font-medium text-[#4A4742] hover:bg-[#F7F5EF] cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <div className="inline-flex items-center gap-2">
                        <Link
                          href={`/admin/verification/${a.id}`}
                          className="inline-flex h-8 items-center rounded-full border border-[#D9D3C7] bg-white px-4 text-[12.5px] font-medium text-[#1E1D1A] hover:bg-[#F7F5EF]"
                        >
                          {a.status === "pending" || a.status === "more_docs" ? "Review" : "View"}
                        </Link>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(a.id)}
                          aria-label={`Delete ${a.fullName}`}
                          className="inline-flex h-8 items-center gap-1 rounded-full border border-[#E8C7BE] bg-white px-3 text-[12px] font-medium text-[#A33A2C] hover:bg-[#F8E9E5] cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-[#EDE9E0] px-4 py-3 text-[13px] text-[#6B655B]">
          <span>
            Showing {rows.length === 0 ? 0 : (current - 1) * PAGE_SIZE + 1}–{Math.min(current * PAGE_SIZE, rows.length)} of {rows.length}{" "}
            {STATUS_LABEL[tab].toLowerCase()} · {tab === "pending" ? "oldest first" : "newest first"}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setPage(Math.max(1, current - 1))}
              disabled={current <= 1}
              className="inline-flex h-8 items-center gap-1 rounded-full border border-[#D9D3C7] bg-white px-3 text-[12.5px] font-medium disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft className="h-3.5 w-3.5" /> Previous
            </button>
            <button
              type="button"
              onClick={() => setPage(Math.min(pages, current + 1))}
              disabled={current >= pages}
              className="inline-flex h-8 items-center gap-1 rounded-full border border-[#D9D3C7] bg-white px-3 text-[12.5px] font-medium disabled:opacity-40 cursor-pointer"
            >
              Next <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
        </>
      )}
    </div>
  );
};