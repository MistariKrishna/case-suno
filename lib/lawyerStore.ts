/**
 * DEMO BACKEND. Lives in the browser's localStorage so the whole
 * register → admin approval → login flow can be clicked through without a server.
 *
 * Replace every exported function with a real API call.
 * Passwords are NEVER stored here. The real backend must hash them (argon2/bcrypt).
 */
import { useEffect, useState } from "react";

export type ApplicationStatus = "pending" | "more_docs" | "approved" | "rejected";
export type DocKind = "sanad" | "barId" | "cop" | "other";
export type Gender = "female" | "male" | "other" | "na";
export type Lang = "en" | "hi" | "gu";
export type Decision = "approve" | "more_docs" | "reject";

export interface DocMeta {
  kind: DocKind;
  name: string;
  size: number;
  type: string;
  uploadedAt: string;
  dataUrl?: string;
}

export interface AuditEntry {
  at: string;
  text: string;
}

export interface ApplicationInput {
  fullName: string;
  dob: string;
  mobile: string; // 10 digits
  email: string;
  gender: Gender;
  photo?: string; // small data URL (240px)
  barCouncil: string;
  enrolmentNo: string;
  enrolmentDate: string;
  experienceYears: number;
  practiceState?: string;
  city: string;
  primaryCourt: string;
  officeAddress: string;
  alternateMobile?: string;
  bio?: string;
  practiceAreas: string[];
  documents: DocMeta[];
  consents: { verifyEnrolment: boolean; terms: boolean; whatsapp: boolean; productNews: boolean };
  language: Lang;
}

export interface LawyerApplication extends ApplicationInput {
  id: string;
  reference: string;
  status: ApplicationStatus;
  submittedAt: string;
  decidedAt?: string;
  decidedBy?: string;
  remarks?: string;
  checks?: Record<string, boolean>;
  smsAlerts?: boolean;
  audit: AuditEntry[]; // oldest first
}

export interface LocalEnquiryRecord {
  reference: string;
  fullName: string;
  phone: string;
  city?: string;
  category: string;
  language: Lang;
  trackUrl: string;
  createdAt: string;
}

export interface LocalAppointmentRecord {
  id: string;
  name: string;
  phone: string;
  preferredDate: string;
  language: Lang;
  createdAt: string;
}

export interface LawyerSession {
  lawyerId: string;
  name: string;
  at: string;
}

/* ---------------- constants ---------------- */
export const STATUS_LABEL: Record<ApplicationStatus, string> = {
  pending: "Pending",
  more_docs: "More docs asked",
  approved: "Approved",
  rejected: "Rejected",
};

export const GENDER_LABEL: Record<Gender, string> = {
  female: "Female",
  male: "Male",
  other: "Other",
  na: "Prefer not to say",
};

/* Initially serving Gujarat only — Bar Council of Gujarat */
export const BAR_COUNCILS = ["Gujarat"];

export const PRACTICE_AREAS = [
  "Criminal",
  "Civil",
  "Family",
  "Property",
  "Corporate & Commercial",
  "Consumer",
  "Tax",
  "Labour & Service",
  "Cyber",
  "Constitutional",
  "Arbitration",
  "Other",
];

/* Initially serving Gujarat only */
export const INDIAN_STATES = ["Gujarat"] as const;

export const GUJARAT_DISTRICTS = [
  "Ahmedabad",
  "Amreli",
  "Anand",
  "Aravalli",
  "Banaskantha",
  "Bharuch",
  "Bhavnagar",
  "Botad",
  "Chhota Udaipur",
  "Dahod",
  "Dang",
  "Devbhumi Dwarka",
  "Gandhinagar",
  "Gir Somnath",
  "Jamnagar",
  "Junagadh",
  "Kheda",
  "Kutch",
  "Mahisagar",
  "Mehsana",
  "Morbi",
  "Narmada",
  "Navsari",
  "Panchmahal",
  "Patan",
  "Porbandar",
  "Rajkot",
  "Sabarkantha",
  "Surat",
  "Surendranagar",
  "Tapi",
  "Vadodara",
  "Valsad",
] as const;

export type LockedFieldKey =
  | "fullName"
  | "gender"
  | "email"
  | "mobile"
  | "barCouncil"
  | "enrolmentNo"
  | "enrolmentDate";

