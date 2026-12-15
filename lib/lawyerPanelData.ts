/**
 * Seeded data and types for the CASE SUNO Lawyer Panel dashboard.
 * Anchored to the demo workspace state (Tue, 1 Dec 2026) and wired to live client state.
 */
import {
  addDaysIso,
  formatDisplayDate,
  formatShortDate,
  isTodayIso,
  isUpcomingIso,
  normalizeToIso,
  relativeLabelFromIso,
  toLocalDate,
} from "./lawyerDates";

export type NavTab = "dashboard" | "search" | "cases" | "calendar" | "news" | "profile";

export type CaseStatus = "api" | "manual" | "mismatch" | "sync_failed";

export interface HearingRecord {
  id: string;
  hearingDate: string;
  nextDateSet: string;
  proceedings: string;
  outcome: string;
  personalNotes?: string;
  attachment?: string;
  attachmentUrl?: string;
  attachmentSize?: number;
}

export interface LawyerCase {
  id: string;
  title: string;
  shortName: string;
  caseNumber: string;
  cnr?: string;
  court: string;
  courtroom?: string;
  subtitle: string;
  /** Canonical YYYY-MM-DD next hearing date */
  dateIso: string;
  dateLabel: string;
  relativeLabel: string;
  dayOfMonth?: number;
  time?: string;
  status: CaseStatus;
  badgeLabel: string;
  isToday?: boolean;
  isUpcoming?: boolean;
  needsAttention?: boolean;
  attentionReason?: string;
  attentionBadgeLabel?: string;
  stage?: string;
  clientName?: string;
  parties?: string;
  externalStatus?: string;
  lastSynced?: string;
  disposed?: boolean;
  diaryDate?: string;
  courtDate?: string;
  notes?: string;
  hearings?: HearingRecord[];
}

export interface CalendarChip {
  caseId: string;
  label: string;
  tone: "green" | "amber" | "red";
}

export interface CalendarDay {
  day: number;
  weekday: string;
  isToday?: boolean;
  isWeekend?: boolean;
  chips: CalendarChip[];
}

export interface CourtNewsItem {
  id: string;
  category: string;
  court: string;
  title: string;
  summary: string;
  footer: string;
  popupMeta: string;
  unread: boolean;
  fullText: string[];
}

