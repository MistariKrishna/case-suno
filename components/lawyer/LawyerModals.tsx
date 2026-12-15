"use client";

import React, { useEffect, useState } from "react";
import {
  FileText,
  Landmark,
  Lock,
  Pencil,
  Plus,
  RefreshCw,
  Upload,
  X,
} from "lucide-react";
import { ModalCloseButton, ModalShell } from "../ModalShell";
import { useLanguage } from "../../context/LanguageContext";
import {
  LAWYER_I18N,
  formatLocalizedDisplayDate,
  formatLocalizedShortDate,
  formatLocalizedTime,
} from "../../lib/lawyerI18n";
import {
  ANCHOR_TODAY_ISO,
  addDaysIso,
  formatDisplayDate,
  formatShortDate,
  isTodayIso,
  isUpcomingIso,
  normalizeToIso,
  relativeLabelFromIso,
  toLocalDate,
} from "../../lib/lawyerDates";
import type { CourtNewsItem, HearingRecord, LawyerCase } from "../../lib/lawyerPanelData";
import { PillButton, StatusBadge } from "./DashboardPrimitives";

/* =====================================================================
   Add Case Modal
===================================================================== */
interface AddCaseModalProps {
  onClose: () => void;
  onAdd: (newCase: LawyerCase) => void;
}

