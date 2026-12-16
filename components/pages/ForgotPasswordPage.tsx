"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  ShieldCheck,
} from "lucide-react";
import { useLanguage, type Language } from "../../context/LanguageContext";
import {
  DEMO_OTP,
  requestPasswordResetOtp,
  resendPasswordResetOtp,
  resetLawyerPassword,
  verifyPasswordResetOtp,
  type OtpChannel,
} from "../../lib/lawyerAuth";

type L3 = Record<Language, string>;
const l = (en: string, hi: string, gu: string): L3 => ({ en, hi, gu });

const OTP_LENGTH = 6;
const RESEND_SECONDS = 30;

const LANGS: { code: Language; label: string; short: string }[] = [
  { code: "en", label: "EN", short: "EN" },
  { code: "hi", label: "हिन्दी", short: "हिं" },
  { code: "gu", label: "ગુજરાતી", short: "ગુજ" },
];

const COPY = {
  panel: l("Lawyer Panel", "लॉयर पैनल", "લોયર પૅનલ"),
  backToLogin: l("Back to sign in", "साइन इन पर वापस जाएँ", "સાઇન ઇન પર પાછા જાઓ"),
  brandTitle: l(
    "Reset your password securely.",
    "अपना पासवर्ड सुरक्षित रूप से रीसेट करें।",
    "તમારો પાસવર્ડ સુરક્ષિત રીતે રીસેટ કરો.",
  ),
  brandPoints: [
    l(
      "OTP verification on your registered mobile & email",
      "आपके पंजीकृत मोबाइल और ईमेल पर OTP सत्यापन",
      "તમારા રજિસ્ટર્ડ મોબાઇલ અને ઇમેઇલ પર OTP ચકાસણી",
    ),
    l(
      "Instant access restored to your Gujarat court diary",
      "आपकी गुजरात कोर्ट डायरी तक तुरंत पहुँच बहाल",
      "તમારી ગુજરાત કોર્ટ ડાયરીની ઍક્સેસ તરત જ પુનઃસ્થાપિત",
    ),
    l(
      "Your saved cases, hearings, and Bar Council record stay intact",
      "आपके सहेजे गए मामले, सुनवाइयाँ और बार काउंसिल रिकॉर्ड सुरक्षित रहते हैं",
      "તમારા સાચવેલા કેસ, સુનાવણીઓ અને બાર કાઉન્સિલ રેકોર્ડ સુરક્ષિત રહે છે",
    ),
  ],
  foot2: l(
    "Your data is encrypted and stored in India · DPDP Act 2023 compliant",
    "आपका डेटा एन्क्रिप्टेड और भारत में सुरक्षित · DPDP अधिनियम 2023 अनुपालन",
    "તમારો ડેટા એન્ક્રિપ્ટેડ અને ભારતમાં સુરક્ષિત · DPDP અધિનિયમ 2023 અનુરૂપ",
  ),
  steps: [
    l("Account", "खाता", "ખાતું"),
    l("Verify OTP", "OTP सत्यापित करें", "OTP ચકાસો"),
    l("New password", "नया पासवर्ड", "નવો પાસવર્ડ"),
  ],
  s1Title: l("Forgot password?", "पासवर्ड भूल गए?", "પાસવર્ડ ભૂલી ગયા?"),
  s1Sub: l(
    "Enter your registered email address or 10-digit mobile number to receive a 6-digit verification code.",
    "6 अंकों का सत्यापन कोड प्राप्त करने के लिए अपना पंजीकृत ईमेल पता या 10 अंकों का मोबाइल नंबर दर्ज करें।",
    "6 અંકનો વેરિફિકેશન કોડ મેળવવા માટે તમારું રજિસ્ટર્ડ ઇમેઇલ સરનામું અથવા 10 અંકનો મોબાઇલ નંબર દાખલ કરો.",
  ),
  idLabel: l("Registered email or mobile", "पंजीकृत ईमेल या मोबाइल", "રજિસ્ટર્ડ ઇમેઇલ અથવા મોબાઇલ"),
  idPh: l("meera.joshi@example.in or 9810000001", "meera.joshi@example.in या 9810000001", "meera.joshi@example.in અથવા 9810000001"),
  sendCode: l("Send verification code", "सत्यापन कोड भेजें", "વેરિફિકેશન કોડ મોકલો"),
  sending: l("Sending code…", "कोड भेजा जा रहा है…", "કોડ મોકલાઈ રહ્યો છે…"),
  demoHint: l(
    `Demo tip: try meera.joshi@example.in or 9810000001 (OTP: ${DEMO_OTP})`,
    `डेमो सुझाव: meera.joshi@example.in या 9810000001 आज़माएँ (OTP: ${DEMO_OTP})`,
    `ડેમો ટીપ: meera.joshi@example.in અથવા 9810000001 અજમાવો (OTP: ${DEMO_OTP})`,
  ),
  s2Title: l("Enter verification code", "सत्यापन कोड डालें", "વેરિફિકેશન કોડ દાખલ કરો"),
  s2Desc: l(
    "We sent a 6-digit code to {dest} (and {email}).",
    "हमने {dest} (और {email}) पर 6 अंकों का कोड भेजा है।",
    "અમે {dest} (અને {email}) પર 6 અંકનો કોડ મોકલ્યો છે.",
  ),
  changeAccount: l("Change email / mobile", "ईमेल / मोबाइल बदलें", "ઇમેઇલ / મોબાઇલ બદલો"),
  groupLabel: l("6-digit verification code", "6 अंकों का सत्यापन कोड", "6 અંકનો વેરિફિકેશન કોડ"),
  digitLabel: l("Digit", "अंक", "અંક"),
  resendIn: l("Resend SMS in", "SMS दोबारा भेजें:", "SMS ફરી મોકલો:"),
  resendSms: l("Resend SMS", "SMS दोबारा भेजें", "SMS ફરી મોકલો"),
  getWa: l("Get code on WhatsApp", "कोड व्हाट्सएप पर पाएँ", "કોડ વોટ્સએપ પર મેળવો"),
  sentSms: l("A new code was sent by SMS.", "SMS से नया कोड भेजा गया।", "SMS દ્વારા નવો કોડ મોકલ્યો."),
  sentWa: l("A new code was sent on WhatsApp.", "व्हाट्सएप पर नया कोड भेजा गया।", "વોટ્સએપ પર નવો કોડ મોકલ્યો."),
  verifyOtp: l("Verify code", "कोड सत्यापित करें", "કોડ ચકાસો"),
  verifying: l("Verifying…", "जाँच रहे हैं…", "ચકાસી રહ્યા છીએ…"),
  s3Title: l("Create a new password", "नया पासवर्ड बनाएँ", "નવો પાસવર્ડ બનાવો"),
  s3Sub: l(
    "Set a strong password for Adv. {name}'s Lawyer Panel account.",
    "अधिवक्ता {name} के लॉयर पैनल खाते के लिए एक मज़बूत पासवर्ड सेट करें।",
    "એડવોકેટ {name} ના લોયર પૅનલ ખાતા માટે મજબૂત પાસવર્ડ સેટ કરો.",
  ),
  newPwLabel: l("New password", "नया पासवर्ड", "નવો પાસવર્ડ"),
  newPwPh: l("Minimum 8 chars with letter & number", "कम से कम 8 अक्षर, अक्षर और अंक के साथ", "ઓછામાં ઓછા 8 અક્ષર, અક્ષર અને અંક સાથે"),
  confirmPwLabel: l("Confirm new password", "नया पासवर्ड फिर से डालें", "નવો પાસવર્ડ ફરીથી દાખલ કરો"),
  confirmPwPh: l("Re-enter new password", "नया पासवर्ड दोबारा दर्ज करें", "નવો પાસવર્ડ ફરી દાખલ કરો"),
  showPw: l("Show password", "पासवर्ड दिखाएँ", "પાસવર્ડ બતાવો"),
  hidePw: l("Hide password", "पासवर्ड छिपाएँ", "પાસવર્ડ છુપાવો"),
  savePw: l("Update password", "पासवर्ड अपडेट करें", "પાસવર્ડ અપડેટ કરો"),
  savingPw: l("Updating…", "अपडेट हो रहा है…", "અપડેટ થઈ રહ્યું છે…"),
  doneTitle: l("Password updated", "पासवर्ड अपडेट हो गया", "પાસવર્ડ અપડેટ થઈ ગયો"),
  doneDesc: l(
    "Your new password is active. You can now sign in to your CASE SUNO Lawyer Panel.",
    "आपका नया पासवर्ड सक्रिय हो गया है। अब आप अपने CASE SUNO लॉयर पैनल में साइन इन कर सकते हैं।",
    "તમારો નવો પાસવર્ડ સક્રિય થઈ ગયો છે. હવે તમે તમારા CASE SUNO લોયર પૅનલમાં સાઇન ઇન કરી શકો છો.",
  ),
  goSignIn: l("Sign in with new password", "नए पासवर्ड से साइन इन करें", "નવા પાસવર્ડથી સાઇન ઇન કરો"),
  errIdReq: l("Enter your registered email or mobile number.", "अपना पंजीकृत ईमेल या मोबाइल नंबर दर्ज करें।", "તમારો રજિસ્ટર્ડ ઇમેઇલ અથવા મોબાઇલ નંબર દાખલ કરો."),
  errIdInvalid: l("Enter a valid email or 10-digit mobile number.", "सही ईमेल या 10 अंकों का मोबाइल नंबर दर्ज करें।", "સાચો ઇમેઇલ અથવા 10 અંકનો મોબાઇલ નંબર દાખલ કરો."),
  errNotFound: l(
    "No advocate account found with that email or mobile number.",
    "इस ईमेल या मोबाइल नंबर से कोई अधिवक्ता खाता नहीं मिला।",
    "આ ઇમેઇલ અથવા મોબાઇલ નંબર સાથે કોઈ વકીલ ખાતું મળ્યું નથી.",
  ),
  errOtpIncomplete: l("Enter all 6 digits.", "सभी 6 अंक दर्ज करें।", "બધા 6 અંક દાખલ કરો."),
  errOtpWrong: l("That verification code is incorrect. Try 123456.", "यह सत्यापन कोड गलत है। 123456 आज़माएँ।", "આ વેરિફિકેશન કોડ ખોટો છે. 123456 અજમાવો."),
  errPwRules: l(
    "Use at least 8 characters with at least one letter and one number.",
    "कम से कम 8 अक्षर, एक अक्षर और एक अंक का उपयोग करें।",
    "ઓછામાં ઓછા 8 અક્ષર, એક અક્ષર અને એક અંકનો ઉપયોગ કરો.",
  ),
  errPwMatch: l("Passwords don't match.", "पासवर्ड मेल नहीं खाते।", "પાસવર્ડ મેળ ખાતા નથી."),
  errNetwork: l("Couldn't reach the server. Please try again.", "सर्वर से संपर्क नहीं हो सका। कृपया पुनः प्रयास करें।", "સર્વર સુધી પહોંચી શક્યા નહીં. કૃપા કરીને ફરી પ્રયત્ન કરો."),
};