export const INITIAL_CASES: LawyerCase[] = [
  {
    id: "case-rajesh",
    title: "Rajesh Patel vs State of Gujarat",
    shortName: "Rajesh",
    caseNumber: "R/CR.MA/1234/2025",
    cnr: "GJHC240048212025",
    court: "High Court of Gujarat",
    courtroom: "Court No. 12",
    subtitle: "R/CR.MA/1234/2025 · High Court of Gujarat · Court No. 12",
    dateIso: "2026-12-01",
    dateLabel: "1 Dec",
    relativeLabel: "Today",
    dayOfMonth: 1,
    time: "10:30 AM",
    status: "api",
    badgeLabel: "API date",
    isToday: true,
    stage: "Arguments on quashing petition",
    clientName: "Rajesh Patel",
    parties: "Rajesh Patel (Applicant) vs. State of Gujarat (Respondent)",
    externalStatus: "Pending — Arguments",
    lastSynced: "01 Dec 2026, 09:42 am",
    courtDate: "1 Dec 2026",
    diaryDate: "1 Dec 2026",
    notes: "Listed at Sr. No. 18 before Hon'ble Court No. 12, Sola. Keep typed synopsis ready.",
    hearings: [
      {
        id: "hr-rajesh-2",
        hearingDate: "18 Nov 2026",
        nextDateSet: "01 Dec 2026",
        proceedings: "Arguments on quashing petition heard in part. Learned APP sought short accommodation to verify settlement affidavit.",
        outcome: "Adjourned to 01-12-2026 for further arguments.",
        personalNotes: "Keep typed synopsis and verified settlement deed ready for Court No. 12.",
        attachment: "Order_Quashing_18Nov2026.pdf",
      },
      {
        id: "hr-rajesh-1",
        hearingDate: "04 Nov 2026",
        nextDateSet: "18 Nov 2026",
        proceedings: "Status report filed by Investigating Officer. Copy supplied to applicant counsel.",
        outcome: "Status report taken on record.",
        personalNotes: "Rejoinder note shared with client over WhatsApp.",
      },
    ],
  },
  {
    id: "case-sharma",
    title: "Navrang Builders Pvt. Ltd. vs Mehta Infrastructure LLP",
    shortName: "Navrang",
    caseNumber: "Com. Suit 4567/2024",
    cnr: "GJAH020118422024",
    court: "City Civil Court, Ahmedabad",
    subtitle: "Com. Suit 4567/2024 · City Civil Court, Ahmedabad",
    dateIso: "2026-12-01",
    dateLabel: "1 Dec",
    relativeLabel: "Today",
    dayOfMonth: 1,
    time: "11:45 AM",
    status: "api",
    badgeLabel: "API date",
    isToday: true,
    stage: "Framing of issues",
    clientName: "Navrang Builders Pvt. Ltd.",
    parties: "Navrang Builders Pvt. Ltd. (Plaintiff) vs. Mehta Infrastructure LLP (Defendant)",
    externalStatus: "Pending — Framing of Issues",
    lastSynced: "01 Dec 2026, 09:42 am",
    courtDate: "1 Dec 2026",
    diaryDate: "1 Dec 2026",
    notes: "Draft issues circulated to opposing counsel on 28 Nov. Affidavit of admission/denial filed.",
    hearings: [
      {
        id: "hr-sharma-2",
        hearingDate: "14 Nov 2026",
        nextDateSet: "01 Dec 2026",
        proceedings: "Affidavit of admission and denial of documents filed by both parties under Order XI CPC.",
        outcome: "Posted to 01-12-2026 for framing of issues.",
        personalNotes: "Carry draft proposed issues (6 copies).",
        attachment: "Draft_Issues_14Nov2026.pdf",
      },
      {
        id: "hr-sharma-1",
        hearingDate: "29 Oct 2026",
        nextDateSet: "14 Nov 2026",
        proceedings: "Case management hearing conducted; timeline for document inspection fixed.",
        outcome: "Directions issued for admission/denial.",
        personalNotes: "Client confirmed ledger reconciliation.",
      },
    ],
  },
  {
    id: "case-brightline",
    title: "Brightline Foods Pvt. Ltd. vs Annapurna Agro Exports",
    shortName: "Brightline",
    caseNumber: "CS(COMM) 4567/2025",
    court: "High Court of Gujarat",
    courtroom: "Court No. 28",
    subtitle: "CS(COMM) 4567/2025 · High Court of Gujarat · Court No. 28",
    dateIso: "2026-12-02",
    dateLabel: "2 Dec",
    relativeLabel: "Tomorrow",
    dayOfMonth: 2,
    time: "2:00 PM",
    status: "api",
    badgeLabel: "API date",
    isUpcoming: true,
    stage: "Interim injunction hearing",
    clientName: "Brightline Foods Pvt. Ltd.",
    courtDate: "2 Dec 2026",
    diaryDate: "2 Dec 2026",
    notes: "Reply to Order XXXIX Rule 1 & 2 application taken on record.",
  },
  {
    id: "case-lakshmi",
    title: "Lakshmi Textiles vs Commissioner of State Tax, Gujarat",
    shortName: "Lakshmi",
    caseNumber: "R/SCA/3344/2024",
    court: "High Court of Gujarat",
    subtitle: "R/SCA/3344/2024 · High Court of Gujarat",
    dateIso: "2026-12-04",
    dateLabel: "4 Dec",
    relativeLabel: "In 3 days",
    dayOfMonth: 4,
    time: "10:45 AM",
    status: "api",
    badgeLabel: "API date",
    isUpcoming: true,
    needsAttention: true,
    attentionReason: "Last refresh failed — saved data unchanged",
    attentionBadgeLabel: "Sync failed",
    stage: "Counter-affidavit & stay extension",
    clientName: "Lakshmi Textiles",
    courtDate: "4 Dec 2026",
    diaryDate: "4 Dec 2026",
    notes: "eCourts Gujarat High Court portal timed out during the 06:00 AM sync; saved hearing date remains 4 Dec.",
  },
  {
    id: "case-anita",
    title: "Anita Desai vs State of Gujarat & Ors.",
    shortName: "Anita",
    caseNumber: "R/SCA/7890/2023",
    court: "High Court of Gujarat",
    courtroom: "Court Hall 3",
    subtitle: "R/SCA/7890/2023 · High Court of Gujarat · Court Hall 3",
    dateIso: "2026-12-06",
    dateLabel: "6 Dec",
    relativeLabel: "In 5 days",
    dayOfMonth: 6,
    time: "10:30 AM",
    status: "manual",
    badgeLabel: "Manual – awaiting verification",
    isUpcoming: true,
    stage: "Final disposal",
    clientName: "Anita Desai",
    diaryDate: "6 Dec 2026",
    notes: "Entered manually from court master's cause list note; awaiting eCourts API confirmation.",
  },
  {
    id: "case-imran",
    title: "Mohd. Imran vs Rameshchandra Shah",
    shortName: "Mohd. Imran",
    caseNumber: "SCS/1122/2025",
    court: "Principal Senior Civil Judge, Vadodara",
    subtitle: "SCS/1122/2025 · Principal Senior Civil Judge, Vadodara",
    dateIso: "2026-12-10",
    dateLabel: "10 Dec",
    relativeLabel: "In 9 days",
    dayOfMonth: 10,
    time: "11:00 AM",
    status: "mismatch",
    badgeLabel: "Date mismatch",
    isUpcoming: true,
    needsAttention: true,
    attentionReason: "Court date differs from your date — choose one",
    attentionBadgeLabel: "Date mismatch",
    stage: "Plaintiff's evidence (PW-1)",
    clientName: "Mohd. Imran",
    courtDate: "10 Dec 2026",
    diaryDate: "12 Dec 2026",
    notes: "eCourts shows 10 Dec 2026 while your diary entry records 12 Dec 2026. Confirm which date to keep.",
  },
  {
    id: "case-vikram",
    title: "Vikram Gohil vs Ahmedabad Urban Development Authority",
    shortName: "Vikram",
    caseNumber: "R/SCA/1212/2025",
    court: "District Court, Ahmedabad (Rural)",
    subtitle: "R/SCA/1212/2025 · District Court, Ahmedabad (Rural)",
    dateIso: "2026-12-15",
    dateLabel: "15 Dec",
    relativeLabel: "In 14 days",
    dayOfMonth: 15,
    time: "10:45 AM",
    status: "api",
    badgeLabel: "API date",
    isUpcoming: true,
    stage: "Admission & notice",
    clientName: "Vikram Gohil",
    courtDate: "15 Dec 2026",
    diaryDate: "15 Dec 2026",
    notes: "Copy of petition served on standing counsel for AUDA.",
  },
  {
    id: "case-kapoor",
    title: "Kothari Holdings Ltd. vs Gujarat Maritime Board",
    shortName: "Kothari",
    caseNumber: "ARB.P. 891/2025",
    court: "Commercial Court, Rajkot",
    courtroom: "Court No. 7",
    subtitle: "ARB.P. 891/2025 · Commercial Court, Rajkot · Court No. 7",
    dateIso: "2026-12-18",
    dateLabel: "18 Dec",
    relativeLabel: "In 17 days",
    dayOfMonth: 18,
    time: "10:30 AM",
    status: "api",
    badgeLabel: "API date",
    stage: "Section 11 appointment",
    clientName: "Kothari Holdings Ltd.",
    courtDate: "18 Dec 2026",
    diaryDate: "18 Dec 2026",
  },
  {
    id: "case-desai",
    title: "Meera Desai vs Surat Municipal Corporation",
    shortName: "Meera Desai",
    caseNumber: "SCA 2041/2024",
    court: "High Court of Gujarat",
    subtitle: "SCA 2041/2024 · High Court of Gujarat",
    dateIso: "2026-12-22",
    dateLabel: "22 Dec",
    relativeLabel: "In 21 days",
    dayOfMonth: 22,
    time: "11:00 AM",
    status: "api",
    badgeLabel: "API date",
    stage: "Compliance affidavit",
    clientName: "Meera Desai",
    courtDate: "22 Dec 2026",
    diaryDate: "22 Dec 2026",
  },
];

