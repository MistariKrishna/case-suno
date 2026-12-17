"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import React, { useState } from "react";
import { createPortal } from "react-dom";
import { CheckCircle2, CreditCard, Inbox, KeyRound, LayoutDashboard, LogOut, Scale, UserCheck, X } from "lucide-react";
import { useApplications, useChangeRequests } from "@/lib/lawyerStore";
import { useAdminDemoState } from "@/lib/adminClientStore";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/enquiries", label: "Requests", icon: Inbox },
  { href: "/admin/verification", label: "Lawyer requests", icon: UserCheck },
  { href: "/admin/lawyers", label: "Lawyers", icon: Scale },
  { href: "/admin/payments", label: "Payments", icon: CreditCard },
];

export function AdminNav({ email, unread }: { email: string; unread: number }) {
  const pathname = usePathname();
  const router = useRouter();
  const [leaving, setLeaving] = useState(false);
  const [pwOpen, setPwOpen] = useState(false);
  const [curPw, setCurPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [pwBusy, setPwBusy] = useState(false);
  const [pwErr, setPwErr] = useState("");
  const [pwOk, setPwOk] = useState(false);

  const submitChangePw = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwErr("");
    setPwOk(false);
    if (newPw.length < 6) {
      setPwErr("New password must be at least 6 characters.");
      return;
    }
    if (newPw !== confirmPw) {
      setPwErr("New passwords do not match.");
      return;
    }
    setPwBusy(true);
    try {
      const res = await fetch("/api/admin/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword: curPw, newPassword: newPw }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Could not update password.");
      setCurPw("");
      setNewPw("");
      setConfirmPw("");
      setPwOk(true);
    } catch (err) {
      setPwErr(err instanceof Error ? err.message : "Could not update password.");
    } finally {
      setPwBusy(false);
    }
  };
  const { unreadCount } = useAdminDemoState();
  const liveUnread = unreadCount ?? unread;
  const { apps } = useApplications();
  const { requests: changeRequests } = useChangeRequests();
  const pendingLawyers =
    apps.filter((a) => a.status === "pending").length +
    changeRequests.filter((r) => r.status === "pending").length;

  const isActive = (href: string, exact?: boolean) => (exact ? pathname === href : pathname.startsWith(href));

  const logout = async () => {
    setLeaving(true);
    await fetch("/api/admin/logout", { method: "POST" });
    router.replace("/admin/login");
    router.refresh();
  };

  return (
    <aside className="sticky top-0 z-30 border-b border-[#E8E4DB] bg-white/90 backdrop-blur-xl lg:h-screen lg:w-[248px] lg:shrink-0 lg:border-b-0 lg:border-r">
      <div className="flex items-center justify-between gap-3 px-4 py-3 lg:block lg:px-5 lg:py-6">
        <Link href="/admin" className="flex items-center gap-2.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.png" alt="CASE SUNO" className="h-10 w-auto" />
          <span className="rounded-full bg-[#1F5C50] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">Admin</span>
        </Link>
        <div className="flex items-center gap-2 lg:hidden">
          <button
            type="button"
            onClick={() => {
              setPwErr("");
              setPwOk(false);
              setPwOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#E8E4DB] px-3 py-1.5 text-xs text-[#6B655B] hover:border-[#1F1E1B] hover:text-[#1F1E1B] cursor-pointer"
          >
            <KeyRound className="h-3.5 w-3.5" /> Password
          </button>
          <button
            type="button"
            onClick={logout}
            disabled={leaving}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#E8E4DB] px-3 py-1.5 text-xs text-[#6B655B] hover:border-[#1F1E1B] hover:text-[#1F1E1B] cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" /> Logout
          </button>
        </div>
      </div>

      <nav className="flex gap-1 overflow-x-auto px-3 pt-1 pb-3 lg:flex-col lg:px-3 lg:pt-0 lg:pb-0 [scrollbar-width:none]">
        {NAV.map(({ href, label, icon: Icon, exact }) => {
          const active = isActive(href, exact);
          return (
            <Link
              key={href}
              href={href}
              className={`group relative flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2.5 text-[13.5px] font-medium transition-all ${
                active ? "bg-[#1F5C50] text-white shadow-[0_8px_20px_-12px_rgba(31,92,80,0.8)]" : "text-[#4A4742] hover:bg-[#F3F1EC] hover:text-[#1F1E1B]"
              }`}
            >
              <Icon className="h-[18px] w-[18px]" />
              {label}
              {label === "Requests" && liveUnread > 0 && (
                <span className={`ml-auto rounded-full px-1.5 text-[10.5px] font-bold ${active ? "bg-white text-[#1F5C50]" : "bg-[#F05A22] text-white"}`}>
                  {liveUnread}
                </span>
              )}
              {label === "Lawyer requests" && pendingLawyers > 0 && (
                <span className={`ml-auto rounded-full px-1.5 text-[10.5px] font-bold ${active ? "bg-white text-[#1F5C50]" : "bg-[#8A6420] text-white"}`}>
                  {pendingLawyers}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="absolute inset-x-0 bottom-0 hidden border-t border-[#F0ECE4] p-4 lg:block space-y-2">
        <p className="truncate text-[11.5px] text-[#8C8479]">{email}</p>
        <button
          type="button"
          onClick={() => {
            setPwErr("");
            setPwOk(false);
            setPwOpen(true);
          }}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#E8E4DB] px-3 py-2 text-xs font-medium text-[#4A4742] transition-colors hover:border-[#1F5C50] hover:text-[#1F5C50] cursor-pointer"
        >
          <KeyRound className="h-3.5 w-3.5" /> Change password
        </button>
        <button
          type="button"
          onClick={logout}
          disabled={leaving}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#E8E4DB] px-3 py-2 text-xs font-medium text-[#4A4742] transition-colors hover:border-[#1F1E1B] hover:text-[#1F1E1B] cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" /> {leaving ? "Signing out…" : "Logout"}
        </button>
      </div>

      {pwOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Change admin password"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
          >
            <form
              onSubmit={submitChangePw}
              className="w-full max-w-sm rounded-2xl border border-[#E8E4DB] bg-white p-6 shadow-xl space-y-3"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-xl font-medium text-[#1E1D1A]">Change admin password</h2>
                <button
                  type="button"
                  onClick={() => setPwOpen(false)}
                  aria-label="Close"
                  className="rounded-full p-1 text-[#8C8479] hover:bg-[#F3F1EC] hover:text-[#1E1D1A] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <p className="text-[12.5px] text-[#6B655B]">Update the password for {email}.</p>
              <input
                type="password"
                required
                autoComplete="current-password"
                value={curPw}
                onChange={(e) => setCurPw(e.target.value)}
                placeholder="Current password"
                className="w-full rounded-xl border border-[#DCD6C9] bg-[#FAF9F6] px-3.5 py-2.5 text-sm outline-none focus:border-[#1F5C50]"
              />
              <input
                type="password"
                required
                minLength={6}
                autoComplete="new-password"
                value={newPw}
                onChange={(e) => setNewPw(e.target.value)}
                placeholder="New password (min 6 chars)"
                className="w-full rounded-xl border border-[#DCD6C9] bg-[#FAF9F6] px-3.5 py-2.5 text-sm outline-none focus:border-[#1F5C50]"
              />
              <input
                type="password"
                required
                minLength={6}
                autoComplete="new-password"
                value={confirmPw}
                onChange={(e) => setConfirmPw(e.target.value)}
                placeholder="Confirm new password"
                className="w-full rounded-xl border border-[#DCD6C9] bg-[#FAF9F6] px-3.5 py-2.5 text-sm outline-none focus:border-[#1F5C50]"
              />
              {pwErr && <p className="rounded-xl bg-rose-50 px-3 py-2 text-[12.5px] text-rose-700">{pwErr}</p>}
              {pwOk && (
                <p className="flex items-center gap-1.5 rounded-xl bg-emerald-50 px-3 py-2 text-[12.5px] text-emerald-800">
                  <CheckCircle2 className="h-4 w-4 shrink-0" /> Password updated successfully.
                </p>
              )}
              <button
                type="submit"
                disabled={pwBusy}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#1F1E1B] px-4 py-2.5 text-[13px] font-medium text-white hover:bg-[#1F5C50] disabled:opacity-60 cursor-pointer"
              >
                <KeyRound className="h-4 w-4" /> {pwBusy ? "Updating…" : "Update password"}
              </button>
            </form>
          </div>,
          document.body,
        )}
    </aside>
  );
}