export const LOCKED_FIELD_LABEL: Record<LockedFieldKey, string> = {
  fullName: "Full Name",
  gender: "Gender",
  email: "Email Address",
  mobile: "Mobile Number",
  barCouncil: "Bar Council",
  enrolmentNo: "Enrolment Number",
  enrolmentDate: "Enrolment Date",
};

export type ChangeRequestStatus = "pending" | "approved" | "rejected";

export interface LockedFieldChangeItem {
  field: LockedFieldKey;
  label: string;
  currentValue: string;
  requestedValue: string;
}

export interface ProfileChangeRequest {
  id: string;
  lawyerId: string;
  lawyerName: string;
  enrolmentNo: string;
  changes: LockedFieldChangeItem[];
  reason: string;
  documents: DocMeta[];
  status: ChangeRequestStatus;
  submittedAt: string;
  decidedAt?: string;
  decidedBy?: string;
  adminRemarks?: string;
}

/* ---------------- storage ---------------- */
/**
 * Central registry of all client-side persistence keys for easy 1-for-1
 * backend API migration.
 */
export const STORAGE_KEYS = {
  applications: "cs_demo_lawyer_apps_v1",
  credentials: "cs_demo_lawyer_creds_v1",
  changeRequests: "cs_demo_lawyer_change_reqs_v1",
  session: "cs_demo_lawyer_session_v1",
  registrationDraft: "cs_demo_lawyer_draft_v1",
  language: "case_suno_lang",
  casesPrefix: "cs_demo_lawyer_cases_v2_",
  newsReadPrefix: "cs_demo_lawyer_news_read_v1_",
  enquiries: "cs_demo_enquiries_v1",
  appointments: "cs_demo_appointments_v1",
  adminDemo: "cs_admin_demo_v1",
} as const;

const KEY = STORAGE_KEYS.applications;
const CREDS_KEY = STORAGE_KEYS.credentials;
const CHANGE_REQS_KEY = STORAGE_KEYS.changeRequests;
const SESSION_KEY = STORAGE_KEYS.session;
const EVENT = "cs-demo-lawyers-changed";

const isBrowser = () => typeof window !== "undefined";
const nowIso = () => new Date().toISOString();
const hoursAgo = (h: number) => new Date(Date.now() - h * 3_600_000).toISOString();

export const normMobile = (v: string) => v.replace(/\D/g, "").slice(-10);
export const normEmail = (v: string) => v.trim().toLowerCase();

/* ---------------- formatting ---------------- */
export function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function formatWhen(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  const time = d.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", hour12: true }).toUpperCase();
  const y = new Date(now);
  y.setDate(now.getDate() - 1);
  if (d.toDateString() === now.toDateString()) return `Today, ${time}`;
  if (d.toDateString() === y.toDateString()) return `Yesterday, ${time}`;
  return `${d.toLocaleDateString("en-IN", { day: "numeric", month: "short" })}, ${time}`;
}

export function formatDate(isoDate: string): string {
  const d = new Date(`${isoDate}T00:00:00`);
  return isNaN(+d) ? isoDate : d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

/** Reads small uploaded files (<= 2 MB) as Data URLs so they persist in localStorage for previewing. */
export function readDocAsDataUrl(file: File): Promise<string | undefined> {
  if (file.size > 2 * 1024 * 1024) return Promise.resolve(undefined);
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : undefined);
    reader.onerror = () => resolve(undefined);
    reader.readAsDataURL(file);
  });
}

/** Converts a base64 Data URL (image, PDF, etc.) to a safe Blob URL for browser viewing. */
export function dataUrlToBlobUrl(dataUrl: string): string | null {
  if (typeof window === "undefined" || !dataUrl.startsWith("data:")) return null;
  try {
    const [header, base64 = ""] = dataUrl.split(",", 2);
    const mimeMatch = header.match(/^data:([^;]+)/i);
    const mime = mimeMatch ? mimeMatch[1] : "application/octet-stream";
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return URL.createObjectURL(new Blob([bytes], { type: mime }));
  } catch {
    return null;
  }
}