export const INITIAL_CALENDAR_DAYS: CalendarDay[] = [
  {
    day: 1,
    weekday: "Today",
    isToday: true,
    chips: [
      { caseId: "case-rajesh", label: "Rajesh", tone: "green" },
      { caseId: "case-sharma", label: "Sharma", tone: "green" },
    ],
  },
  {
    day: 2,
    weekday: "Wed",
    chips: [{ caseId: "case-brightline", label: "Brightline", tone: "green" }],
  },
  { day: 3, weekday: "Thu", chips: [] },
  {
    day: 4,
    weekday: "Fri",
    chips: [{ caseId: "case-lakshmi", label: "Lakshmi", tone: "green" }],
  },
  { day: 5, weekday: "Sat", isWeekend: true, chips: [] },
  {
    day: 6,
    weekday: "Sun",
    isWeekend: true,
    chips: [{ caseId: "case-anita", label: "Anita", tone: "amber" }],
  },
  { day: 7, weekday: "Mon", chips: [] },
  { day: 8, weekday: "Tue", chips: [] },
  { day: 9, weekday: "Wed", chips: [] },
  {
    day: 10,
    weekday: "Thu",
    chips: [{ caseId: "case-imran", label: "Mohd. Imran", tone: "red" }],
  },
  { day: 11, weekday: "Fri", chips: [] },
  { day: 12, weekday: "Sat", isWeekend: true, chips: [] },
  { day: 13, weekday: "Sun", isWeekend: true, chips: [] },
  {
    day: 14,
    weekday: "Mon",
    chips: [{ caseId: "case-vikram", label: "Vikram", tone: "green" }],
  },
];