export const AddCaseModal: React.FC<AddCaseModalProps> = ({ onClose, onAdd }) => {
  const { language } = useLanguage();
  const m = LAWYER_I18N[language].modals.addCase;
  const [title, setTitle] = useState("");
  const [caseNumber, setCaseNumber] = useState("");
  const [court, setCourt] = useState(m.courtPlaceholder);
  const [courtroom, setCourtroom] = useState("");
  const [dateIso, setDateIso] = useState("2026-12-08");
  const [source, setSource] = useState<"api" | "manual">("api");
  const [stage, setStage] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !caseNumber.trim() || !court.trim() || !dateIso) {
      setError(m.validationError);
      return;
    }
    const iso = normalizeToIso(dateIso, ANCHOR_TODAY_ISO);
    const fullDisp = formatDisplayDate(iso);
    const shortName = title.trim().split(/\s+/)[0] || "Case";
    const subtitleParts = [caseNumber.trim(), court.trim()];
    if (courtroom.trim()) subtitleParts.push(courtroom.trim());

    onAdd({
      id: `case-${Date.now()}`,
      title: title.trim(),
      shortName,
      caseNumber: caseNumber.trim(),
      court: court.trim(),
      courtroom: courtroom.trim() || undefined,
      subtitle: subtitleParts.join(" · "),
      dateIso: iso,
      dateLabel: formatShortDate(iso),
      relativeLabel: relativeLabelFromIso(iso),
      dayOfMonth: toLocalDate(iso).getDate(),
      time: "10:30 AM",
      status: source,
      badgeLabel: source === "api" ? "API date" : "Manual – awaiting verification",
      isToday: isTodayIso(iso),
      isUpcoming: isUpcomingIso(iso),
      stage: stage.trim() || m.defaultStage,
      courtDate: source === "api" ? fullDisp : undefined,
      diaryDate: fullDisp,
    });
    onClose();
  };

  return (
    <ModalShell
      onClose={onClose}
      maxWidthClass="max-w-lg"
      panelClassName="bg-[#FDFCFB] rounded-2xl"
      ariaLabel={m.title}
    >
      <div className="flex items-center justify-between border-b border-[#E8E4DB] px-6 py-4">
        <div>
          <h2 className="font-serif text-[26px] font-semibold leading-tight text-[#1E1D1A]">
            {m.title}
          </h2>
          <p className="text-[13px] text-[#6B655B]">
            {m.subtitle}
          </p>
        </div>
        <ModalCloseButton onClick={onClose} />
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 overflow-y-auto px-6 py-5">
        {error && (
          <p className="rounded-xl bg-[#F8E9E5] px-3.5 py-2.5 text-[13px] text-[#A33A2C]">
            {error}
          </p>
        )}

        <div>
          <label className="mb-1.5 block text-[13px] font-medium text-[#1E1D1A]">
            {m.caseTitleLabel}
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              setError("");
            }}
            placeholder={m.caseTitlePlaceholder}
            className="w-full rounded-xl border border-[#E8E4DB] bg-white px-3.5 py-2.5 text-[14px] text-[#1E1D1A] outline-none focus:border-[#1F5C50]"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-[13px] font-medium text-[#1E1D1A]">
              {m.caseNumberLabel}
            </label>
            <input
              type="text"
              value={caseNumber}
              onChange={(e) => {
                setCaseNumber(e.target.value);
                setError("");
              }}
              placeholder={m.caseNumberPlaceholder}
              className="w-full rounded-xl border border-[#E8E4DB] bg-white px-3.5 py-2.5 text-[14px] text-[#1E1D1A] outline-none focus:border-[#1F5C50]"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-[13px] font-medium text-[#1E1D1A]">
              {m.nextDateLabel}
            </label>
            <input
              type="date"
              required
              value={dateIso}
              onChange={(e) => {
                setDateIso(e.target.value);
                setError("");
              }}
              className="w-full rounded-xl border border-[#E8E4DB] bg-white px-3.5 py-2.5 text-[14px] text-[#1E1D1A] outline-none focus:border-[#1F5C50]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-[13px] font-medium text-[#1E1D1A]">
              {m.courtLabel}
            </label>
            <input
              type="text"
              value={court}
              onChange={(e) => setCourt(e.target.value)}
              placeholder={m.courtPlaceholder}
              className="w-full rounded-xl border border-[#E8E4DB] bg-white px-3.5 py-2.5 text-[14px] text-[#1E1D1A] outline-none focus:border-[#1F5C50]"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-[13px] font-medium text-[#1E1D1A]">
              {m.courtroomLabel}
            </label>
            <input
              type="text"
              value={courtroom}
              onChange={(e) => setCourtroom(e.target.value)}
              placeholder={m.courtroomPlaceholder}
              className="w-full rounded-xl border border-[#E8E4DB] bg-white px-3.5 py-2.5 text-[14px] text-[#1E1D1A] outline-none focus:border-[#1F5C50]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-[13px] font-medium text-[#1E1D1A]">
              {m.dateSourceLabel}
            </label>
            <select
              value={source}
              onChange={(e) => setSource(e.target.value as "api" | "manual")}
              className="w-full rounded-xl border border-[#E8E4DB] bg-white px-3.5 py-2.5 text-[14px] text-[#1E1D1A] outline-none focus:border-[#1F5C50]"
            >
              <option value="api">{m.sourceApi}</option>
              <option value="manual">{m.sourceManual}</option>
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-[13px] font-medium text-[#1E1D1A]">
              {m.stageLabel}
            </label>
            <input
              type="text"
              value={stage}
              onChange={(e) => setStage(e.target.value)}
              placeholder={m.stagePlaceholder}
              className="w-full rounded-xl border border-[#E8E4DB] bg-white px-3.5 py-2.5 text-[14px] text-[#1E1D1A] outline-none focus:border-[#1F5C50]"
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-[#E8E4DB] pt-4">
          <PillButton label={m.cancel} variant="Secondary" onClick={onClose} />
          <PillButton label={m.saveCase} type="submit" variant="Primary" />
        </div>
      </form>
    </ModalShell>
  );
};

/* =====================================================================
   Case Detail Slide-Over Drawer (Court Facts, Private State & Hearing Ledger)
===================================================================== */
interface CaseDetailModalProps {
  item: LawyerCase;
  onClose: () => void;
  onResolveMismatch: (caseId: string, chosen: "court" | "diary") => void;
  onRetrySync: (caseId: string) => void;
  onUpdateCase: (updated: LawyerCase) => void;
}

/* =====================================================================
   PDF & Hearing Helpers for Case Detail Drawer
===================================================================== */
function formatPdfSize(bytes?: number): string {
  if (!bytes) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function readPdfAttachment(file: File): Promise<{ name: string; url: string; size: number }> {
  return new Promise((resolve, reject) => {
    const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
    if (!isPdf) {
      reject(new Error("Please upload a PDF (.pdf) file."));
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      reject(new Error("PDF file must be 10 MB or smaller."));
      return;
    }
    if (file.size <= 2.5 * 1024 * 1024) {
      const reader = new FileReader();
      reader.onload = () =>
        resolve({
          name: file.name,
          url: typeof reader.result === "string" ? reader.result : URL.createObjectURL(file),
          size: file.size,
        });
      reader.onerror = () => reject(new Error("Could not read the selected PDF."));
      reader.readAsDataURL(file);
    } else {
      resolve({ name: file.name, url: URL.createObjectURL(file), size: file.size });
    }
  });
}

function openAttachment(rec: HearingRecord) {
  if (rec.attachmentUrl) {
    if (rec.attachmentUrl.startsWith("data:application/pdf")) {
      try {
        const base64 = rec.attachmentUrl.split(",")[1] || "";
        const binary = atob(base64);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
        const blobUrl = URL.createObjectURL(new Blob([bytes], { type: "application/pdf" }));
        window.open(blobUrl, "_blank", "noopener,noreferrer");
        return;
      } catch {
        /* fall through */
      }
    }
    window.open(rec.attachmentUrl, "_blank", "noopener,noreferrer");
    return;
  }
  const preview = [
    `CASE SUNO — Sample Hearing Order`,
    `File: ${rec.attachment}`,
    `Hearing Date: ${rec.hearingDate}`,
    `Next Date Set: ${rec.nextDateSet}`,
    ``,
    `Summary / Proceedings:`,
    rec.proceedings,
    ``,
    `Outcome: ${rec.outcome}`,
  ].join("\n");
  const blobUrl = URL.createObjectURL(new Blob([preview], { type: "text/plain;charset=utf-8" }));
  window.open(blobUrl, "_blank", "noopener,noreferrer");
}

function deriveCnr(item: LawyerCase): string {
  if (item.cnr) return item.cnr;
  const digits = item.caseNumber.replace(/\D/g, "").padStart(6, "0").slice(0, 6);
  const year = item.caseNumber.match(/20\d{2}/)?.[0] ?? "2025";
  return `GJHC01${digits}${year}`;
}

function buildInitialHearings(item: LawyerCase): HearingRecord[] {
  if (item.hearings && item.hearings.length > 0) return item.hearings;
  const activeIso = normalizeToIso(item.dateIso || item.dateLabel);
  const prev1Iso = addDaysIso(activeIso, -14);
  const prev2Iso = addDaysIso(prev1Iso, -14);

  return [
    {
      id: `hr-${item.id}-2`,
      hearingDate: formatDisplayDate(prev1Iso),
      nextDateSet: formatDisplayDate(activeIso),
      proceedings: item.notes || `Matter listed for ${item.stage || "hearing"} before ${item.court}.`,
      outcome: `Adjourned to ${formatDisplayDate(activeIso)} for ${item.stage || "further proceedings"}.`,
      personalNotes: "Keep case file and vakalatnama ready.",
    },
    {
      id: `hr-${item.id}-1`,
      hearingDate: formatDisplayDate(prev2Iso),
      nextDateSet: formatDisplayDate(prev1Iso),
      proceedings: "Notice issued and pleadings directed to be completed before the next sitting.",
      outcome: `Posted to ${formatDisplayDate(prev1Iso)}.`,
    },
  ];
}

export const CaseDetailModal: React.FC<CaseDetailModalProps> = ({
  item,
  onClose,
  onResolveMismatch,
  onRetrySync,
  onUpdateCase,
}) => {
  const { language } = useLanguage();
  const copy = LAWYER_I18N[language];
  const d = copy.modals.caseDetail;
  const [syncing, setSyncing] = useState(false);
  const [addingRecord, setAddingRecord] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const defaultHearingIso = normalizeToIso(item.dateIso || item.dateLabel);
  const defaultNextIso = addDaysIso(defaultHearingIso, 14);

  // Add hearing form state
  const [newHearingDate, setNewHearingDate] = useState(defaultHearingIso);
  const [newNextDate, setNewNextDate] = useState(defaultNextIso);
  const [newProceedings, setNewProceedings] = useState("");
  const [newOutcome, setNewOutcome] = useState("");
  const [newNotes, setNewNotes] = useState("");
  const [newPdf, setNewPdf] = useState<{ name: string; url: string; size: number } | null>(null);
  const [addError, setAddError] = useState("");

  // Edit hearing form state
  const [editHearingDate, setEditHearingDate] = useState("");
  const [editNextDate, setEditNextDate] = useState("");
  const [editProceedings, setEditProceedings] = useState("");
  const [editOutcome, setEditOutcome] = useState("");
  const [editNotes, setEditNotes] = useState("");
  const [editPdf, setEditPdf] = useState<{ name: string; url?: string; size?: number } | null>(null);
  const [editError, setEditError] = useState("");

  useEffect(() => {
    const baseIso = normalizeToIso(item.dateIso || item.dateLabel);
    setNewHearingDate(baseIso);
    setNewNextDate(addDaysIso(baseIso, 14));
    setAddError("");
  }, [item.id, item.dateIso, item.dateLabel]);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [onClose]);

  const hearings = buildInitialHearings(item);
  const cnr = deriveCnr(item);
  const isMismatch = item.status === "mismatch" && !item.disposed;
  const isSyncFailed = Boolean(item.needsAttention && item.attentionBadgeLabel === "Sync failed" && !item.disposed);

  const statusPill = item.disposed
    ? { label: copy.caseBadges.disposed, dotClass: "bg-[#6B655B]", pillClass: "bg-[#F0ECE4] text-[#5C564C]" }
    : isMismatch
      ? { label: copy.caseBadges.mismatch, dotClass: "bg-[#A33A2C]", pillClass: "bg-[#F8E9E5] text-[#A33A2C]" }
      : isSyncFailed
        ? { label: copy.caseBadges.syncFailed, dotClass: "bg-[#A33A2C]", pillClass: "bg-[#F8E9E5] text-[#A33A2C]" }
        : item.status === "manual"
          ? { label: copy.caseBadges.manual, dotClass: "bg-[#8A6420]", pillClass: "bg-[#F6EEDC] text-[#8A6420]" }
          : { label: copy.caseBadges.apiVerified, dotClass: "bg-[#1F5C50]", pillClass: "bg-[#E6EFEC] text-[#1F5C50]" };

  const activeNextDate = formatLocalizedDisplayDate(item.dateIso || item.dateLabel, language);
  const apiNextDate = item.courtDate
    ? formatLocalizedDisplayDate(item.courtDate, language)
    : item.status === "manual"
      ? d.awaitingApi
      : activeNextDate;
  const manualEntry = item.diaryDate
    ? formatLocalizedDisplayDate(item.diaryDate, language)
    : activeNextDate;
  const parties = item.parties || item.title.replace(/\s+vs\.?\s+/i, " (Petitioner) vs. ") + " (Respondent)";
  const externalStatus = item.disposed
    ? d.disposedStatus
    : item.externalStatus || `${d.pendingPrefix} — ${item.stage || copy.modals.addCase.defaultStage}`;
  const lastSynced =
    item.lastSynced ||
    (isSyncFailed ? d.syncTimedOutToday : `${formatLocalizedDisplayDate(ANCHOR_TODAY_ISO, language)}, ${formatLocalizedTime("2026-12-01T15:32:00", language)}`);

  const handleRefreshCourt = () => {
    if (syncing) return;
    setSyncing(true);
    window.setTimeout(() => {
      const time = new Intl.DateTimeFormat("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      })
        .format(new Date())
        .toLowerCase();
      if (isSyncFailed) onRetrySync(item.id);
      onUpdateCase({
        ...item,
        status: item.status === "sync_failed" ? "api" : item.status,
        badgeLabel: item.status === "sync_failed" ? "API date" : item.badgeLabel,
        needsAttention: isSyncFailed ? false : item.needsAttention,
        attentionReason: isSyncFailed ? undefined : item.attentionReason,
        attentionBadgeLabel: isSyncFailed ? undefined : item.attentionBadgeLabel,
        lastSynced: `01 Dec 2026, ${time}`,
      });
      setSyncing(false);
    }, 550);
  };

  const handleToggleDisposed = () => {
    onUpdateCase({
      ...item,
      disposed: !item.disposed,
      needsAttention: !item.disposed ? false : item.needsAttention,
    });
  };

  const handleNewPdfChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const pdf = await readPdfAttachment(file);
      setNewPdf(pdf);
      setAddError("");
    } catch (err) {
      setAddError(err instanceof Error ? err.message : "Could not attach PDF.");
    }
  };

  const handleEditPdfChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const pdf = await readPdfAttachment(file);
      setEditPdf(pdf);
      setEditError("");
    } catch (err) {
      setEditError(err instanceof Error ? err.message : "Could not attach PDF.");
    }
  };

  const handleSaveNewHearing = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHearingDate || !newNextDate) {
      setAddError(d.errBothDates);
      return;
    }
    if (newNextDate <= newHearingDate) {
      setAddError(d.errNextAfterHearing);
      return;
    }
    if (!newProceedings.trim() || !newOutcome.trim()) {
      setAddError(d.errProceedingsOutcome);
      return;
    }

    const hIso = normalizeToIso(newHearingDate);
    const nIso = normalizeToIso(newNextDate);
    const nextDisplay = formatDisplayDate(nIso);

    const record: HearingRecord = {
      id: `hr-${Date.now()}`,
      hearingDate: formatDisplayDate(hIso),
      nextDateSet: nextDisplay,
      proceedings: newProceedings.trim(),
      outcome: newOutcome.trim(),
      personalNotes: newNotes.trim() || undefined,
      attachment: newPdf?.name,
      attachmentUrl: newPdf?.url,
      attachmentSize: newPdf?.size,
    };

    onUpdateCase({
      ...item,
      hearings: [record, ...hearings],
      dateIso: nIso,
      dateLabel: formatShortDate(nIso),
      relativeLabel: relativeLabelFromIso(nIso),
      dayOfMonth: toLocalDate(nIso).getDate(),
      isToday: isTodayIso(nIso),
      isUpcoming: isUpcomingIso(nIso),
      diaryDate: nextDisplay,
      courtDate: item.status === "api" ? nextDisplay : item.courtDate,
    });
    setNewProceedings("");
    setNewOutcome("");
    setNewNotes("");
    setNewPdf(null);
    setAddError("");
    setAddingRecord(false);
  };

  const startEdit = (rec: HearingRecord) => {
    setEditingId(rec.id);
    setEditHearingDate(normalizeToIso(rec.hearingDate));
    setEditNextDate(normalizeToIso(rec.nextDateSet));
    setEditProceedings(rec.proceedings);
    setEditOutcome(rec.outcome);
    setEditNotes(rec.personalNotes || "");
    setEditPdf(
      rec.attachment
        ? { name: rec.attachment, url: rec.attachmentUrl, size: rec.attachmentSize }
        : null,
    );
    setEditError("");
  };

  const saveEdit = (recId: string) => {
    if (editNextDate <= editHearingDate) {
      setEditError(d.errNextAfterHearing);
      return;
    }
    const hDisp = formatDisplayDate(editHearingDate);
    const nIso = normalizeToIso(editNextDate);
    const nDisp = formatDisplayDate(nIso);

    const nextHearings = hearings.map((h) =>
      h.id === recId
        ? {
            ...h,
            hearingDate: hDisp,
            nextDateSet: nDisp,
            proceedings: editProceedings.trim() || h.proceedings,
            outcome: editOutcome.trim() || h.outcome,
            personalNotes: editNotes.trim() || undefined,
            attachment: editPdf?.name,
            attachmentUrl: editPdf?.url,
            attachmentSize: editPdf?.size,
          }
        : h,
    );

    const isLatestRecord = hearings[0]?.id === recId;
    onUpdateCase({
      ...item,
      hearings: nextHearings,
      ...(isLatestRecord
        ? {
            dateIso: nIso,
            dateLabel: formatShortDate(nIso),
            relativeLabel: relativeLabelFromIso(nIso),
            dayOfMonth: toLocalDate(nIso).getDate(),
            isToday: isTodayIso(nIso),
            isUpcoming: isUpcomingIso(nIso),
            diaryDate: nDisp,
            courtDate: item.status === "api" ? nDisp : item.courtDate,
          }
        : {}),
    });
    setEditingId(null);
    setEditError("");
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={item.title}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="cs-backdrop fixed inset-0 z-50 flex justify-end bg-black/35 backdrop-blur-[3px]"
    >
      <div className="flex h-full w-full max-w-[680px] flex-col border-l border-[#E8E4DB] bg-[#FAF9F6] shadow-2xl">
        {/* Sticky Drawer Header */}
        <header className="flex items-start justify-between gap-3 sm:gap-4 border-b border-[#E8E4DB] bg-[#FDFCFB] px-4 py-4 sm:px-6 sm:py-5">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
              <span className="rounded-md bg-[#102033] px-2.5 py-1 font-mono text-[11.5px] sm:text-[12px] font-semibold text-white">
                {item.caseNumber}
              </span>
              <span className="font-mono text-[12px] sm:text-[12.5px] text-[#6B655B]">
                CNR: {cnr}
              </span>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-sans text-[11.5px] sm:text-[12px] font-semibold ${statusPill.pillClass}`}
              >
                <span className={`size-1.5 rounded-full ${statusPill.dotClass}`} />
                {statusPill.label}
              </span>
            </div>
            <h2 className="mt-2 sm:mt-2.5 font-sans text-[18px] sm:text-[22px] font-semibold leading-[1.28] text-[#1E1D1A]">
              {item.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={d.closeAria}
            className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-[#E8E4DB] bg-white text-[#6B655B] transition-colors hover:bg-[#F3F0E8] hover:text-[#1E1D1A] cursor-pointer"
          >
            <X className="size-4" />
          </button>
        </header>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-6 sm:py-5 space-y-5 sm:space-y-6">
          {/* Mismatch / Sync alert if active */}
          {isMismatch && (
            <div className="rounded-2xl border border-[#E8C7BE] bg-[#F8E9E5] p-4">
              <p className="text-[13.5px] font-semibold text-[#A33A2C]">
                {d.mismatchDetected}
              </p>
              <p className="mt-1 text-[13px] leading-relaxed text-[#6B372D]">
                {d.mismatchBodyPrefix}
                <strong>{formatLocalizedDisplayDate(item.courtDate || "2026-12-10", language)}</strong>
                {d.mismatchBodyMiddle}
                <strong>{formatLocalizedDisplayDate(item.diaryDate || "2026-12-12", language)}</strong>
                {d.mismatchBodySuffix}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <PillButton
                  label={d.useCourtDate(formatLocalizedShortDate(item.courtDate || "2026-12-10", language))}
                  size="Small"
                  variant="Primary"
                  onClick={() => onResolveMismatch(item.id, "court")}
                />
                <PillButton
                  label={d.keepDiaryDate(formatLocalizedShortDate(item.diaryDate || "2026-12-12", language))}
                  size="Small"
                  variant="Secondary"
                  onClick={() => onResolveMismatch(item.id, "diary")}
                />
              </div>
            </div>
          )}

          {/* External Court Facts & Lawyer's Private State */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {/* External Court Facts */}
            <section className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E8E4DB] bg-[#FDFCFB] p-4">
              <div>
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#F0ECE4]">
                  <span className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#1E1D1A]">
                    <Landmark className="size-4 text-[#6B655B]" />
                    {d.externalCourtFacts}
                  </span>
                  <span className="text-[11.5px] text-[#8C8479]">{d.readOnlyApi}</span>
                </div>

                <dl className="mt-3 space-y-2.5 text-[12.5px]">
                  <div className="flex justify-between gap-3">
                    <dt className="shrink-0 text-[#8C8479]">{d.court}</dt>
                    <dd className="text-right font-semibold text-[#1E1D1A]">
                      {item.court}
                      {item.courtroom ? `, ${item.courtroom}` : ""}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="shrink-0 text-[#8C8479]">{d.parties}</dt>
                    <dd className="text-right font-medium text-[#1E1D1A] leading-snug">
                      {parties}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="shrink-0 text-[#8C8479]">{d.externalStatus}</dt>
                    <dd className="text-right font-semibold text-[#1E1D1A]">
                      {externalStatus}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="shrink-0 text-[#8C8479]">{d.apiNextDate}</dt>
                    <dd className="text-right font-semibold text-[#1E1D1A]">
                      {apiNextDate}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="shrink-0 text-[#8C8479]">{d.lastSynced}</dt>
                    <dd className="text-right text-[#6B655B]">{lastSynced}</dd>
                  </div>
                </dl>
              </div>

              <button
                type="button"
                disabled={syncing}
                onClick={handleRefreshCourt}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#E8E4DB] bg-white px-3 py-2 text-[12.5px] font-medium text-[#1E1D1A] transition-colors hover:bg-[#F5F2EB] disabled:opacity-60 cursor-pointer"
              >
                <RefreshCw className={`size-3.5 ${syncing ? "animate-spin" : ""}`} />
                {syncing ? d.refreshing : d.refreshFromEcourts}
              </button>
            </section>

            {/* Lawyer's Private State */}
            <section className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E8E4DB] bg-[#FDFCFB] p-4">
              <div>
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#F0ECE4]">
                  <span className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#1E1D1A]">
                    <Lock className="size-4 text-[#6B655B]" />
                    {d.privateState}
                  </span>
                  <span className="text-[11.5px] text-[#8C8479]">{d.strictlyPrivate}</span>
                </div>

                <dl className="mt-3 space-y-2.5 text-[12.5px]">
                  <div className="flex justify-between gap-3">
                    <dt className="shrink-0 text-[#8C8479]">{d.activeNextDate}</dt>
                    <dd className="text-right font-semibold text-[#1E1D1A]">
                      {activeNextDate}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="shrink-0 text-[#8C8479]">{d.manualEntry}</dt>
                    <dd className="text-right font-medium text-[#1E1D1A]">
                      {manualEntry}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className="shrink-0 text-[#8C8479]">{d.dateStatus}</dt>
                    <dd>
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11.5px] font-semibold ${statusPill.pillClass}`}
                      >
                        <span className={`size-1.5 rounded-full ${statusPill.dotClass}`} />
                        {statusPill.label}
                      </span>
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="shrink-0 text-[#8C8479]">{d.savedHearings}</dt>
                    <dd className="text-right font-semibold text-[#1E1D1A]">
                      {hearings.length} {hearings.length === 1 ? d.recordSingular : d.recordPlural}
                    </dd>
                  </div>
                </dl>
              </div>

              <button
                type="button"
                onClick={handleToggleDisposed}
                className={`inline-flex w-full items-center justify-center rounded-xl border px-3 py-2 text-[12.5px] font-medium transition-colors cursor-pointer ${
                  item.disposed
                    ? "border-[#1F5C50]/30 bg-[#E6EFEC] text-[#1F5C50] hover:bg-[#dce9e5]"
                    : "border-[#E8E4DB] bg-white text-[#1E1D1A] hover:bg-[#F5F2EB]"
                }`}
              >
                {item.disposed ? d.reopenCase : d.markDisposed}
              </button>
            </section>
          </div>

          {/* Chronological Hearing History */}
          <section className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-sans text-[15px] font-semibold text-[#1E1D1A]">
                  {d.hearingHistory}
                </h3>
                <p className="text-[12px] text-[#8C8479]">
                  {d.hearingHistorySub}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAddingRecord((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#102033] px-3.5 py-2 font-sans text-[12.5px] font-medium text-white transition-colors hover:bg-[#1E1D1A] cursor-pointer"
              >
                <Plus className="size-3.5" />
                {d.addHearingRecord}
              </button>
            </div>

            {addingRecord && (
              <form
                onSubmit={handleSaveNewHearing}
                className="rounded-2xl border border-[#1F5C50]/30 bg-[#FDFCFB] p-4 space-y-3"
              >
                <p className="text-[13px] font-semibold text-[#1E1D1A]">
                  {d.newHearingEntry}
                </p>
                {addError && (
                  <p role="alert" className="rounded-lg bg-[#F8E9E5] px-3 py-2 text-[12.5px] text-[#A33A2C]">
                    {addError}
                  </p>
                )}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-[12px] text-[#6B655B]">
                      {d.hearingDate}
                    </label>
                    <input
                      type="date"
                      required
                      value={newHearingDate}
                      onChange={(e) => {
                        const val = e.target.value;
                        setNewHearingDate(val);
                        setAddError("");
                        if (val && newNextDate <= val) {
                          setNewNextDate(addDaysIso(val, 14));
                        }
                      }}
                      className="w-full rounded-lg border border-[#E8E4DB] bg-white px-3 py-2 text-[13px] text-[#1E1D1A] outline-none focus:border-[#1F5C50]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[12px] text-[#6B655B]">
                      {d.nextDateSet}
                    </label>
                    <input
                      type="date"
                      required
                      min={addDaysIso(newHearingDate, 1)}
                      value={newNextDate}
                      onChange={(e) => {
                        setNewNextDate(e.target.value);
                        setAddError("");
                      }}
                      className="w-full rounded-lg border border-[#E8E4DB] bg-white px-3 py-2 text-[13px] text-[#1E1D1A] outline-none focus:border-[#1F5C50]"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-[12px] text-[#6B655B]">
                    {d.summaryProceedings} *
                  </label>
                  <textarea
                    required
                    rows={2}
                    value={newProceedings}
                    onChange={(e) => setNewProceedings(e.target.value)}
                    placeholder={d.proceedingsPlaceholder}
                    className="w-full rounded-lg border border-[#E8E4DB] bg-white px-3 py-2 text-[13px] text-[#1E1D1A] outline-none focus:border-[#1F5C50]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[12px] text-[#6B655B]">
                    {d.judgmentOutcome} *
                  </label>
                  <input
                    required
                    type="text"
                    value={newOutcome}
                    onChange={(e) => setNewOutcome(e.target.value)}
                    placeholder={d.outcomePlaceholder}
                    className="w-full rounded-lg border border-[#E8E4DB] bg-white px-3 py-2 text-[13px] text-[#1E1D1A] outline-none focus:border-[#1F5C50]"
                  />
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-[12px] text-[#6B655B]">
                      {d.personalNotesOpt}
                    </label>
                    <input
                      type="text"
                      value={newNotes}
                      onChange={(e) => setNewNotes(e.target.value)}
                      placeholder={d.notesPlaceholder}
                      className="w-full rounded-lg border border-[#E8E4DB] bg-white px-3 py-2 text-[13px] text-[#1E1D1A] outline-none focus:border-[#1F5C50]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[12px] text-[#6B655B]">
                      {d.orderPdfOpt}
                    </label>
                    {newPdf ? (
                      <div className="flex items-center justify-between gap-2 rounded-lg border border-[#E8E4DB] bg-[#FAF9F6] px-3 py-2 text-[12.5px] text-[#1E1D1A]">
                        <span className="inline-flex min-w-0 items-center gap-1.5">
                          <FileText className="size-3.5 shrink-0 text-[#1F5C50]" />
                          <span className="truncate font-medium">{newPdf.name}</span>
                          {newPdf.size > 0 && (
                            <span className="shrink-0 text-[11px] text-[#8C8479]">
                              ({formatPdfSize(newPdf.size)})
                            </span>
                          )}
                        </span>
                        <button
                          type="button"
                          onClick={() => setNewPdf(null)}
                          aria-label={d.removePdfAria}
                          className="shrink-0 text-[#6B655B] hover:text-[#A33A2C] cursor-pointer"
                        >
                          <X className="size-3.5" />
                        </button>
                      </div>
                    ) : (
                      <label className="flex items-center justify-center gap-2 rounded-lg border border-dashed border-[#CFC8BA] bg-white px-3 py-2 text-[12.5px] font-medium text-[#1E1D1A] transition-colors hover:border-[#1F5C50] hover:bg-[#FAF9F6] cursor-pointer">
                        <Upload className="size-3.5 text-[#1F5C50]" />
                        {d.uploadPdf}
                        <input
                          type="file"
                          accept="application/pdf,.pdf"
                          onChange={handleNewPdfChange}
                          className="sr-only"
                        />
                      </label>
                    )}
                  </div>
                </div>
                <div className="flex justify-end gap-2 pt-1">
                  <PillButton
                    label={d.cancel}
                    size="Small"
                    variant="Secondary"
                    onClick={() => {
                      setAddingRecord(false);
                      setAddError("");
                    }}
                  />
                  <PillButton label={d.saveRecord} type="submit" size="Small" variant="Primary" />
                </div>
              </form>
            )}

            <div className="space-y-3">
              {hearings.map((rec) => {
                const isEditing = editingId === rec.id;
                return (
                  <article
                    key={rec.id}
                    className="rounded-2xl border border-[#E8E4DB] bg-[#FDFCFB] p-4 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="rounded-lg bg-[#102033] px-2.5 py-1 text-[12px] font-semibold text-white">
                          {formatLocalizedDisplayDate(rec.hearingDate, language)}
                        </span>
                        <span className="text-[12.5px] text-[#6B655B]">
                          {d.nextDateSetPrefix}{" "}
                          <strong className="text-[#1E1D1A]">{formatLocalizedDisplayDate(rec.nextDateSet, language)}</strong>
                        </span>
                      </div>

                      {!isEditing && (
                        <button
                          type="button"
                          onClick={() => startEdit(rec)}
                          className="inline-flex items-center gap-1 text-[12px] font-medium text-[#6B655B] hover:text-[#1E1D1A] cursor-pointer"
                        >
                          <Pencil className="size-3" />
                          {d.edit}
                        </button>
                      )}
                    </div>

                    {isEditing ? (
                      <div className="space-y-2.5">
                        {editError && (
                          <p role="alert" className="rounded-lg bg-[#F8E9E5] px-3 py-2 text-[12.5px] text-[#A33A2C]">
                            {editError}
                          </p>
                        )}
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <div>
                            <label className="mb-1 block text-[11.5px] text-[#8C8479]">
                              {d.hearingDate}
                            </label>
                            <input
                              type="date"
                              value={editHearingDate}
                              onChange={(e) => {
                                const val = e.target.value;
                                setEditHearingDate(val);
                                setEditError("");
                                if (val && editNextDate <= val) {
                                  setEditNextDate(addDaysIso(val, 14));
                                }
                              }}
                              className="w-full rounded-lg border border-[#E8E4DB] bg-white px-3 py-2 text-[13px] text-[#1E1D1A] outline-none focus:border-[#1F5C50]"
                            />
                          </div>
                          <div>
                            <label className="mb-1 block text-[11.5px] text-[#8C8479]">
                              {d.nextDateSet}
                            </label>
                            <input
                              type="date"
                              min={addDaysIso(editHearingDate, 1)}
                              value={editNextDate}
                              onChange={(e) => {
                                setEditNextDate(e.target.value);
                                setEditError("");
                              }}
                              className="w-full rounded-lg border border-[#E8E4DB] bg-white px-3 py-2 text-[13px] text-[#1E1D1A] outline-none focus:border-[#1F5C50]"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="mb-1 block text-[11.5px] text-[#8C8479]">
                            {d.summaryProceedings}
                          </label>
                          <textarea
                            rows={2}
                            value={editProceedings}
                            onChange={(e) => setEditProceedings(e.target.value)}
                            className="w-full rounded-lg border border-[#E8E4DB] bg-white px-3 py-2 text-[13px] text-[#1E1D1A] outline-none focus:border-[#1F5C50]"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-[11.5px] text-[#8C8479]">
                            {d.judgmentOutcome}
                          </label>
                          <input
                            type="text"
                            value={editOutcome}
                            onChange={(e) => setEditOutcome(e.target.value)}
                            className="w-full rounded-lg border border-[#E8E4DB] bg-white px-3 py-2 text-[13px] text-[#1E1D1A] outline-none focus:border-[#1F5C50]"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-[11.5px] text-[#8C8479]">
                            {d.personalNotes}
                          </label>
                          <input
                            type="text"
                            value={editNotes}
                            onChange={(e) => setEditNotes(e.target.value)}
                            className="w-full rounded-lg border border-[#E8E4DB] bg-white px-3 py-2 text-[13px] text-[#1E1D1A] outline-none focus:border-[#1F5C50]"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-[11.5px] text-[#8C8479]">
                            {d.orderPdf}
                          </label>
                          {editPdf ? (
                            <div className="flex items-center justify-between gap-2 rounded-lg border border-[#E8E4DB] bg-[#FAF9F6] px-3 py-2 text-[12.5px] text-[#1E1D1A]">
                              <span className="inline-flex min-w-0 items-center gap-1.5">
                                <FileText className="size-3.5 shrink-0 text-[#1F5C50]" />
                                <span className="truncate font-medium">{editPdf.name}</span>
                                {editPdf.size ? (
                                  <span className="shrink-0 text-[11px] text-[#8C8479]">
                                    ({formatPdfSize(editPdf.size)})
                                  </span>
                                ) : null}
                              </span>
                              <button
                                type="button"
                                onClick={() => setEditPdf(null)}
                                aria-label={d.removePdfAria}
                                className="shrink-0 text-[#6B655B] hover:text-[#A33A2C] cursor-pointer"
                              >
                                <X className="size-3.5" />
                              </button>
                            </div>
                          ) : (
                            <label className="flex items-center justify-center gap-2 rounded-lg border border-dashed border-[#CFC8BA] bg-white px-3 py-2 text-[12.5px] font-medium text-[#1E1D1A] transition-colors hover:border-[#1F5C50] hover:bg-[#FAF9F6] cursor-pointer">
                              <Upload className="size-3.5 text-[#1F5C50]" />
                              {d.uploadPdf}
                              <input
                                type="file"
                                accept="application/pdf,.pdf"
                                onChange={handleEditPdfChange}
                                className="sr-only"
                              />
                            </label>
                          )}
                        </div>
                        <div className="flex justify-end gap-2">
                          <PillButton
                            label={d.cancel}
                            size="Small"
                            variant="Secondary"
                            onClick={() => {
                              setEditingId(null);
                              setEditError("");
                            }}
                          />
                          <PillButton
                            label={d.save}
                            size="Small"
                            variant="Primary"
                            onClick={() => saveEdit(rec.id)}
                          />
                        </div>
                      </div>
                    ) : (
                      <>
                        <div>
                          <p className="text-[11.5px] text-[#8C8479]">{d.summaryProceedings}</p>
                          <p className="mt-0.5 text-[13px] leading-relaxed text-[#1E1D1A]">
                            {rec.proceedings}
                          </p>
                        </div>

                        <div className="rounded-xl border border-[#EDE9E0] bg-[#FAF9F6] px-3.5 py-2.5">
                          <p className="text-[11.5px] text-[#8C8479]">{d.judgmentOutcome}</p>
                          <p className="mt-0.5 text-[13px] font-medium text-[#1E1D1A]">
                            {rec.outcome}
                          </p>
                        </div>

                        {rec.personalNotes && (
                          <div>
                            <p className="text-[11.5px] text-[#8C8479]">{d.personalNotes}</p>
                            <p className="mt-0.5 text-[13px] leading-relaxed text-[#1E1D1A]">
                              {rec.personalNotes}
                            </p>
                          </div>
                        )}

                        {rec.attachment && (
                          <div className="pt-0.5">
                            <button
                              type="button"
                              onClick={() => openAttachment(rec)}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E8E4DB] bg-[#FAF9F6] px-3 py-1.5 text-[12px] font-medium text-[#1E1D1A] transition-colors hover:border-[#1F5C50]/40 hover:bg-white cursor-pointer"
                            >
                              <FileText className="size-3.5 text-[#6B655B]" />
                              <span>{rec.attachment}</span>
                              {rec.attachmentSize ? (
                                <span className="text-[11px] text-[#8C8479]">
                                  ({formatPdfSize(rec.attachmentSize)})
                                </span>
                              ) : null}
                            </button>
                          </div>
                        )}
                      </>
                    )}
                  </article>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

/* =====================================================================
   News Story Reader Modal
===================================================================== */
interface NewsStoryModalProps {
  item: CourtNewsItem;
  onClose: () => void;
}

export const NewsStoryModal: React.FC<NewsStoryModalProps> = ({ item, onClose }) => {
  const { language } = useLanguage();
  const ns = LAWYER_I18N[language].modals.newsStory;
  return (
    <ModalShell
      onClose={onClose}
      maxWidthClass="max-w-xl"
      panelClassName="bg-[#FDFCFB] rounded-2xl"
      ariaLabel={item.title}
    >
      <div className="flex items-start justify-between gap-4 border-b border-[#E8E4DB] px-6 py-4">
        <div>
          <div className="flex items-center gap-2.5">
            <StatusBadge label={item.category} tone="green" />
            <span className="text-[13px] text-[#6B655B]">{item.court}</span>
          </div>
          <h2 className="mt-2 font-serif text-[26px] font-semibold leading-[1.18] text-[#1E1D1A]">
            {item.title}
          </h2>
          <p className="mt-1 text-[13px] text-[#6B655B]">{item.footer}</p>
        </div>
        <ModalCloseButton onClick={onClose} />
      </div>

      <div className="space-y-3 overflow-y-auto px-6 py-5 text-[14.5px] leading-relaxed text-[#1E1D1A]">
        <p className="font-medium text-[#4A463F]">{item.summary}</p>
        {item.fullText.map((para, idx) => (
          <p key={idx} className="text-[#2E2C27]">
            {para}
          </p>
        ))}
      </div>

      <div className="flex justify-end border-t border-[#E8E4DB] px-6 py-3.5">
        <PillButton label={ns.done} variant="Primary" size="Small" onClick={onClose} />
      </div>
    </ModalShell>
  );
};