/** Opens an uploaded document (PDF or image) in a new browser tab, with a clean summary fallback for seeded demo docs. */
export function openDocMeta(doc: DocMeta, fallbackInfo?: { advocate?: string; barCouncil?: string; enrolmentNo?: string }) {
  if (typeof window === "undefined") return;
  if (doc.dataUrl) {
    const blobUrl = dataUrlToBlobUrl(doc.dataUrl);
    if (blobUrl) {
      window.open(blobUrl, "_blank", "noopener,noreferrer");
      return;
    }
    window.open(doc.dataUrl, "_blank", "noopener,noreferrer");
    return;
  }

  const lines = [
    `CASE SUNO — Registered Document Record`,
    `File: ${doc.name}`,
    `Size: ${doc.size} bytes`,
    `Uploaded: ${formatWhen(doc.uploadedAt)}`,
    ...(fallbackInfo?.advocate ? [`Advocate: ${fallbackInfo.advocate}`] : []),
    ...(fallbackInfo?.barCouncil ? [`Bar Council: ${fallbackInfo.barCouncil}`] : []),
    ...(fallbackInfo?.enrolmentNo ? [`Enrolment No.: ${fallbackInfo.enrolmentNo}`] : []),
  ].join("\n");
  const blobUrl = URL.createObjectURL(new Blob([lines], { type: "text/plain;charset=utf-8" }));
  window.open(blobUrl, "_blank", "noopener,noreferrer");
}

/* ---------------- seed data (demo only) ---------------- */
function seedApp(o: {
  n: number;
  name: string;
  gender: Gender;
  mobile: string;
  email: string;
  council: string;
  enrol: string;
  enrolDate: string;
  years: number;
  city: string;
  court: string;
  officeAddress?: string;
  areas: string[];
  hours: number;
  status: ApplicationStatus;
  docs: DocKind[];
  remarks?: string;
}): LawyerApplication {
  const submittedAt = hoursAgo(o.hours);
  const fileNames: Record<DocKind, string> = { sanad: "Sanad.pdf", barId: "BarID.jpg", cop: "COP.pdf", other: "Other.pdf" };
  const decided = o.status === "approved" || o.status === "rejected" || o.status === "more_docs";
  const decidedAt = decided ? hoursAgo(Math.max(1, o.hours - 6)) : undefined;
  const verb =
    o.status === "approved" ? "Approved, profile activated" : o.status === "rejected" ? "Rejected" : "More documents requested";
  return {
    id: `seed-${o.n}`,
    reference: `CS-2026-${String(4800 + o.n).padStart(5, "0")}`,
    status: o.status,
    submittedAt,
    decidedAt,
    decidedBy: decided ? "Verification team" : undefined,
    remarks: o.remarks,
    fullName: o.name,
    dob: "1986-06-15",
    mobile: o.mobile,
    email: o.email,
    gender: o.gender,
    barCouncil: o.council,
    enrolmentNo: o.enrol,
    enrolmentDate: o.enrolDate,
    experienceYears: o.years,
    practiceState: o.council.includes("Maharashtra") ? "Maharashtra" : o.council.includes("Tamil Nadu") ? "Tamil Nadu" : o.council.includes("Punjab") ? "Punjab" : o.council,
    city: o.city,
    primaryCourt: o.court,
    officeAddress: o.officeAddress ?? `Chamber 14, ${o.court}, ${o.city}`,
    practiceAreas: o.areas,
    documents: o.docs.map((k) => ({
      kind: k,
      name: fileNames[k],
      size: 900_000 + o.n * 130_000,
      type: k === "barId" ? "image/jpeg" : "application/pdf",
      uploadedAt: submittedAt,
    })),
    consents: { verifyEnrolment: true, terms: true, whatsapp: true, productNews: false },
    language: "en",
    audit: [
      { at: submittedAt, text: "Mobile and email verified by OTP" },
      { at: submittedAt, text: "Application submitted by advocate" },
      ...(decidedAt ? [{ at: decidedAt, text: `${verb} by Verification team${o.remarks ? ` · “${o.remarks}”` : ""}` }] : []),
    ],
  };
}

/**
 * COMMON DEMO LAWYER ACCOUNT (not a real lawyer account).
 * Pre-approved and auto-seeded in every new browser, device, and incognito session
 * so anyone can test the Lawyer Panel without registering or waiting for Admin approval.
 */