export const INITIAL_NEWS: CourtNewsItem[] = [
  {
    id: "news-gujarat-mentioning",
    category: "Gujarat HC",
    court: "High Court of Gujarat",
    title: "Gujarat High Court revises procedure for mentioning urgent matters",
    summary:
      "Advocates must now submit a short urgency note through the online mentioning portal before 10:30 AM for same-day listing.",
    footer: "Today · 3 min read",
    popupMeta: "High Court of Gujarat · Today",
    unread: true,
    fullText: [
      "The Registry of the High Court of Gujarat at Sola, Ahmedabad has issued an updated circular streamlining oral mentioning of urgent fresh and pending matters.",
      "Under the revised protocol, Counsel must upload a concise one-page urgency proforma on the High Court mentioning portal prior to 10:30 AM on the day of mentioning, attaching the filing stamp number and the specific interim relief sought.",
      "Matters involving personal liberty, imminent demolition, or time-bound statutory deadlines will continue to be placed for same-day or next-day listing after scrutiny by the mentioning officer.",
    ],
  },
  {
    id: "news-ahmedabad-hybrid",
    category: "Ahmedabad",
    court: "City Civil & Sessions Court, Ahmedabad",
    title: "Hybrid hearings to continue across Gujarat district courts through winter break",
    summary:
      "Counsel may continue to join hearings by video link on request, subject to the presiding officer’s approval.",
    footer: "Yesterday · 2 min read",
    popupMeta: "City Civil Court, Ahmedabad · Yesterday",
    unread: true,
    fullText: [
      "In an administrative notification issued for all Gujarat District & Taluka Courts, the High Court has confirmed that hybrid video-conferencing facilities will remain operational during the upcoming recess for urgent vacation benches.",
      "Advocates seeking virtual appearance should email the concerned Registrar or submit a request via the e-filing portal at least 24 hours before the scheduled sitting.",
    ],
  },
  {
    id: "news-ecourts-purpose",
    category: "Practice",
    court: "Gujarat eCourts Services",
    title: "Case status pages now show the purpose of the next hearing",
    summary: "The next-date field now carries a short purpose, such as Evidence, Arguments or Orders.",
    footer: "Yesterday · 2 min read",
    popupMeta: "Gujarat eCourts Services · Yesterday",
    unread: true,
    fullText: [
      "The eCourts Services Phase III update now exposes the structured stage/purpose label alongside the next hearing date across the High Court of Gujarat and District Court CIS endpoints.",
      "CASE SUNO automatically pulls this purpose field during scheduled court syncs so you can distinguish procedural dates from substantive argument or evidence sittings at a glance.",
    ],
  },
  {
    id: "news-surat-efiling",
    category: "Surat",
    court: "District & Sessions Court, Surat",
    title: "Mandatory e-filing extended to commercial suits and tax appeals in Gujarat",
    summary:
      "All fresh commercial division suits and writ petitions across Ahmedabad, Surat, Vadodara and Rajkot must carry OCR-enabled PDFs.",
    footer: "29 Nov · 3 min read",
    popupMeta: "District Court, Surat · 29 Nov",
    unread: true,
    fullText: [
      "Gujarat Commercial Courts have notified that fresh suits and appeals relating to GST, commercial contracts, and recovery will transition to mandatory e-filing starting next month.",
      "Counsel are advised to bookmark PDF annexures and include searchable OCR text to avoid Registry defects.",
    ],
  },
  {
    id: "news-gujarat-causelist",
    category: "Gujarat HC",
    court: "High Court of Gujarat",
    title: "Real-time display board API updated for Sola benches & District Courts",
    summary: "Serial numbers now refresh every 45 seconds with chamber sitting alerts.",
    footer: "28 Nov · 2 min read",
    popupMeta: "High Court of Gujarat · 28 Nov",
    unread: true,
    fullText: [
      "The High Court of Gujarat IT cell has upgraded its live display board feed across courtrooms in Sola and major district complexes, reducing polling latency and flagging special bench sittings.",
    ],
  },
  {
    id: "news-vadodara-vc",
    category: "Vadodara",
    court: "District Court, Vadodara",
    title: "Standardised dress and camera norms issued for virtual appearances",
    summary: "Brief practice direction clarifies link sharing and mute etiquette for outstation advocates across Gujarat.",
    footer: "27 Nov · 2 min read",
    popupMeta: "District Court, Vadodara · 27 Nov",
    unread: true,
    fullText: [
      "A concise circular outlines virtual appearance etiquette for counsel joining Ahmedabad, Surat, Vadodara, and Rajkot courts remotely.",
    ],
  },
  {
    id: "news-rajkot-commercial",
    category: "Rajkot",
    court: "Commercial Court, Rajkot",
    title: "Expedited timelines for filing affidavits of admission and denial in commercial suits",
    summary: "Commercial divisions across Gujarat reiterate strict 15-day adherence prior to case management hearings.",
    footer: "25 Nov · 3 min read",
    popupMeta: "Commercial Court, Rajkot · 25 Nov",
    unread: true,
    fullText: [
      "Commercial benches have reminded litigants that failure to file timely statements of admission and denial may attract costs at the Case Management Hearing stage.",
    ],
  },
  {
    id: "news-bar-council-gujarat",
    category: "Bar Council of Gujarat",
    court: "Bar Council of Gujarat",
    title: "Annual Certificate of Practice verification window opens for Gujarat enrolments",
    summary: "Advocates enrolled with the Bar Council of Gujarat can submit digital COP renewals online.",
    footer: "24 Nov · 2 min read",
    popupMeta: "Bar Council of Gujarat · 24 Nov",
    unread: true,
    fullText: [
      "Advocates enrolled with the Bar Council of Gujarat between 2016 and 2021 can complete their five-year Certificate of Practice verification digitally via the state Bar Council portal.",
    ],
  },
];

