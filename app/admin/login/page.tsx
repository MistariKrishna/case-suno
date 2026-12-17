"use client";

import { useRouter } from "next/navigation";
import React, { useState } from "react";
import { ArrowLeft, CheckCircle2, KeyRound, Lock, Mail } from "lucide-react";

type Mode = "login" | "forgot" | "reset";

const inputCls =
  "w-full rounded-xl border border-[#DCD6C9] bg-[#FAF9F6] px-3.5 py-3 text-[15px] outline-none transition-all focus:border-[#1F5C50]/50 focus:bg-white focus:ring-4 focus:ring-[#1F5C50]/10";

export default function AdminLoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("login");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);

  // Forgot / Reset password state
  const [maskedEmail, setMaskedEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const submitLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setNotice("");
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Login failed");
      router.replace("/admin");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
      setLoading(false);
    }
  };

  const submitForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setNotice("");
    try {
      const res = await fetch("/api/admin/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Could not send reset code.");
      setMaskedEmail(data.maskedEmail || email);
      setOtp("");
      setNewPassword("");
      setConfirmPassword("");
      setMode("reset");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send reset code.");
    } finally {
      setLoading(false);
    }
  };

  const submitReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!/^\d{6}$/.test(otp.trim())) {
      setError("Enter the 6-digit verification code.");
      return;
    }
    if (newPassword.length < 6) {
      setError("New password must be at least 6 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/admin/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ otp: otp.trim(), newPassword }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Could not reset password.");
      setPassword("");
      setMode("login");
      setNotice("Password updated. You can now sign in with your new password.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not reset password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-[#F6F1E7] via-[#FAF9F6] to-[#EDE7DC] p-4">
      <div aria-hidden="true" className="cs-blob pointer-events-none absolute -left-24 -top-24 h-96 w-96 rounded-full bg-[#C9A45C]/15 blur-3xl" />
      <div aria-hidden="true" className="cs-blob pointer-events-none absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-[#1F5C50]/15 blur-3xl" />

      {mode === "login" && (
        <form
          onSubmit={submitLogin}
          className="cs-modal-panel relative w-full max-w-sm rounded-3xl border border-white/70 bg-white/80 p-7 shadow-[0_30px_80px_-30px_rgba(31,30,27,0.4)] backdrop-blur-xl"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.png" alt="CASE SUNO" className="h-10 w-auto" />
          <h1 className="mt-6 font-serif text-2xl font-medium text-[#1E1D1A]">Admin sign in</h1>
          <p className="mt-1 text-[13px] text-[#6B655B]">Manage client requests, payments and referrals.</p>

          {notice && (
            <p className="mt-4 flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2 text-[12.5px] text-emerald-800">
              <CheckCircle2 className="h-4 w-4 shrink-0" /> {notice}
            </p>
          )}

          <div className="mt-6 space-y-3">
            <input
              type="email"
              required
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email"
              className={inputCls}
            />
            <input
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className={inputCls}
            />
          </div>

          <div className="mt-2.5 flex justify-end">
            <button
              type="button"
              onClick={() => {
                setError("");
                setNotice("");
                setMode("forgot");
              }}
              className="text-[12.5px] font-medium text-[#1F5C50] hover:underline cursor-pointer"
            >
              Forgot password?
            </button>
          </div>

          {error && <p className="mt-3 rounded-xl bg-rose-50 px-3 py-2 text-[12.5px] text-rose-700">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="cs-press mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#1F1E1B] px-4 py-3 text-[14px] font-medium text-white hover:bg-[#1F5C50] disabled:opacity-60 cursor-pointer"
          >
            <Lock className="h-4 w-4" /> {loading ? "Signing in…" : "Sign in"}
          </button>
        </form>
      )}

      {mode === "forgot" && (
        <form
          onSubmit={submitForgot}
          className="cs-modal-panel relative w-full max-w-sm rounded-3xl border border-white/70 bg-white/80 p-7 shadow-[0_30px_80px_-30px_rgba(31,30,27,0.4)] backdrop-blur-xl"
        >
          <button
            type="button"
            onClick={() => {
              setError("");
              setMode("login");
            }}
            className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#1F5C50] hover:underline cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to sign in
          </button>

          <h1 className="mt-5 font-serif text-2xl font-medium text-[#1E1D1A]">Reset admin password</h1>
          <p className="mt-1 text-[13px] text-[#6B655B]">
            Enter your admin email address to receive a 6-digit verification code.
          </p>

          <div className="mt-5">
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Admin email"
              className={inputCls}
            />
          </div>

          {error && <p className="mt-3 rounded-xl bg-rose-50 px-3 py-2 text-[12.5px] text-rose-700">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="cs-press mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#1F1E1B] px-4 py-3 text-[14px] font-medium text-white hover:bg-[#1F5C50] disabled:opacity-60 cursor-pointer"
          >
            <Mail className="h-4 w-4" /> {loading ? "Sending code…" : "Send verification code"}
          </button>
        </form>
      )}

      {mode === "reset" && (
        <form
          onSubmit={submitReset}
          className="cs-modal-panel relative w-full max-w-sm rounded-3xl border border-white/70 bg-white/80 p-7 shadow-[0_30px_80px_-30px_rgba(31,30,27,0.4)] backdrop-blur-xl"
        >
          <button
            type="button"
            onClick={() => {
              setError("");
              setMode("forgot");
            }}
            className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#1F5C50] hover:underline cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Change email
          </button>

          <h1 className="mt-5 font-serif text-2xl font-medium text-[#1E1D1A]">Enter verification code</h1>
          <p className="mt-1 text-[13px] text-[#6B655B]">
            We sent a 6-digit code to <span className="font-medium text-[#1E1D1A]">{maskedEmail}</span>. Demo code:{" "}
            <span className="font-mono font-semibold text-[#1F5C50]">123456</span>
          </p>

          <div className="mt-5 space-y-3">
            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              required
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
              placeholder="6-digit email code (123456)"
              className={`${inputCls} font-mono tracking-widest`}
            />
            <input
              type="password"
              required
              minLength={6}
              autoComplete="new-password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="New password (min 6 chars)"
              className={inputCls}
            />
            <input
              type="password"
              required
              minLength={6}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm new password"
              className={inputCls}
            />
          </div>

          {error && <p className="mt-3 rounded-xl bg-rose-50 px-3 py-2 text-[12.5px] text-rose-700">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="cs-press mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#1F1E1B] px-4 py-3 text-[14px] font-medium text-white hover:bg-[#1F5C50] disabled:opacity-60 cursor-pointer"
          >
            <KeyRound className="h-4 w-4" /> {loading ? "Updating…" : "Reset password"}
          </button>
        </form>
      )}
    </div>
  );
}