export const COMMON_DEMO_LAWYER = {
  id: "seed-1",
  fullName: "Meera Joshi",
  email: "meera.joshi@example.in",
  mobile: "9810000001",
  barCouncil: "Gujarat",
  enrolmentNo: "G/1482/2014",
  demoOtp: "123456",
  passwordRule: "Any password with 8+ characters",
  isDemoAccount: true,
} as const;

function seed(): LawyerApplication[] {
  return [
    // COMMON DEMO LAWYER ACCOUNT (approved): meera.joshi@example.in or 9810000001 + any 8+ char password + OTP 123456
    seedApp({ n: 1, name: COMMON_DEMO_LAWYER.fullName, gender: "female", mobile: COMMON_DEMO_LAWYER.mobile, email: COMMON_DEMO_LAWYER.email, council: COMMON_DEMO_LAWYER.barCouncil, enrol: COMMON_DEMO_LAWYER.enrolmentNo, enrolDate: "2014-08-12", years: 12, city: "Ahmedabad", court: "High Court of Gujarat", areas: ["Civil", "Labour & Service"], hours: 96, status: "approved", docs: ["sanad", "barId", "cop"] }),
    seedApp({ n: 2, name: "Arjun Patel", gender: "male", mobile: "9810000002", email: "arjun.patel@example.in", council: "Gujarat", enrol: "G/5521/2018", enrolDate: "2018-03-20", years: 7, city: "Surat", court: "District & Sessions Court, Surat", areas: ["Civil", "Property"], hours: 4, status: "pending", docs: ["sanad", "barId"] }),
    seedApp({ n: 3, name: "Fatima Mansuri", gender: "female", mobile: "9810000003", email: "fatima.m@example.in", council: "Gujarat", enrol: "G/10234/2020", enrolDate: "2020-01-18", years: 5, city: "Vadodara", court: "District Court, Vadodara", areas: ["Family", "Consumer"], hours: 20, status: "pending", docs: ["sanad", "barId"] }),
    seedApp({ n: 4, name: "Karan Jadeja", gender: "male", mobile: "9810000004", email: "karan.j@example.in", council: "Gujarat", enrol: "G/1877/2016", enrolDate: "2016-07-05", years: 9, city: "Rajkot", court: "Commercial Court, Rajkot", areas: ["Corporate & Commercial", "Tax"], hours: 28, status: "more_docs", docs: ["sanad"], remarks: "Please upload the Bar Council of Gujarat ID card." }),
    seedApp({ n: 5, name: "Neha Shah", gender: "female", mobile: "9810000005", email: "neha.shah@example.in", council: "Gujarat", enrol: "G/3310/2019", enrolDate: "2019-09-02", years: 6, city: "Gandhinagar", court: "District & Sessions Court, Gandhinagar", areas: ["Criminal", "Family"], hours: 50, status: "pending", docs: ["sanad", "barId"] }),
    seedApp({ n: 6, name: "Devendra Solanki", gender: "male", mobile: "9810000006", email: "devendra.s@example.in", council: "Gujarat", enrol: "G/7702/2015", enrolDate: "2015-11-11", years: 10, city: "Bhavnagar", court: "Principal Senior Civil Judge, Bhavnagar", areas: ["Criminal", "Constitutional"], hours: 72, status: "pending", docs: ["sanad", "barId"] }),
    seedApp({ n: 7, name: "Rakesh Parmar", gender: "male", mobile: "9810000007", email: "rakesh.p@example.in", council: "Gujarat", enrol: "G/412/2012", enrolDate: "2012-05-30", years: 13, city: "Jamnagar", court: "District Court, Jamnagar", areas: ["Civil"], hours: 120, status: "rejected", docs: ["sanad", "barId"], remarks: "Enrolment number not found on the Bar Council of Gujarat roll." }),
  ];
}

function write(list: LawyerApplication[], notify = true) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    /* storage full / unavailable */
  }
  if (notify) window.dispatchEvent(new Event(EVENT));
}

