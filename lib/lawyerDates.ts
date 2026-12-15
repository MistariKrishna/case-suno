/**
 * Single source of truth for Lawyer Panel dates (timezone-safe local YYYY-MM-DD math).
 * Anchored to the workspace demo date: Tue, 1 Dec 2026.
 */

export const ANCHOR_TODAY_ISO = "2026-12-01";
export const ANCHOR_TODAY_LABEL = "Tue, 1 Dec 2026";

export const MONTHS_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

export const MONTHS_FULL = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

const pad2 = (n: number) => String(n).padStart(2, "0");

export function toLocalDate(iso: string): Date {
  const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return new Date(2026, 11, 1);
  return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
}

export function dateToIso(d: Date): string {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

export function normalizeToIso(raw?: string, fallbackIso = ANCHOR_TODAY_ISO): string {
  if (!raw) return fallbackIso;
  const trimmed = raw.trim();
  const isoMatch = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (isoMatch) {
    const y = Number(isoMatch[1]);
    const mo = Number(isoMatch[2]);
    const da = Number(isoMatch[3]);
    const check = new Date(y, mo - 1, da);
    if (check.getFullYear() === y && check.getMonth() === mo - 1 && check.getDate() === da) {
      return `${y}-${pad2(mo)}-${pad2(da)}`;
    }
  }

  const dmyMatch = trimmed.match(/^(\d{1,2})\s+([A-Za-z]{3})(?:\s+(\d{4}))?$/);
  if (dmyMatch) {
    const day = Number(dmyMatch[1]);
    const monthIdx = MONTHS_SHORT.findIndex((m) => m.toLowerCase() === dmyMatch[2].toLowerCase());
    const year = dmyMatch[3] ? Number(dmyMatch[3]) : 2026;
    if (monthIdx >= 0 && day >= 1 && day <= 31) {
      return dateToIso(new Date(year, monthIdx, day));
    }
  }

  return fallbackIso;
}

export function formatDisplayDate(raw?: string): string {
  const d = toLocalDate(normalizeToIso(raw));
  return `${pad2(d.getDate())} ${MONTHS_SHORT[d.getMonth()]} ${d.getFullYear()}`;
}

export function formatShortDate(raw?: string): string {
  const d = toLocalDate(normalizeToIso(raw));
  return `${d.getDate()} ${MONTHS_SHORT[d.getMonth()]}`;
}

export function formatWeekdayHeading(iso: string): string {
  const d = toLocalDate(normalizeToIso(iso));
  const weekday = d.toLocaleDateString("en-US", { weekday: "short" });
  return `${weekday}, ${d.getDate()} ${MONTHS_SHORT[d.getMonth()]} ${d.getFullYear()}`;
}

export function addDaysIso(raw: string, days: number): string {
  const d = toLocalDate(normalizeToIso(raw));
  d.setDate(d.getDate() + days);
  return dateToIso(d);
}

export function diffDaysFromToday(raw: string): number {
  const target = toLocalDate(normalizeToIso(raw));
  const today = toLocalDate(ANCHOR_TODAY_ISO);
  return Math.round((target.getTime() - today.getTime()) / 86_400_000);
}

export function relativeLabelFromIso(raw: string): string {
  const diff = diffDaysFromToday(raw);
  if (diff === 0) return "Today";
  if (diff === 1) return "Tomorrow";
  if (diff > 1) return `In ${diff} days`;
  if (diff === -1) return "Yesterday";
  return `${Math.abs(diff)} days ago`;
}

export function isTodayIso(raw?: string): boolean {
  if (!raw) return false;
  return diffDaysFromToday(raw) === 0;
}

export function isWithinNext7DaysIso(raw?: string): boolean {
  if (!raw) return false;
  const d = diffDaysFromToday(raw);
  return d >= 1 && d <= 7;
}

export function isUpcomingIso(raw?: string): boolean {
  if (!raw) return false;
  const d = diffDaysFromToday(raw);
  return d >= 1 && d <= 14;
}