const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
const normalizeMobile = (v: string) => v.replace(/[\s-]/g, "").replace(/^(\+91|91|0)(?=\d{10}$)/, "");
const isMobile = (v: string) => /^[6-9]\d{9}$/.test(normalizeMobile(v));

const BrandLogo: React.FC<{ panel: string }> = ({ panel }) => (
  <div className="inline-flex items-center gap-3 rounded-2xl bg-white px-3.5 py-2 shadow-[0_10px_30px_-12px_rgba(0,0,0,0.4)] sm:px-4 sm:py-2.5">
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src="/logo.png" alt="CASE SUNO" className="h-7 w-auto sm:h-8" />
    <span aria-hidden="true" className="hidden h-6 w-px bg-[#E2DDD2] sm:block" />
    <span className="hidden text-[12.5px] font-semibold tracking-wide text-[#1F5C50] sm:inline">{panel}</span>
  </div>
);

const LanguagePill: React.FC<{
  value: Language;
  onChange: (l: Language) => void;
  dark?: boolean;
  className?: string;
}> = ({ value, onChange, dark = false, className = "" }) => (
  <div
    role="group"
    aria-label="Language"
    className={`flex items-center gap-0.5 rounded-full border p-1 backdrop-blur ${
      dark ? "border-white/25 bg-white/10" : "border-[#E8E4DB] bg-white/70"
    } ${className}`}
  >
    {LANGS.map((lang) => {
      const active = value === lang.code;
      return (
        <button
          key={lang.code}
          type="button"
          onClick={() => onChange(lang.code)}
          aria-pressed={active}
          className={`rounded-full px-3 py-1.5 text-[12px] font-medium transition-colors cursor-pointer sm:px-3.5 sm:text-[12.5px] ${
            active
              ? dark
                ? "bg-white text-[#1F5C50]"
                : "bg-[#1E1D1A] text-white"
              : dark
                ? "text-white/85 hover:bg-white/15"
                : "text-[#4A4742] hover:bg-[#F2EFE9]"
          }`}
        >
          <span className="sm:hidden">{lang.short}</span>
          <span className="hidden sm:inline">{lang.label}</span>
        </button>
      );
    })}
  </div>
);