function read(): LawyerApplication[] {
  if (!isBrowser()) return [];
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) {
      const s = seed();
      write(s, false);
      return s;
    }
    const parsed = JSON.parse(raw) as LawyerApplication[];
    // Refresh legacy pan-India demo seeds to Gujarat seeds while keeping any user-registered accounts
    if (parsed.some((a) => a.id.startsWith("seed-") && a.barCouncil !== "Gujarat")) {
      const userAccounts = parsed.filter((a) => !a.id.startsWith("seed-"));
      const refreshed = [...userAccounts, ...seed()];
      write(refreshed, false);
      return refreshed;
    }
    return parsed;
  } catch {
    return seed();
  }
}

/* ---------------- API surface (backend dev: implement these as endpoints) ---------------- */
export const listApplications = (): LawyerApplication[] => read();

export const getApplication = (id: string): LawyerApplication | null => read().find((a) => a.id === id) ?? null;

/** Most recent application for an email or mobile number */
export function findByIdentifier(identifier: string): LawyerApplication | null {
  const v = identifier.trim();
  const byEmail = v.includes("@");
  const key = byEmail ? normEmail(v) : normMobile(v);
  const matches = read().filter((a) => (byEmail ? normEmail(a.email) === key : normMobile(a.mobile) === key));
  matches.sort((a, b) => +new Date(b.submittedAt) - +new Date(a.submittedAt));
  return matches[0] ?? null;
}

export function createApplication(
  input: ApplicationInput,
): { ok: true; application: LawyerApplication } | { ok: false; error: "duplicate" } {
  const list = read();
  const clash = list.find(
    (a) =>
      a.status !== "rejected" &&
      (normMobile(a.mobile) === normMobile(input.mobile) ||
        (Boolean(normEmail(input.email)) && normEmail(a.email) === normEmail(input.email)) ||
        (a.barCouncil === input.barCouncil && a.enrolmentNo.trim().toLowerCase() === input.enrolmentNo.trim().toLowerCase())),
  );
  if (clash) return { ok: false, error: "duplicate" };

  const at = nowIso();
  const application: LawyerApplication = {
    ...input,
    id: typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `app-${Date.now()}`,
    reference: `CS-${new Date().getFullYear()}-${String(4800 + list.length + 1).padStart(5, "0")}`,
    status: "pending",
    submittedAt: at,
    audit: [
      { at, text: "Contact details provided by advocate" },
      { at, text: `${input.documents.length} document${input.documents.length === 1 ? "" : "s"} uploaded` },
      { at, text: "Application submitted by advocate" },
    ],
  };
  write([...list, application]);
  return { ok: true, application };
}

export function decideApplication(
  id: string,
  decision: Decision,
  remarks: string,
  checks: Record<string, boolean>,
  reviewer: string,
): LawyerApplication | null {
  const list = read();
  const i = list.findIndex((a) => a.id === id);
  if (i < 0) return null;
  const status: ApplicationStatus = decision === "approve" ? "approved" : decision === "reject" ? "rejected" : "more_docs";
  const verb = decision === "approve" ? "Approved, profile activated" : decision === "reject" ? "Rejected" : "More documents requested";
  const note = remarks.trim();
  const at = nowIso();
  const updated: LawyerApplication = {
    ...list[i],
    status,
    remarks: note || undefined,
    checks,
    decidedAt: at,
    decidedBy: reviewer,
    audit: [...list[i].audit, { at, text: `${verb} by ${reviewer}${note ? ` · “${note}”` : ""}` }],
  };
  list[i] = updated;
  write(list);
  return updated;
}

export function resetDemoData() {
  if (!isBrowser()) return;
  try {
    localStorage.removeItem(CREDS_KEY);
    localStorage.removeItem(CHANGE_REQS_KEY);
  } catch {
    /* ignore */
  }
  write(seed());
}

/** Deletes a lawyer application and cleans up associated local demo credentials, cases, change requests, and active session. */
export function deleteApplication(id: string): boolean {
  const list = read();
  const next = list.filter((a) => a.id !== id);
  if (next.length === list.length) return false;

  write(next, false);

  try {
    const creds = readCreds();
    if (id in creds) {
      delete creds[id];
      localStorage.setItem(CREDS_KEY, JSON.stringify(creds));
    }
    localStorage.removeItem(`cs_demo_lawyer_cases_v1_${id}`);
    localStorage.removeItem(`${STORAGE_KEYS.casesPrefix}${id}`);
    localStorage.removeItem(`${STORAGE_KEYS.newsReadPrefix}${id}`);
    const reqs = readChangeRequests().filter((r) => r.lawyerId !== id);
    writeChangeRequests(reqs, false);

    const activeSession = getSession();
    if (activeSession?.lawyerId === id) {
      clearSession();
    }
  } catch {
    /* ignore */
  }

  if (isBrowser()) window.dispatchEvent(new Event(EVENT));
  return true;
}

