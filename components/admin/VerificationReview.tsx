"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check, ExternalLink, Lock, ShieldCheck } from "lucide-react";
import {
  GENDER_LABEL,
  decideApplication,
  formatDate,
  formatSize,
  formatWhen,
  openDocMeta,
  useApplications,
  type Decision,
  type DocKind,
  type DocMeta,
  type LawyerApplication,
} from "../../lib/lawyerStore";
import { VerificationReviewSkeleton } from "./AdminSkeleton";
import { Avatar, StatusBadge } from "./verificationUi";

const DEFAULT_REVIEWER = "Verification team";

const CHECKS = [
  { key: "name", label: "Name matches Sanad", hint: "Compare the application name with the certificate" },
  { key: "roll", label: "Enrolment number found on the Bar Council roll", hint: "Look it up on the state Bar Council roll" },
  { key: "date", label: "Enrolment date matches", hint: "Date on the Sanad vs the date entered" },
  { key: "barId", label: "Bar Council ID card is valid", hint: "Check the validity date on the card" },
  { key: "photo", label: "Photo matches Bar ID card", hint: "Compare the profile photo with the ID card photo" },
];

const OPTIONS: { value: Decision; title: string; desc: string }[] = [
  { value: "approve", title: "Approve", desc: "Activate profile and notify the advocate" },
  { value: "more_docs", title: "Request more documents", desc: "Unlocks “Other supporting document” for them" },
  { value: "reject", title: "Reject", desc: "Advocate sees your remarks and can re-apply" },
];

const DOC_LABEL: Record<DocKind, string> = {
  sanad: "Sanad",
  barId: "Bar Council ID",
  cop: "Certificate of Practice",
  other: "Other",
};

const card = "rounded-2xl border border-[#E8E4DB] bg-[#FDFCFB] p-5";

const DocPreview: React.FC<{ app: LawyerApplication; doc: DocMeta }> = ({ app, doc }) => {
  const isImage = doc.dataUrl?.startsWith("data:image/") || (doc.dataUrl && /\.(jpe?g|png|webp)$/i.test(doc.name));
  const isPdf = doc.dataUrl?.startsWith("data:application/pdf") || (doc.dataUrl && /\.pdf$/i.test(doc.name));

  if (doc.dataUrl && isImage) {
    return (
      <div className="mx-auto w-full max-w-[480px] overflow-hidden rounded-xl border border-[#E8E4DB] bg-white p-2 shadow-sm">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={doc.dataUrl} alt={doc.name} className="max-h-[360px] w-full rounded-lg object-contain" />
      </div>
    );
  }

  if (doc.dataUrl && isPdf) {
    return (
      <div className="mx-auto w-full overflow-hidden rounded-xl border border-[#E8E4DB] bg-white shadow-sm">
        <iframe
          src={doc.dataUrl}
          title={doc.name}
          className="h-[340px] w-full border-0"
        />
      </div>
    );
  }

  const title =
    doc.kind === "sanad" ? "Certificate of Enrolment" : doc.kind === "barId" ? "Bar Council Identity Card" : doc.kind === "cop" ? "Certificate of Practice" : "Supporting document";
  return (
    <div className="mx-auto w-full max-w-[330px] rounded-xl border border-[#E8E4DB] bg-white p-6 text-center shadow-sm">
      <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full border-2 border-[#B08D4F]">
        <ShieldCheck className="h-5 w-5 text-[#B08D4F]" />
      </div>
      <p className="mt-3 text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#806B49]">Bar Council of {app.barCouncil}</p>
      <h4 className="mt-2 font-serif text-[1.35rem] font-semibold text-[#1E1D1A]">{title}</h4>
      {doc.kind === "barId" && app.photo && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={app.photo} alt="" className="mx-auto mt-3 h-16 w-16 rounded-md object-cover" />
      )}
      <div className="mt-4 space-y-2">
        {[88, 100, 76, 94, 60].map((w, i) => (
          <div key={i} className="mx-auto h-1.5 rounded-full bg-[#EFEBE3]" style={{ width: `${w}%` }} />
        ))}
      </div>
      <p className="mt-4 text-[12px] text-[#6B655B] [overflow-wrap:anywhere]">
        {app.fullName} · {app.enrolmentNo} · {formatDate(app.enrolmentDate)}
      </p>
    </div>
  );
};