export const SEARCHABLE_ECORTS_RECORDS = [
  {
    id: "ext-1",
    title: "Arvind Mehta vs Ahmedabad Municipal Corporation",
    caseNumber: "R/SCA/9012/2025",
    court: "High Court of Gujarat",
    courtroom: "Court No. 15",
    nextDate: "9 Dec",
    relativeLabel: "In 8 days",
    dayOfMonth: 9,
    stage: "Notice & status report",
  },
  {
    id: "ext-2",
    title: "Surya Renewable Energy Ltd. vs GUVNL & Anr.",
    caseNumber: "R/SCA/14420/2025",
    court: "District Court, Surat",
    courtroom: "Court Hall 6",
    nextDate: "11 Dec",
    relativeLabel: "In 10 days",
    dayOfMonth: 11,
    stage: "Counter-affidavit",
  },
  {
    id: "ext-3",
    title: "Nisha Trivedi vs State of Gujarat",
    caseNumber: "R/CR.A/671/2024",
    court: "City Civil Court, Ahmedabad",
    courtroom: "Court No. 4",
    nextDate: "12 Dec",
    relativeLabel: "In 11 days",
    dayOfMonth: 12,
    stage: "Bail application hearing",
  },
];

export type CalendarHearingKind = "verified" | "manual" | "pending" | "mismatch";