/* ---------------- editable profile & locked-field change requests ---------------- */
export interface EditableProfilePatch {
  practiceState: string;
  city: string;
  primaryCourt: string;
  practiceAreas: string[];
  experienceYears: number;
  officeAddress: string;
  alternateMobile?: string;
  bio?: string;
  photo?: string;
}

/** Updates ONLY the editable fields of an advocate's profile; locked credentials remain untouched. */
export function updateLawyerProfile(
  lawyerId: string,
  patch: EditableProfilePatch,
): LawyerApplication | null {
  const list = read();
  const idx = list.findIndex((a) => a.id === lawyerId);
  if (idx < 0) return null;

  const updated: LawyerApplication = {
    ...list[idx],
    practiceState: patch.practiceState.trim(),
    city: patch.city.trim(),
    primaryCourt: patch.primaryCourt.trim(),
    practiceAreas: patch.practiceAreas,
    experienceYears: patch.experienceYears,
    officeAddress: patch.officeAddress.trim(),
    alternateMobile: patch.alternateMobile?.trim() || undefined,
    bio: patch.bio?.trim() || undefined,
    photo: patch.photo,
  };
  list[idx] = updated;
  write(list);
  return updated;
}

/** Persist a lawyer's WhatsApp and SMS alert preferences into localStorage. */
export function updateLawyerAlerts(
  lawyerId: string,
  prefs: { whatsapp: boolean; sms: boolean },
): LawyerApplication | null {
  const list = read();
  const idx = list.findIndex((a) => a.id === lawyerId);
  if (idx === -1) return null;
  const current = list[idx];
  const updated: LawyerApplication = {
    ...current,
    consents: {
      ...current.consents,
      whatsapp: prefs.whatsapp,
    },
    smsAlerts: prefs.sms,
  };
  list[idx] = updated;
  write(list);
  return updated;
}

function readChangeRequests(): ProfileChangeRequest[] {
  if (!isBrowser()) return [];
  try {
    const raw = localStorage.getItem(CHANGE_REQS_KEY);
    return raw ? (JSON.parse(raw) as ProfileChangeRequest[]) : [];
  } catch {
    return [];
  }
}

function writeChangeRequests(list: ProfileChangeRequest[], notify = true) {
  try {
    localStorage.setItem(CHANGE_REQS_KEY, JSON.stringify(list));
  } catch {
    /* storage full / unavailable */
  }
  if (notify) window.dispatchEvent(new Event(EVENT));
}

export function listChangeRequests(lawyerId?: string): ProfileChangeRequest[] {
  const all = readChangeRequests().sort(
    (a, b) => +new Date(b.submittedAt) - +new Date(a.submittedAt),
  );
  return lawyerId ? all.filter((r) => r.lawyerId === lawyerId) : all;
}

export function createChangeRequest(input: {
  lawyerId: string;
  changes: LockedFieldChangeItem[];
  reason: string;
  documents: DocMeta[];
}): ProfileChangeRequest | null {
  const app = getApplication(input.lawyerId);
  if (!app || input.changes.length === 0 || input.documents.length === 0) return null;

  const req: ProfileChangeRequest = {
    id: `chg-${Date.now()}`,
    lawyerId: app.id,
    lawyerName: app.fullName,
    enrolmentNo: app.enrolmentNo,
    changes: input.changes,
    reason: input.reason.trim(),
    documents: input.documents,
    status: "pending",
    submittedAt: nowIso(),
  };
  writeChangeRequests([req, ...readChangeRequests()]);
  return req;
}