export const VerificationReview: React.FC<{ id: string; reviewer?: string }> = ({ id, reviewer = DEFAULT_REVIEWER }) => {
  const { apps, ready } = useApplications();
  const app = apps.find((a) => a.id === id) ?? null;

  const [docTab, setDocTab] = useState<DocKind | null>(null);
  const [checks, setChecks] = useState<Record<string, boolean>>({});
  const [decision, setDecision] = useState<Decision | "">("");
  const [remarks, setRemarks] = useState("");
  const [error, setError] = useState("");
  const [saved, setSaved] = useState("");

  if (!ready) return <VerificationReviewSkeleton />;

  if (!app) {
    return (
      <div className="mx-auto max-w-[1300px] py-6">
        <p className="text-[15px] text-[#3F3F3B]">Application not found. It may have been cleared when demo data was reset.</p>
        <Link href="/admin/verification" className="mt-3 inline-block text-[14px] font-medium text-[#1F5C50]">
          ← Back to lawyer requests
        </Link>
      </div>
    );
  }

  const locked = app.status === "approved" || app.status === "rejected";
  const shownChecks = locked ? (app.checks ?? {}) : checks;
  const allChecked = CHECKS.every((c) => shownChecks[c.key]);
  const doneCount = CHECKS.filter((c) => shownChecks[c.key]).length;
  const currentKind = docTab ?? app.documents[0]?.kind ?? null;
  const currentDoc = app.documents.find((d) => d.kind === currentKind) ?? null;

  const submit = () => {
    setSaved("");
    if (!decision) return setError("Choose a decision.");
    if (decision === "approve" && !allChecked) return setError("Tick every checklist item before approving.");
    if (decision !== "approve" && remarks.trim().length < 5) return setError("Add remarks. The advocate will see them.");
    setError("");
    decideApplication(app.id, decision, remarks, checks, reviewer);
    setRemarks("");
    setDecision("");
    setSaved(
      decision === "approve"
        ? "Approved. The advocate can now sign in."
        : decision === "reject"
          ? "Rejected. The advocate can re-apply."
          : "More documents requested.",
    );
  };

  const details: [string, string][] = [
    ["Mobile", `+91 ${app.mobile}`],
    ["Email", app.email],
    ["Gender", GENDER_LABEL[app.gender]],
    ["Date of birth", formatDate(app.dob)],
    ["Bar Council", app.barCouncil],
    ["Enrolment no.", app.enrolmentNo],
    ["Enrolled on", formatDate(app.enrolmentDate)],
    ["Practice", app.city],
    ["Primary court", app.primaryCourt],
    ["Office address", app.officeAddress || "—"],
    ["Practice areas", app.practiceAreas.join(", ")],
    ["Experience", `${app.experienceYears} years`],
  ];

  return (
    <div className="mx-auto w-full max-w-[1300px]">
      <Link href="/admin/verification" className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#1F5C50] hover:text-[#174A41]">
        <ArrowLeft className="h-3.5 w-3.5" /> Lawyer requests
      </Link>

      <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-4">
          <Avatar app={app} size={64} />
          <div>
            <h1 className="font-serif text-[2rem] font-semibold leading-tight text-[#171613] sm:text-[2.5rem]">Adv. {app.fullName}</h1>
            <p className="mt-1 text-[13.5px] text-[#6B655B]">
              Application #{app.reference} · submitted {formatWhen(app.submittedAt)}
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              <StatusBadge status={app.status} />
              <span className="rounded-full bg-[#F0ECE4] px-2.5 py-0.5 text-[11.5px] font-semibold text-[#5C564C]">{app.barCouncil}</span>
              <span className="rounded-full bg-[#F0ECE4] px-2.5 py-0.5 text-[11.5px] font-semibold text-[#5C564C]">{app.experienceYears} yrs</span>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-[minmax(0,1fr)_400px]">
        {/* ---------- left ---------- */}
        <div className="space-y-5">
          <section className={card}>
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-[15px] font-semibold text-[#1E1D1A]">Documents</h2>
              <span className="text-[12.5px] text-[#8C8479]">
                {app.documents.length} file{app.documents.length === 1 ? "" : "s"}
              </span>
            </div>

            <div role="tablist" className="mt-3 flex flex-wrap gap-5 border-b border-[#EDE9E0]">
              {app.documents.map((d) => (
                <button
                  key={d.kind}
                  type="button"
                  role="tab"
                  aria-selected={currentKind === d.kind}
                  onClick={() => setDocTab(d.kind)}
                  className={`-mb-px border-b-2 pb-2 text-[13.5px] font-medium cursor-pointer ${
                    currentKind === d.kind ? "border-[#1F5C50] text-[#1E1D1A]" : "border-transparent text-[#8C8479] hover:text-[#1E1D1A]"
                  }`}
                >
                  {DOC_LABEL[d.kind]}
                </button>
              ))}
            </div>

            <div className="mt-4 rounded-xl bg-[#F4F1EA] p-5">
              {currentDoc ? <DocPreview app={app} doc={currentDoc} /> : <p className="py-10 text-center text-[13.5px] text-[#8C8479]">No documents.</p>}
            </div>
            {currentDoc && (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[12.5px] text-[#8C8479]">
                <span>
                  {currentDoc.name} · {formatSize(currentDoc.size)} · uploaded {formatWhen(currentDoc.uploadedAt)}.
                  {!currentDoc.dataUrl && " Demo preview: upload a file during registration to preview the original."}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    openDocMeta(currentDoc, {
                      advocate: app.fullName,
                      barCouncil: app.barCouncil,
                      enrolmentNo: app.enrolmentNo,
                    })
                  }
                  className="inline-flex items-center gap-1 rounded-full border border-[#E2DDD2] bg-white px-3 py-1 text-[12px] font-medium text-[#1E1D1A] hover:border-[#1F5C50] hover:text-[#1F5C50] cursor-pointer"
                >
                  Open file <ExternalLink className="h-3 w-3" />
                </button>
              </div>
            )}
          </section>

          <section className={card}>
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-[15px] font-semibold text-[#1E1D1A]">Verification checklist</h2>
              <span className="text-[12.5px] text-[#8C8479]">
                {doneCount} of {CHECKS.length} checked
              </span>
            </div>
            <ul className="mt-3 divide-y divide-[#F2EEE6]">
              {CHECKS.map((c) => (
                <li key={c.key}>
                  <label className={`flex items-start gap-3 py-3 ${locked ? "" : "cursor-pointer"}`}>
                    <input
                      type="checkbox"
                      className="peer sr-only"
                      disabled={locked}
                      checked={!!shownChecks[c.key]}
                      onChange={(e) => setChecks((p) => ({ ...p, [c.key]: e.target.checked }))}
                    />
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#CFC8BA] bg-white text-transparent transition peer-checked:border-[#1F5C50] peer-checked:bg-[#1F5C50] peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-[#1F5C50]/40">
                      <Check className="h-3.5 w-3.5" strokeWidth={3} />
                    </span>
                    <span>
                      <span className="block text-[14px] font-medium text-[#1E1D1A]">{c.label}</span>
                      <span className="block text-[12.5px] text-[#8C8479]">{c.hint}</span>
                    </span>
                  </label>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* ---------- right ---------- */}
        <div className="space-y-5">
          <section className={card}>
            <h2 className="text-[15px] font-semibold text-[#1E1D1A]">Applicant</h2>
            <dl className="mt-3 space-y-2.5">
              {details.map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 text-[13.5px]">
                  <dt className="shrink-0 text-[#8C8479]">{k}</dt>
                  <dd className="min-w-0 text-right text-[#1E1D1A] [overflow-wrap:anywhere]">{v}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section className={card}>
            <h2 className="text-[15px] font-semibold text-[#1E1D1A]">Decision</h2>

            {locked ? (
              <div className="mt-3 rounded-xl bg-[#F4F1EA] p-4 text-[13.5px] text-[#3F3F3B]">
                <p className="flex items-center gap-2 font-semibold">
                  <Lock className="h-4 w-4 text-[#8C8479]" />
                  <StatusBadge status={app.status} />
                </p>
                <p className="mt-2 text-[#6B655B]">
                  Decided {app.decidedAt ? formatWhen(app.decidedAt) : ""} by {app.decidedBy ?? "the verification team"}.
                </p>
                {app.remarks && <p className="mt-2">“{app.remarks}”</p>}
              </div>
            ) : (
              <>
                {app.status === "more_docs" && app.remarks && (
                  <p className="mt-3 rounded-xl bg-[#F6EEDC] px-3.5 py-2.5 text-[13px] text-[#8A6420]">
                    Waiting for the advocate. Last remark: “{app.remarks}”
                  </p>
                )}
                <div role="radiogroup" aria-label="Decision" className="mt-3 space-y-2.5">
                  {OPTIONS.map((o) => (
                    <label
                      key={o.value}
                      className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition-colors ${
                        decision === o.value ? "border-[#1F5C50] bg-[#E6EFEC]" : "border-[#E2DDD2] bg-white hover:border-[#BFB6A6]"
                      }`}
                    >
                      <input type="radio" name="decision" className="peer sr-only" checked={decision === o.value} onChange={() => setDecision(o.value)} />
                      <span className="mt-0.5 flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full border border-[#CFC8BA] bg-white peer-checked:border-[#1F5C50] peer-checked:[&>span]:scale-100">
                        <span className="h-2.5 w-2.5 scale-0 rounded-full bg-[#1F5C50] transition-transform" />
                      </span>
                      <span>
                        <span className="block text-[14px] font-medium text-[#1E1D1A]">{o.title}</span>
                        <span className="block text-[12.5px] text-[#6B655B]">{o.desc}</span>
                      </span>
                    </label>
                  ))}
                </div>

                <label htmlFor="remarks" className="mb-2 mt-4 block text-[13.5px] font-medium text-[#1E1D1A]">
                  Remarks {decision && decision !== "approve" ? <span className="text-[#A33A2C]">*</span> : <span className="font-normal text-[#8C8479]">(optional)</span>}
                </label>
                <textarea
                  id="remarks"
                  rows={4}
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  placeholder="Visible to the advocate when you reject or ask for more documents"
                  className="w-full resize-y rounded-xl border border-[#E2DDD2] bg-white px-3.5 py-3 text-[14px] outline-none placeholder:text-[#9C9588] focus:border-[#1F5C50] focus:ring-4 focus:ring-[#1F5C50]/10"
                />

                {error && (
                  <p role="alert" className="mt-2 text-[12.5px] text-[#A33A2C]">
                    {error}
                  </p>
                )}
                {saved && <p className="mt-2 rounded-lg bg-[#E6EFEC] px-3 py-2 text-[13px] font-medium text-[#1F5C50]">{saved}</p>}

                <button
                  type="button"
                  onClick={submit}
                  className="mt-4 inline-flex h-11 w-full items-center justify-center rounded-full bg-[#1E1D1A] text-[14px] font-medium text-white hover:bg-[#33312B] active:scale-[0.99] cursor-pointer"
                >
                  Submit decision
                </button>
                <p className="mt-3 text-[12.5px] leading-relaxed text-[#8C8479]">
                  Sends an SMS and email to the advocate. Recorded in the audit log with your name and time.
                </p>
              </>
            )}
          </section>

          <section className={card}>
            <h2 className="text-[15px] font-semibold text-[#1E1D1A]">Audit trail</h2>
            <ul className="mt-3 space-y-2.5">
              {[...app.audit].reverse().map((a, i) => (
                <li key={i} className="flex gap-3 text-[13px]">
                  <span className="w-[104px] shrink-0 text-[#8C8479]">{formatWhen(a.at)}</span>
                  <span className="text-[#3F3F3B] [overflow-wrap:anywhere]">{a.text}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
};