export interface CalendarHearing {
  id: string;
  /** YYYY-MM-DD */
  dateKey: string;
  title: string;
  caseNumber: string;
  court: string;
  courtroom: string;
  time: string;
  kind: CalendarHearingKind;
  caseId?: string;
}

const makeHearing = (
  id: string,
  dateKey: string,
  title: string,
  caseNumber: string,
  court: string,
  courtroom: string,
  time: string,
  kind: CalendarHearingKind,
  caseId?: string,
): CalendarHearing => ({ id, dateKey, title, caseNumber, court, courtroom, time, kind, caseId });

export const INITIAL_MONTH_HEARINGS: CalendarHearing[] = [
  // Additional Dec 2026 Gujarat chamber hearings (core cases come directly from `cases` via `dateIso`)
  makeHearing("cal-1c", "2026-12-01", "Kiran Plastics vs State of Gujarat", "R/SCA/4120/2025", "High Court of Gujarat", "Court 19", "2:30 PM", "verified"),

  makeHearing("cal-3a", "2026-12-03", "Arjun Jadeja vs State of Gujarat", "CR.MA 5109/2025", "District Court, Rajkot", "Court 6", "11:15 AM", "verified"),

  makeHearing("cal-4b", "2026-12-04", "Mehta Exports vs Commissioner of State Tax", "TAXAP 19/2025", "High Court of Gujarat", "Court 11", "2:00 PM", "verified"),

  makeHearing("cal-8a", "2026-12-08", "Desai vs Desai", "FAM.APP 88/2025", "Family Court, Ahmedabad", "Court 4", "10:30 AM", "verified"),
  makeHearing("cal-8b", "2026-12-08", "Kapadia Textiles vs State of Gujarat", "R/SCA/2291/2026", "High Court of Gujarat", "Court 21", "11:00 AM", "verified"),
  makeHearing("cal-8c", "2026-12-08", "Rao vs Mehta Builders", "CS(COMM) 145/2025", "Commercial Court, Surat", "Court 9", "2:15 PM", "manual"),
  makeHearing("cal-8d", "2026-12-08", "State vs Ajay Vaghela", "SC 301/2024", "Sessions Court, Mirzapur", "Court 31", "3:00 PM", "pending"),

  makeHearing("cal-9a", "2026-12-09", "Arvind Mehta vs Ahmedabad Municipal Corp.", "R/SCA/9012/2025", "High Court of Gujarat", "Court 15", "11:30 AM", "verified"),

  makeHearing("cal-10a", "2026-12-10", "Neha Bhatt vs HDFC Bank Ltd.", "CC 889/2025", "Consumer Commission, Ahmedabad", "Bench 2", "10:30 AM", "verified"),

  makeHearing("cal-15b", "2026-12-15", "Bhatia Logistics vs Gujarat Agro Corp.", "ARB.P. 512/2025", "High Court of Gujarat", "Court 11", "2:30 PM", "verified"),

  makeHearing("cal-17b", "2026-12-17", "Patel Agro vs State of Gujarat", "SCA 1920/2025", "High Court of Gujarat", "Court 7", "11:30 AM", "verified"),
  makeHearing("cal-17c", "2026-12-17", "Sheth vs Sheth", "HMA 412/2024", "Family Court, Vadodara", "Court 2", "2:00 PM", "manual"),

  makeHearing("cal-21a", "2026-12-21", "Nisha Trivedi vs State of Gujarat", "R/CR.A/671/2024", "City Civil Court, Ahmedabad", "Court 4", "10:30 AM", "verified"),
  makeHearing("cal-21b", "2026-12-21", "Oza Exports vs State Tax Officer", "TAXAP 32/2025", "High Court of Gujarat", "Court 16", "2:15 PM", "verified"),

  makeHearing("cal-23a", "2026-12-23", "Verma Constructions vs R&B Dept., Gujarat", "CS(COMM) 701/2025", "High Court of Gujarat", "Court 24", "10:30 AM", "verified"),
  makeHearing("cal-23b", "2026-12-23", "Ritu Thakkar vs AMC", "R/SCA/6102/2025", "High Court of Gujarat", "Court 12", "12:00 PM", "verified"),

  makeHearing("cal-28a", "2026-12-28", "Global Freight vs Kandla Port Authority", "COM.AP 18/2025", "District Court, Gandhidham", "Court 18", "11:00 AM", "verified"),

  makeHearing("cal-29a", "2026-12-29", "Kulkarni vs State of Gujarat", "R/SCA/3890/2025", "High Court of Gujarat", "Court 9", "10:45 AM", "verified"),
  makeHearing("cal-29b", "2026-12-29", "Saurashtra Metals vs Axis Bank", "OA 211/2025", "DRT-II, Ahmedabad", "Tribunal 2", "2:30 PM", "verified"),

  makeHearing("cal-30a", "2026-12-30", "Jindal Infrastructure vs GSRDC", "OMP(COMM) 94/2025", "District Court, Gandhinagar", "Court 14", "10:30 AM", "verified"),

  // Nov 2026 sample hearings
  makeHearing("cal-nov-18", "2026-11-18", "Desai vs Desai", "FAM.APP 88/2025", "Family Court, Ahmedabad", "Court 4", "10:30 AM", "verified"),
  makeHearing("cal-nov-24", "2026-11-24", "Rajesh Patel vs State of Gujarat", "R/CR.MA/1234/2025", "High Court of Gujarat", "Court No. 12", "11:00 AM", "verified"),

  // Jan 2027 sample hearings
  makeHearing("cal-jan-05", "2027-01-05", "Kapadia Textiles vs State of Gujarat", "R/SCA/2291/2026", "High Court of Gujarat", "Court 21", "10:30 AM", "verified"),
  makeHearing("cal-jan-12", "2027-01-12", "Brightline Foods Pvt. Ltd. vs Annapurna Agro Exports", "CS(COMM) 4567/2025", "High Court of Gujarat", "Court 28", "2:00 PM", "verified"),
];

/**
 * Ensures any persisted LawyerCase object has consistent dateIso, dateLabel,
 * relativeLabel, and strictly chronological hearing records.
 */
export function normalizeLawyerCase(c: LawyerCase): LawyerCase {
  const dateIso = c.dateIso
    ? normalizeToIso(c.dateIso)
    : c.id === "case-vikram"
      ? "2026-12-15"
      : normalizeToIso(c.dateLabel || c.courtDate || c.diaryDate);

  const sanitizedHearings = c.hearings?.map((h) => {
    const hIso = normalizeToIso(h.hearingDate);
    let nIso = normalizeToIso(h.nextDateSet);
    if (nIso <= hIso) {
      nIso = addDaysIso(hIso, 14);
    }
    return {
      ...h,
      hearingDate: formatDisplayDate(hIso),
      nextDateSet: formatDisplayDate(nIso),
    };
  });

  return {
    ...c,
    dateIso,
    dateLabel: formatShortDate(dateIso),
    relativeLabel: relativeLabelFromIso(dateIso),
    dayOfMonth: toLocalDate(dateIso).getDate(),
    isToday: isTodayIso(dateIso),
    isUpcoming: isUpcomingIso(dateIso),
    hearings: sanitizedHearings,
  };
}