export function decideChangeRequest(
  requestId: string,
  decision: "approve" | "reject",
  adminRemarks: string,
  reviewer: string,
): ProfileChangeRequest | null {
  const reqs = readChangeRequests();
  const rIdx = reqs.findIndex((r) => r.id === requestId);
  if (rIdx < 0) return null;

  const targetReq = reqs[rIdx];
  const at = nowIso();
  const note = adminRemarks.trim();

  if (decision === "approve") {
    const apps = read();
    const aIdx = apps.findIndex((a) => a.id === targetReq.lawyerId);
    if (aIdx >= 0) {
      const nextApp: LawyerApplication = { ...apps[aIdx] };
      const summaryParts: string[] = [];
      for (const ch of targetReq.changes) {
        if (ch.field === "fullName") nextApp.fullName = ch.requestedValue;
        if (ch.field === "gender") nextApp.gender = ch.requestedValue as Gender;
        if (ch.field === "email") nextApp.email = ch.requestedValue;
        if (ch.field === "mobile") nextApp.mobile = normMobile(ch.requestedValue);
        if (ch.field === "barCouncil") nextApp.barCouncil = ch.requestedValue;
        if (ch.field === "enrolmentNo") nextApp.enrolmentNo = ch.requestedValue;
        if (ch.field === "enrolmentDate") nextApp.enrolmentDate = ch.requestedValue;
        summaryParts.push(`${ch.label}: ${ch.requestedValue}`);
      }
      nextApp.audit = [
        ...nextApp.audit,
        {
          at,
          text: `Profile change request approved by ${reviewer} (${summaryParts.join("; ")})`,
        },
      ];
      apps[aIdx] = nextApp;
      write(apps, false);

      const currentSession = getSession();
      if (currentSession && currentSession.lawyerId === nextApp.id) {
        const persistent = Boolean(localStorage.getItem(SESSION_KEY));
        setSession({ ...currentSession, name: nextApp.fullName }, persistent);
      }
    }
  }

  const updatedReq: ProfileChangeRequest = {
    ...targetReq,
    status: decision === "approve" ? "approved" : "rejected",
    decidedAt: at,
    decidedBy: reviewer,
    adminRemarks: note || undefined,
  };
  reqs[rIdx] = updatedReq;
  writeChangeRequests(reqs, true);
  return updatedReq;
}

/* ---------------- local credentials (demo persistence for re-login) ---------------- */
async function hashPassword(password: string): Promise<string> {
  if (typeof crypto !== "undefined" && crypto.subtle) {
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(password));
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }
  let h = 2166136261;
  for (let i = 0; i < password.length; i++) {
    h ^= password.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `fnv-${(h >>> 0).toString(16)}`;
}

function readCreds(): Record<string, string> {
  if (!isBrowser()) return {};
  try {
    const raw = localStorage.getItem(CREDS_KEY);
    return raw ? (JSON.parse(raw) as Record<string, string>) : {};
  } catch {
    return {};
  }
}

export async function saveLawyerPassword(lawyerId: string, password: string): Promise<void> {
  if (!isBrowser() || !password) return;
  try {
    const creds = readCreds();
    creds[lawyerId] = await hashPassword(password);
    localStorage.setItem(CREDS_KEY, JSON.stringify(creds));
  } catch {
    /* ignore */
  }
}

export async function verifyLawyerPassword(lawyerId: string, password: string): Promise<boolean> {
  const creds = readCreds();
  const expected = creds[lawyerId];
  // Pre-seeded demo accounts (without a registered password) accept any 8+ char password.
  if (!expected) return password.length >= 8;
  return (await hashPassword(password)) === expected;
}

/* ---------------- session (demo only. The real one is an httpOnly cookie) ---------------- */
let memorySession: LawyerSession | null = null;

export function setSession(s: LawyerSession, persistent: boolean) {
  memorySession = s;
  try {
    sessionStorage.removeItem(SESSION_KEY);
    localStorage.removeItem(SESSION_KEY);
    (persistent ? localStorage : sessionStorage).setItem(SESSION_KEY, JSON.stringify(s));
  } catch {
    /* ignore storage-blocked environments; memorySession fallback remains active */
  }
}

export function getSession(): LawyerSession | null {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY) ?? localStorage.getItem(SESSION_KEY);
    if (raw) return JSON.parse(raw) as LawyerSession;
  } catch {
    /* ignore */
  }
  return memorySession;
}