export const ForgotPasswordPage: React.FC = () => {
  const { language, setLanguage } = useLanguage();
  const tr = (v: L3) => v[language];
  const isIndic = language !== "en";

  const [step, setStep] = useState<"identify" | "otp" | "reset" | "done">("identify");
  const [identifier, setIdentifier] = useState("");
  const [maskedMobile, setMaskedMobile] = useState("");
  const [maskedEmail, setMaskedEmail] = useState("");
  const [lawyerName, setLawyerName] = useState("");

  const [otpDigits, setOtpDigits] = useState<string[]>(Array(OTP_LENGTH).fill(""));
  const [verifiedOtp, setVerifiedOtp] = useState("");
  const [secondsLeft, setSecondsLeft] = useState(RESEND_SECONDS);
  const [infoNotice, setInfoNotice] = useState("");

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPw, setShowNewPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (step !== "otp" || secondsLeft <= 0) return;
    const t = window.setInterval(() => setSecondsLeft((s) => Math.max(0, s - 1)), 1000);
    return () => window.clearInterval(t);
  }, [step, secondsLeft]);

  useEffect(() => {
    if (step === "otp") {
      window.setTimeout(() => otpRefs.current[0]?.focus(), 50);
    }
  }, [step]);

  const handleIdentifySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const raw = identifier.trim();
    if (!raw) {
      setError(tr(COPY.errIdReq));
      return;
    }
    if (!isEmail(raw) && !isMobile(raw)) {
      setError(tr(COPY.errIdInvalid));
      return;
    }

    setBusy(true);
    setError("");
    const res = await requestPasswordResetOtp({ identifier: raw });
    setBusy(false);

    if (!res.ok) {
      const code = "error" in res ? res.error : "network";
      setError(code === "not_found" ? tr(COPY.errNotFound) : tr(COPY.errNetwork));
      return;
    }

    setMaskedMobile(res.maskedMobile);
    setMaskedEmail(res.maskedEmail);
    setLawyerName(res.lawyerName);
    setOtpDigits(Array(OTP_LENGTH).fill(""));
    setSecondsLeft(RESEND_SECONDS);
    setInfoNotice("");
    setStep("otp");
  };

  const fillOtpFrom = (start: number, raw: string) => {
    const chars = raw.replace(/\D/g, "").slice(0, OTP_LENGTH - start).split("");
    if (!chars.length) return;
    setOtpDigits((prev) => {
      const next = [...prev];
      chars.forEach((ch, idx) => {
        next[start + idx] = ch;
      });
      return next;
    });
    setError("");
    const nextIdx = start + chars.length;
    if (nextIdx < OTP_LENGTH) {
      otpRefs.current[nextIdx]?.focus();
    }
  };

  const handleOtpChange = (index: number, val: string) => {
    const clean = val.replace(/\D/g, "");
    setError("");
    if (!clean) {
      setOtpDigits((prev) => {
        const next = [...prev];
        next[index] = "";
        return next;
      });
      return;
    }
    if (clean.length >= OTP_LENGTH) {
      fillOtpFrom(0, clean);
      return;
    }
    if (clean.length === 1) {
      setOtpDigits((prev) => {
        const next = [...prev];
        next[index] = clean;
        return next;
      });
      if (index < OTP_LENGTH - 1) {
        otpRefs.current[index + 1]?.focus();
      }
      return;
    }
    if (otpDigits[index]) {
      return;
    }
    fillOtpFrom(index, clean);
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !otpDigits[index] && index > 0) {
      e.preventDefault();
      setOtpDigits((prev) => {
        const next = [...prev];
        next[index - 1] = "";
        return next;
      });
      otpRefs.current[index - 1]?.focus();
    }
    if (e.key === "ArrowLeft" && index > 0) {
      e.preventDefault();
      otpRefs.current[index - 1]?.focus();
    }
    if (e.key === "ArrowRight" && index < OTP_LENGTH - 1) {
      e.preventDefault();
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleResend = async (via: OtpChannel) => {
    if (busy) return;
    setBusy(true);
    setError("");
    setInfoNotice("");
    const res = await resendPasswordResetOtp({ identifier: identifier.trim(), via });
    setBusy(false);
    if (!res.ok) {
      setError(tr(COPY.errNetwork));
      return;
    }
    setSecondsLeft(RESEND_SECONDS);
    setInfoNotice(via === "whatsapp" ? tr(COPY.sentWa) : tr(COPY.sentSms));
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = otpDigits.join("");
    if (code.length < OTP_LENGTH) {
      setError(tr(COPY.errOtpIncomplete));
      return;
    }
    setBusy(true);
    setError("");
    const res = await verifyPasswordResetOtp({ identifier: identifier.trim(), code });
    setBusy(false);
    if (!res.ok) {
      const errCode = "error" in res ? res.error : "network";
      setError(errCode === "wrong" ? tr(COPY.errOtpWrong) : tr(COPY.errNetwork));
      return;
    }
    setVerifiedOtp(code);
    setStep("reset");
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    const validStrength =
      newPassword.length >= 8 && /[A-Za-z]/.test(newPassword) && /\d/.test(newPassword);
    if (!validStrength) {
      setError(tr(COPY.errPwRules));
      return;
    }
    if (newPassword !== confirmPassword) {
      setError(tr(COPY.errPwMatch));
      return;
    }

    setBusy(true);
    setError("");
    const res = await resetLawyerPassword({
      identifier: identifier.trim(),
      code: verifiedOtp,
      newPassword,
    });
    setBusy(false);

    if (!res.ok) {
      const errCode = "error" in res ? res.error : "network";
      setError(
        errCode === "wrong"
          ? tr(COPY.errOtpWrong)
          : errCode === "not_found"
            ? tr(COPY.errNotFound)
            : tr(COPY.errNetwork),
      );
      return;
    }

    setStep("done");
  };

  const stepIndex = step === "identify" ? 0 : step === "otp" ? 1 : step === "reset" ? 2 : 3;

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#1E1D1A] lg:grid lg:grid-cols-[440px_1fr] xl:grid-cols-[480px_1fr]">
      {/* Left emerald BrandPanel */}
      <aside className="relative flex flex-col justify-between overflow-hidden bg-gradient-to-br from-[#0E4436] via-[#14513F] to-[#1F5C50] px-6 py-7 text-white lg:min-h-screen lg:px-10 lg:py-10">
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute -right-14 -bottom-10 h-64 w-80 opacity-40"
          viewBox="0 0 240 160"
          fill="none"
        >
          <path d="M20 160 C 90 130, 170 80, 240 10 L240 160 Z" fill="white" fillOpacity="0.06" />
          <path d="M55 160 C 125 120, 185 72, 240 18" stroke="#C9A45C" strokeWidth="2" strokeOpacity="0.85" />
        </svg>

        <div className="relative flex items-center justify-between gap-3">
          <Link href="/" className="inline-block">
            <BrandLogo panel={tr(COPY.panel)} />
          </Link>
          <LanguagePill dark value={language} onChange={setLanguage} className="lg:hidden" />
        </div>

        <div className="relative my-8 space-y-6 lg:my-0">
          <h2
            className={`text-balance text-white ${
              isIndic
                ? "font-sans text-[1.85rem] font-semibold leading-[1.28]"
                : "font-serif text-[2.25rem] font-medium leading-[1.1] tracking-[-0.015em]"
            }`}
          >
            {tr(COPY.brandTitle)}
          </h2>
          <ul className="space-y-3 text-[13.5px] text-white/85">
            {COPY.brandPoints.map((pt, i) => (
              <li key={i} className="flex items-start gap-2.5">
                <span className="mt-1 flex size-4 shrink-0 items-center justify-center rounded-full bg-[#C9A45C]/25 text-[#F3DC99]">
                  <Check className="size-2.5" strokeWidth={3} />
                </span>
                <span>{tr(pt)}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative hidden text-[11.5px] text-white/65 lg:flex lg:items-center lg:gap-1.5">
          <ShieldCheck className="size-3.5 shrink-0 text-[#C9A45C]" />
          {tr(COPY.foot2)}
        </p>
      </aside>

      {/* Right form panel */}
      <main className="relative flex flex-col items-center justify-center px-5 py-10 sm:px-8 lg:px-14">
        <LanguagePill
          value={language}
          onChange={setLanguage}
          className="absolute right-8 top-6 hidden lg:flex"
        />

        <div className="w-full max-w-[440px]">
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#6B655B] transition-colors hover:text-[#1E1D1A]"
          >
            <ArrowLeft className="size-3.5" />
            {tr(COPY.backToLogin)}
          </Link>

          {/* Step pills */}
          {step !== "done" && (
            <div className="mt-6 flex items-center gap-2">
              {COPY.steps.map((sLabel, idx) => {
                const done = idx < stepIndex;
                const current = idx === stepIndex;
                return (
                  <React.Fragment key={idx}>
                    {idx > 0 && <span className="h-px flex-1 bg-[#E2DDD2]" />}
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11.5px] font-medium ${
                        current
                          ? "bg-[#1F5C50] text-white"
                          : done
                            ? "bg-[#E6EFEC] text-[#1F5C50]"
                            : "bg-[#EFECE4] text-[#8C8479]"
                      }`}
                    >
                      <span className="flex size-4 items-center justify-center rounded-full bg-white/20 text-[10px] font-bold">
                        {done ? <Check className="size-2.5" strokeWidth={3} /> : idx + 1}
                      </span>
                      {tr(sLabel)}
                    </span>
                  </React.Fragment>
                );
              })}
            </div>
          )}

          {/* Step 1: Identify */}
          {step === "identify" && (
            <form onSubmit={handleIdentifySubmit} className="mt-6 space-y-5">
              <div>
                <h1 className="font-serif text-[34px] font-semibold leading-tight text-[#1E1D1A]">
                  {tr(COPY.s1Title)}
                </h1>
                <p className="mt-1.5 text-[14px] leading-relaxed text-[#6B655B]">
                  {tr(COPY.s1Sub)}
                </p>
              </div>

              {error && (
                <p role="alert" className="rounded-xl bg-[#F8E9E5] px-4 py-2.5 text-[13px] text-[#A33A2C]">
                  {error}
                </p>
              )}

              <div>
                <label htmlFor="fp-id" className="mb-1.5 block text-[13px] font-medium text-[#1E1D1A]">
                  {tr(COPY.idLabel)}
                </label>
                <input
                  id="fp-id"
                  type="text"
                  value={identifier}
                  onChange={(e) => {
                    setIdentifier(e.target.value);
                    setError("");
                  }}
                  placeholder={tr(COPY.idPh)}
                  className="h-12 w-full rounded-xl border border-[#DCD6C9] bg-white px-4 text-[14.5px] text-[#1E1D1A] outline-none transition-all focus:border-[#1F5C50] focus:ring-4 focus:ring-[#1F5C50]/10"
                />
              </div>

              <p className="rounded-xl border border-[#E8E4DB] bg-[#FDFCFB] px-3.5 py-2.5 text-[12px] text-[#6B655B]">
                {tr(COPY.demoHint)}
              </p>

              <button
                type="submit"
                disabled={busy}
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#1E1D1A] px-6 text-[14px] font-medium text-white transition-colors hover:bg-[#1F5C50] disabled:opacity-60 cursor-pointer"
              >
                {busy && <Loader2 className="size-4 animate-spin" />}
                {busy ? tr(COPY.sending) : tr(COPY.sendCode)}
                {!busy && <ArrowRight className="size-4" />}
              </button>
            </form>
          )}

          {/* Step 2: OTP */}
          {step === "otp" && (
            <form onSubmit={handleVerifyOtp} className="mt-6 space-y-5">
              <div>
                <h1 className="font-serif text-[34px] font-semibold leading-tight text-[#1E1D1A]">
                  {tr(COPY.s2Title)}
                </h1>
                <p className="mt-1.5 text-[14px] leading-relaxed text-[#6B655B]">
                  {tr(COPY.s2Desc)
                    .replace("{dest}", maskedMobile)
                    .replace("{email}", maskedEmail)}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setStep("identify");
                    setError("");
                  }}
                  className="mt-1.5 text-[12.5px] font-medium text-[#1F5C50] hover:underline cursor-pointer"
                >
                  {tr(COPY.changeAccount)}
                </button>
              </div>

              {error && (
                <p role="alert" className="rounded-xl bg-[#F8E9E5] px-4 py-2.5 text-[13px] text-[#A33A2C]">
                  {error}
                </p>
              )}
              {infoNotice && (
                <p role="status" className="rounded-xl bg-[#E6EFEC] px-4 py-2.5 text-[12.5px] font-medium text-[#1F5C50]">
                  {infoNotice}
                </p>
              )}

              <div role="group" aria-label={tr(COPY.groupLabel)} className="flex justify-between gap-2">
                {otpDigits.map((d, idx) => (
                  <input
                    key={idx}
                    ref={(el) => {
                      otpRefs.current[idx] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    autoComplete={idx === 0 ? "one-time-code" : "off"}
                    aria-label={`${tr(COPY.digitLabel)} ${idx + 1}`}
                    value={d}
                    onChange={(e) => handleOtpChange(idx, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                    onPaste={(e) => {
                      e.preventDefault();
                      fillOtpFrom(0, e.clipboardData.getData("text"));
                    }}
                    onFocus={(e) => e.target.select()}
                    className="h-13 w-12 rounded-xl border border-[#DCD6C9] bg-white text-center font-mono text-[20px] font-semibold text-[#1E1D1A] outline-none transition-all focus:border-[#1F5C50] focus:ring-4 focus:ring-[#1F5C50]/10 sm:w-14"
                  />
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-[12.5px]">
                {secondsLeft > 0 ? (
                  <span className="text-[#6B655B]">
                    {tr(COPY.resendIn)} <strong>{secondsLeft}s</strong>
                  </span>
                ) : (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleResend("sms")}
                    className="font-medium text-[#1F5C50] hover:underline cursor-pointer"
                  >
                    {tr(COPY.resendSms)}
                  </button>
                )}
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleResend("whatsapp")}
                  className="font-medium text-[#1F5C50] hover:underline cursor-pointer"
                >
                  {tr(COPY.getWa)}
                </button>
              </div>

              <button
                type="submit"
                disabled={busy}
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#1E1D1A] px-6 text-[14px] font-medium text-white transition-colors hover:bg-[#1F5C50] disabled:opacity-60 cursor-pointer"
              >
                {busy && <Loader2 className="size-4 animate-spin" />}
                {busy ? tr(COPY.verifying) : tr(COPY.verifyOtp)}
              </button>
            </form>
          )}

          {/* Step 3: Set New Password */}
          {step === "reset" && (
            <form onSubmit={handleResetPassword} className="mt-6 space-y-5">
              <div>
                <h1 className="font-serif text-[34px] font-semibold leading-tight text-[#1E1D1A]">
                  {tr(COPY.s3Title)}
                </h1>
                <p className="mt-1.5 text-[14px] leading-relaxed text-[#6B655B]">
                  {tr(COPY.s3Sub).replace("{name}", lawyerName)}
                </p>
              </div>

              {error && (
                <p role="alert" className="rounded-xl bg-[#F8E9E5] px-4 py-2.5 text-[13px] text-[#A33A2C]">
                  {error}
                </p>
              )}

              <div>
                <label htmlFor="fp-new-pw" className="mb-1.5 block text-[13px] font-medium text-[#1E1D1A]">
                  {tr(COPY.newPwLabel)}
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-[#8C8479]" />
                  <input
                    id="fp-new-pw"
                    type={showNewPw ? "text" : "password"}
                    value={newPassword}
                    onChange={(e) => {
                      setNewPassword(e.target.value);
                      setError("");
                    }}
                    placeholder={tr(COPY.newPwPh)}
                    className="h-12 w-full rounded-xl border border-[#DCD6C9] bg-white pl-10 pr-11 text-[14.5px] text-[#1E1D1A] outline-none transition-all focus:border-[#1F5C50] focus:ring-4 focus:ring-[#1F5C50]/10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPw((s) => !s)}
                    aria-label={showNewPw ? tr(COPY.hidePw) : tr(COPY.showPw)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B655B] hover:text-[#1E1D1A] cursor-pointer"
                  >
                    {showNewPw ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor="fp-conf-pw" className="mb-1.5 block text-[13px] font-medium text-[#1E1D1A]">
                  {tr(COPY.confirmPwLabel)}
                </label>
                <div className="relative">
                  <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-[#8C8479]" />
                  <input
                    id="fp-conf-pw"
                    type={showConfirmPw ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      setError("");
                    }}
                    placeholder={tr(COPY.confirmPwPh)}
                    className="h-12 w-full rounded-xl border border-[#DCD6C9] bg-white pl-10 pr-11 text-[14.5px] text-[#1E1D1A] outline-none transition-all focus:border-[#1F5C50] focus:ring-4 focus:ring-[#1F5C50]/10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPw((s) => !s)}
                    aria-label={showConfirmPw ? tr(COPY.hidePw) : tr(COPY.showPw)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B655B] hover:text-[#1E1D1A] cursor-pointer"
                  >
                    {showConfirmPw ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={busy}
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#1E1D1A] px-6 text-[14px] font-medium text-white transition-colors hover:bg-[#1F5C50] disabled:opacity-60 cursor-pointer"
              >
                {busy && <Loader2 className="size-4 animate-spin" />}
                {busy ? tr(COPY.savingPw) : tr(COPY.savePw)}
              </button>
            </form>
          )}

          {/* Step 4: Done */}
          {step === "done" && (
            <div className="mt-8 rounded-2xl border border-[#D5E4DE] bg-white p-6 text-center shadow-sm space-y-4">
              <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-[#E6EFEC] text-[#1F5C50]">
                <CheckCircle2 className="size-6" />
              </div>
              <div>
                <h1 className="font-serif text-[30px] font-semibold text-[#1E1D1A]">
                  {tr(COPY.doneTitle)}
                </h1>
                <p className="mt-1.5 text-[14px] leading-relaxed text-[#6B655B]">
                  {tr(COPY.doneDesc)}
                </p>
              </div>
              <Link
                href="/login"
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#1F5C50] px-6 text-[14px] font-medium text-white transition-colors hover:bg-[#174A41]"
              >
                {tr(COPY.goSignIn)}
                <ArrowRight className="size-4" />
              </Link>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