export function clearSession() {
  memorySession = null;
  try {
    sessionStorage.removeItem(SESSION_KEY);
    localStorage.removeItem(SESSION_KEY);
  } catch {
    /* ignore */
  }
}

/* ---------------- live updates (also across browser tabs) ---------------- */
export function subscribe(cb: () => void): () => void {
  if (!isBrowser()) return () => {};
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY || e.key === CHANGE_REQS_KEY || e.key === null) cb();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(EVENT, cb);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(EVENT, cb);
  };
}

export function useApplications() {
  const [apps, setApps] = useState<LawyerApplication[]>([]);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const load = () => {
      setApps(read());
      setReady(true);
    };
    load();
    return subscribe(load);
  }, []);
  return { apps, ready };
}

export function useChangeRequests(lawyerId?: string) {
  const [requests, setRequests] = useState<ProfileChangeRequest[]>([]);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const load = () => {
      setRequests(listChangeRequests(lawyerId));
      setReady(true);
    };
    load();
    return subscribe(load);
  }, [lawyerId]);
  return { requests, ready };
}

/* ---------------- client enquiry mirror & integration snapshot ---------------- */
export function getLocalEnquiries(): LocalEnquiryRecord[] {
  if (!isBrowser()) return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.enquiries);
    return raw ? (JSON.parse(raw) as LocalEnquiryRecord[]) : [];
  } catch {
    return [];
  }
}

export function saveEnquiryLocal(entry: LocalEnquiryRecord) {
  if (!isBrowser()) return;
  try {
    const existing = getLocalEnquiries().filter((item) => item.reference !== entry.reference);
    localStorage.setItem(STORAGE_KEYS.enquiries, JSON.stringify([entry, ...existing].slice(0, 50)));
  } catch {
    /* ignore */
  }
}

export function getLocalAppointments(): LocalAppointmentRecord[] {
  if (!isBrowser()) return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.appointments);
    return raw ? (JSON.parse(raw) as LocalAppointmentRecord[]) : [];
  } catch {
    return [];
  }
}

export function saveAppointmentLocal(entry: LocalAppointmentRecord) {
  if (!isBrowser()) return;
  try {
    const existing = getLocalAppointments();
    localStorage.setItem(STORAGE_KEYS.appointments, JSON.stringify([entry, ...existing].slice(0, 50)));
  } catch {
    /* ignore */
  }
}

/**
 * Returns a JSON-serializable snapshot of all Case Suno data currently stored
 * in browser storage, useful for backend integration and debugging.
 */
export function getLocalStorageSnapshot(): Record<string, unknown> {
  if (!isBrowser()) return {};
  const snapshot: Record<string, unknown> = {
    applications: read(),
    changeRequests: readChangeRequests(),
    session: getSession(),
    language: localStorage.getItem(STORAGE_KEYS.language),
    enquiries: getLocalEnquiries(),
    appointments: getLocalAppointments(),
    casesByLawyer: {} as Record<string, unknown>,
    newsReadByLawyer: {} as Record<string, unknown>,
  };

  try {
    const rawAdmin = localStorage.getItem(STORAGE_KEYS.adminDemo);
    if (rawAdmin) snapshot.adminDemo = JSON.parse(rawAdmin);
  } catch {
    /* ignore */
  }

  try {
    const rawDraft = localStorage.getItem(STORAGE_KEYS.registrationDraft);
    if (rawDraft) snapshot.registrationDraft = JSON.parse(rawDraft);
  } catch {
    /* ignore */
  }

  const casesMap: Record<string, unknown> = {};
  const newsMap: Record<string, unknown> = {};
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (!k) continue;
      if (k.startsWith(STORAGE_KEYS.casesPrefix)) {
        const raw = localStorage.getItem(k);
        if (raw) casesMap[k.slice(STORAGE_KEYS.casesPrefix.length)] = JSON.parse(raw);
      } else if (k.startsWith(STORAGE_KEYS.newsReadPrefix)) {
        const raw = localStorage.getItem(k);
        if (raw) newsMap[k.slice(STORAGE_KEYS.newsReadPrefix.length)] = JSON.parse(raw);
      }
    }
  } catch {
    /* ignore */
  }
  snapshot.casesByLawyer = casesMap;
  snapshot.newsReadByLawyer = newsMap;
  return snapshot;
}