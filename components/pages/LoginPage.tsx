"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Bell, Check, Eye, EyeOff, Loader2, Lock, ShieldCheck } from "lucide-react";
import { useLanguage, type Language } from "../../context/LanguageContext";
import { requestLoginOtp, resendLoginOtp, verifyLoginOtp, type OtpChannel } from "../../lib/lawyerAuth";

type L3 = Record<Language, string>;

/* Change these to your real routes */
const ROUTES = {
  afterLogin: "/lawyer",
  register: "/lawyer/register",
  forgot: "/lawyer/forgot-password",
};

const OTP_LENGTH = 6;
const RESEND_SECONDS = 30;

const GREEN = "#1F5C50";
const GOLD = "#C9A45C";

const LANGS: { code: Language; label: string; short: string }[] = [
  { code: "en", label: "EN", short: "EN" },
  { code: "hi", label: "हिन्दी", short: "हिं" },
  { code: "gu", label: "ગુજરાતી", short: "ગુજ" },
];

/* =====================================================================
   Copy
===================================================================== */
const B = {
  panel: { en: "Lawyer Panel", hi: "लॉयर पैनल", gu: "લોયર પૅનલ" } as L3,
  title1: {
    en: "Every hearing date, checked against the court record.",
    hi: "हर सुनवाई की तारीख़, अदालती रिकॉर्ड से मिलान के साथ।",
    gu: "દરેક સુનાવણીની તારીખ, ક૊rt રેકોર્ડ સાથે ચકાસેલી.",
  } as L3,
  points1: [
    {
      en: "Next dates pulled from eCourtsIndia automatically",
      hi: "अगली तारीख़ें eCourtsIndia से अपने-आप आती हैं",
      gu: "આગળની તારીખો eCourtsIndia પરથી આપમેળે આવે છે",
    },
    {
      en: "Instant alert when your diary and the court disagree",
      hi: "जब आपकी डायरी और अदालत की तारीख़ में फ़र्क़ हो, तुरंत अलर्ट",
      gu: "તમારી ડાયરી અને ક૊र्टની તારીખ અલગ હોય ત્યારે તરત એલર્ટ",
    },
    {
      en: "Court news that matters to your practice, nothing else",
      hi: "आपकी प्रैक्टिस से जुड़ी अदालती खबरें, और कुछ नहीं",
      gu: "તમારી પ્રેક્ટિસને લગતા ક૊rt સમાચાર, બીજું કંઈ નહીં",
    },
  ] as L3[],
  foot1: {
    en: "Trusted by 2,400+ advocates across 14 High Courts",
    hi: "14 उच्च न्यायालयों के 2,400+ अधिवक्ताओं का भरोसा",
    gu: "14 હાઈકોર્ટના 2,400+ વકીલોનો ભરોસો",
  } as L3,
  title2: {
    en: "Secure sign-in with a one-time code.",
    hi: "एक बार के कोड से सुरक्षित साइन-इन।",
    gu: "વન-ટાઇમ કોડ સાથે સુરક્ષિત સાઇન-ઇન.",
  } as L3,
  points2: [
    {
      en: "Two-step sign-in with an OTP on your registered mobile",
      hi: "आपके रजिस्टर्ड मोबाइल पर OTP के साथ टू-स्टेप साइन-इन",
      gu: "તમારા રજિસ્ટર્ડ મોબાઇલ પર OTP સાથે ટુ-સ્ટેપ સાઇન-ઇન",
    },
    {
      en: "Documents encrypted and stored on servers in India",
      hi: "दस्तावेज़ एन्क्रिप्टेड और भारत के सर्वरों पर सुरक्षित",
      gu: "દસ્તાવેજો એન્ક્રિપ્ટેડ અને ભારતના સર્વર પર સંગ્રહિત",
    },
    {
      en: "Hearing reminders on WhatsApp, SMS and email",
      hi: "व्हाट्सएप, SMS और ईमेल पर सुनवाई रिमाइंडर",
      gu: "વોટ્સએપ, SMS અને ઇમેઇલ પર સુનાવણી રિમાઇન્ડર",
    },
  ] as L3[],
  foot2: {
    en: "Your data is encrypted and stored in India · DPDP Act 2023 compliant",
    hi: "आपका डेटा एन्क्रिप्टेड और भारत में सुरक्षित · DPDP अधिनियम 2023 अनुपालन",
    gu: "તમારો ડેટા એન્ક્રિપ્ટેડ અને ભારતમાં સુરક્ષિત · DPDP અધિનિયમ 2023 અનુરૂપ",
  } as L3,
  title3: {
    en: "Two-step sign-in with an OTP on your registered mobile",
    hi: "आपके रजिस्टर्ड मोबाइल पर OTP के साथ टू-स्टेप साइन-इन",
    gu: "તમારા રજિસ્ટર્ડ મોબાઇલ પર OTP સાથે ટુ-સ્ટેપ સાઇન-ઇન",
  } as L3,
  points3: [
    {
      en: "Two-step sign-in with an OTP on your registered mobile",
      hi: "आपके रजिस्टर्ड मोबाइल पर OTP के साथ टू-स्टेप साइन-इन",
      gu: "તમારા રજિસ્ટર્ડ મોબાઈલ પર OTP સાથે ટુ-સ્ટેપ સાઇન-ઇન",
    },
  ] as L3[],
  foot3: {
    en: "Your data is encrypted and stored in India · DPDP Act 2023 compliant",
    hi: "आपका डेटा एन्क्रिप्टेड और भारत में सुरक्षित · DPDP अधिनियम 2023 अनुपालन",
    gu: "તમારો ડેટા એન્ક્રિપ્ટેડ અને ભારતમાં સુરક્ષિત · DPDP અધિનિયમ 2023 અનુરૂપ",
  } as L3,
};

const C = {
  welcome: { en: "Welcome back", hi: "वापसी पर स्वागत है", gu: "ફરી સ્વાગત છે" } as L3,
  sub: {
    en: "Sign in to your CASE SUNO lawyer panel",
    hi: "अपने CASE SUNO लॉयर पैनल में साइन इन करें",
    gu: "તમારા CASE SUNO લોયર પૅનલમાં સાઇન ઇન કરો",
  } as L3,
  idLabel: { en: "Email or mobile", hi: "ईमेल या मोबाइल", gu: "ઇમેઇલ અથવા મોબાઈલ" } as L3,
  idPlaceholder: { en: "you@example.in", hi: "you@example.in", gu: "you@example.in" } as L3,
  pwLabel: { en: "Password", hi: "पासवर्ड", gu: "પાસવર્ડ" } as L3,
  pwPlaceholder: { en: "Enter your password", hi: "अपना पासवर्ड डालें", gu: "તમારો પાસવર્ડ દાખલ કરો" } as L3,
  showPw: { en: "Show password", hi: "पासवर्ड दिखाएं", gu: "પાસવર્ડ બતાવો" } as L3,
  hidePw: { en: "Hide password", hi: "पासवर्ड छिपाएं", gu: "પાસવર્ડ છુપાવો" } as L3,
  keep: { en: "Keep me signed in", hi: "मुझे साइन इन रखें", gu: "મને સાઇન ઇન રાખો" } as L3,
  forgot: { en: "Forgot password?", hi: "पासवर्ड भूल गए?", gu: "પાસવર્ડ ભૂલી ગયા?" } as L3,
  signIn: { en: "Sign in", hi: "साइन इन", gu: "સાઇન ઇન" } as L3,
  signingIn: { en: "Checking…", hi: "जांच रहे हैं…", gu: "ચકાસી રહ્યા છીએ…" } as L3,
  newTo: { en: "New to CASE SUNO?", hi: "CASE SUNO पर नए हैं?", gu: "CASE SUNO પર નવા છો?" } as L3,
  register: { en: "Register as an advocate →", hi: "अधिवक्ता के रूप में रजिस्टर करें →", gu: "વકીલ તરીકે રજિસ્ટર કરો →" } as L3,
};

const O = {
  back: { en: "Change number", hi: "नंबर बदलें", gu: "નંબર બદલો" } as L3,
  title: { en: "Enter verification code", hi: "वेरिफिकेशन कोड डालें", gu: "વેરિફિકેશન કોડ દાખલ કરો" } as L3,
  desc: {
    en: "We sent a 6-digit code by SMS to {dest}. It expires in 10 minutes.",
    hi: "हमने {dest} पर SMS से 6 अंकों का कोड भेजा है। यह 10 मिनट में समाप्त हो जाएगा।",
    gu: "અમે {dest} પર SMS દ્વારા 6 અંકનો કોડ મોકલ્યો છે. તે 10 મિનિટમાં સમાપ્ત થશે.",
  } as L3,
  groupLabel: { en: "6-digit verification code", hi: "6 अंकों का वेरिफिकेशन कोड", gu: "6 અંકનો વેરિફિકેશન કોડ" } as L3,
  digitLabel: { en: "Digit", hi: "अंक", gu: "અંક" } as L3,
  resendIn: { en: "Resend SMS in", hi: "SMS दोबारा भेजें:", gu: "SMS ફરી મોકલો:" } as L3,
  resend: { en: "Resend SMS", hi: "SMS दोबारा भेजें", gu: "SMS ફરી મોકલો" } as L3,
  whatsapp: { en: "Get code on WhatsApp", hi: "कोड व्हाट्सएप पर पाएं", gu: "કોડ વોટ્સએપ પર મેળવો" } as L3,
  sentSms: { en: "A new code was sent by SMS.", hi: "SMS से नया कोड भेजा गया।", gu: "SMS દ્વારા નવો કોડ મોકલYO." } as L3,
  sentWa: { en: "A new code was sent on WhatsApp.", hi: "व्हाट्सएप पर नया कोड भेजा गया।", gu: "વોટ્સએપ પર નવો કોડ મોકલYO." } as L3,
  verify: { en: "Verify and sign in", hi: "वेरिफाई करें और साइन इन करें", gu: "વેરિફાય કરો અને સાઇન ઇન કરો" } as L3,
  verifying: { en: "Verifying…", hi: "जांच रहे हैं…", gu: "ચકાસી રહ્યા છીએ…" } as L3,
  trust: { en: "Trust this device for 30 days", hi: "इस डिवाइस पर 30 दिन भरोसा करें", gu: "આ ડિવાઇસ પર 30 dividend ભરોસો રાખો" } as L3,
  note: {
    en: "Never share this code. CASE SUNO staff will never ask for it by phone or WhatsApp.",
    hi: "यह कोड किसी को न बताएं। CASE SUNO का स्टाफ इसे फोन या व्हाट्सएप पर कभी नहीं मांगेगा।",
    gu: "આ કોડ કોઈને ન જણાવો. CASE SUNO સ્ટાફ તેને ફોન કે વોટ્સએપ પર ક્યારેય નહીં માંગે.",
  } as L3,
};

const E = {
  idRequired: {
    en: "Enter your registered email or mobile number.",
    hi: "अपना रजिस्टर्ड ईमेल या मोबाइल नंबर दर्ज करें।",
    gu: "તમારો રજિસ્ટર્ડ ઇમેઇલ અથવા મોબાઇલ નંબર દાખલ કરો.",
  } as L3,
  idInvalid: {
    en: "Enter a valid email address or 10-digit Indian mobile number.",
    hi: "मान्य ईमेल पता या 10 अंकों का भारतीय मोबाइल नंबर दर्ज करें।",
    gu: "માન્ય ઇમેઇલ સરનામું અથવા 10 અંકનો ભારતીય મોબાઇલ નંબર દાખલ કરો.",
  } as L3,
  pwRequired: {
    en: "Enter your password.",
    hi: "अपना पासवर्ड दर्ज करें।",
    gu: "તમારો પાસવર્ડ દાખલ કરો.",
  } as L3,
  pwShort: {
    en: "Password must be at least 8 characters.",
    hi: "पासवर्ड कम से कम 8 अक्षरों का होना चाहिए।",
    gu: "પાસવર્ડ ઓછામાં ઓછા 8 અક્ષરનો હોવો જોઈએ.",
  } as L3,
  invalid: {
    en: "Incorrect email/mobile or password. Please check and try again.",
    hi: "ईमेल/मोबाइल या पासवर्ड गलत है। कृपया जांच कर पुनः प्रयास करें।",
    gu: "ઇમેઇલ/મોબાઇલ અથવા પાસવર્ડ ખોટો છે. કૃપા કરીને તપાસી ફરી પ્રયાસ કરો.",
  } as L3,
  locked: {
    en: "Too many failed attempts. Please wait a few minutes and try again.",
    hi: "कई गलत प्रयास हुए हैं। कृपया कुछ मिनट बाद पुनः प्रयास करें।",
    gu: "ઘણા ખોટા પ્રયાસો થયા છે. કૃપા કરીને થોડી મિનિટો પછી ફરી પ્રયાસ કરો.",
  } as L3,
  network: {
    en: "Couldn't reach the server. Please try again.",
    hi: "सर्वर से संपर्क नहीं हो सका। कृपया पुनः प्रयास करें।",
    gu: "સર્વર સુધી પહોંચી શક્યા નહીં. કૃપા કરીને ફરી પ્રયત્ન કરો.",
  } as L3,
  pending: {
    en: "Your advocate profile is under Bar Council verification. You can sign in once approved.",
    hi: "आपकी अधिवक्ता प्रोफ़ाइल बार काउंसिल सत्यापन के अधीन है। अनुमोदन के बाद आप साइन इन कर सकेंगे।",
    gu: "તમારી વકીલ પ્રોફાઇલ બાર કાઉન્સિલ ચકાસણી હેઠળ છે. મંજૂરી મળ્યા પછી તમે સાઇન ઇન કરી શકશો.",
  } as L3,
  moreDocs: {
    en: "Additional verification documents were requested for your profile. Please check with our verification team.",
    hi: "आपकी प्रोफ़ाइल के लिए अतिरिक्त सत्यापन दस्तावेज़ मांगे गए हैं। कृपया हमारी सत्यापन टीम से संपर्क करें।",
    gu: "તમારી પ્રોફાઇલ માટે વધારાના ચકાસણી દસ્તાવેજો મંગાવવામાં આવ્યા છે. કૃપા કરીને અમારી ચકાસણી ટીમનો સંપર્ક કરો.",
  } as L3,
  rejected: {
    en: "This advocate application was not approved. Please contact CASE SUNO support for details.",
    hi: "यह अधिवक्ता आवेदन स्वीकृत नहीं हुआ। विवरण के लिए CASE SUNO सहायता से संपर्क करें।",
    gu: "આ વકીલ અરજી મંજૂર થઈ નથી. વિગતો માટે CASE SUNO સપોર્ટનો સંપર્ક કરો.",
  } as L3,
  codeIncomplete: {
    en: "Enter all 6 digits of the verification code.",
    hi: "वेरिफिकेशन कोड के सभी 6 अंक दर्ज करें।",
    gu: "વેરિફિકેશન કોડના બધા 6 અંક દાખલ કરો.",
  } as L3,
  wrongCode: {
    en: "That code didn't match. For demo login, enter 123456.",
    hi: "कोड मेल नहीं खाया। डेमो लॉगिन के लिए 123456 दर्ज करें।",
    gu: "કોડ મેળ ખાતો નથી. ડેમો લોગિન માટે 123456 દાખલ કરો.",
  } as L3,
  expired: {
    en: "This verification code has expired. Please request a new one.",
    hi: "यह वेरिफिकेशन कोड समाप्त हो गया है। कृपया नया कोड मांगें।",
    gu: "આ વેરિફિકેશન કોડ સમાપ્ત થઈ ગયો છે. કૃપા કરીને નવો કોડ મંગાવો.",
  } as L3,
};

/* =====================================================================
   Helpers & shared UI primitives
===================================================================== */
const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
const normalizeMobile = (v: string) => v.replace(/[\s-]/g, "").replace(/^(\+91|91|0)(?=\d{10}$)/, "");
const isMobile = (v: string) => /^[6-9]\d{9}$/.test(normalizeMobile(v));

const AUTOFILL_FIX =
  "[&:-webkit-autofill]:shadow-[0_0_0_1000px_#fff_inset] [&:-webkit-autofill]:[-webkit-text-fill-color:#1E1D1A]";

const titleClass = (isIndic: boolean) =>
  `text-[#1E1D1A] ${
    isIndic
      ? "font-sans text-[1.45rem] font-semibold leading-snug sm:text-[1.7rem]"
      : "font-serif text-[1.75rem] font-semibold leading-tight sm:text-[2rem]"
  }`;

const inputClass = (hasError: boolean) =>
  `h-12 w-full rounded-xl border bg-white px-3.5 text-[16px] sm:text-[15px] text-[#1E1D1A] outline-none transition placeholder:text-[#9C9588] focus:ring-4 ${AUTOFILL_FIX} ${
    hasError
      ? "border-[#A33A2C] focus:border-[#A33A2C] focus:ring-[#A33A2C]/10"
      : "border-[#E2DDD2] focus:border-[#1F5C50] focus:ring-[#1F5C50]/10"
  }`;

const FieldError: React.FC<{ id: string; message?: string }> = ({ id, message }) =>
  message ? (
    <p id={id} role="alert" className="mt-1.5 text-[12.5px] text-[#A33A2C]">
      {message}
    </p>
  ) : null;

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

const BrandPanel: React.FC<{
  step: "credentials" | "otp";
  tr: (v: L3) => string;
  isIndic: boolean;
  language: Language;
  onLanguage: (l: Language) => void;
}> = ({ step, tr, isIndic, language, onLanguage }) => {
  const title = step === "otp" ? B.title2 : B.title1;
  const points = step === "otp" ? B.points2 : B.points1;
  const foot = step === "otp" ? B.foot2 : B.foot1;

  return (
    <aside
      style={{ background: `linear-gradient(155deg, ${GREEN} 0%, #153E35 100%)` }}
      className="relative flex flex-col justify-between px-5 py-5 text-white sm:px-8 sm:py-7 lg:w-[44%] lg:max-w-[520px] lg:px-12 lg:py-10"
    >
      <div className="flex items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-3 rounded-2xl bg-white px-3.5 py-2 shadow-[0_10px_30px_-12px_rgba(0,0,0,0.4)] sm:px-4 sm:py-2.5"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.png" alt="CASE SUNO" className="h-7 w-auto sm:h-8" />
          <span aria-hidden="true" className="hidden h-6 w-px bg-[#E2DDD2] sm:block" />
          <span className="hidden text-[12.5px] font-semibold tracking-wide text-[#1F5C50] sm:inline">
            {tr(B.panel)}
          </span>
        </Link>

        <LanguagePill dark value={language} onChange={onLanguage} className="lg:hidden" />
      </div>

      <div className="mt-6 lg:my-auto lg:py-10">
        <span
          style={{ color: GOLD }}
          className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold uppercase tracking-[0.14em]"
        >
          {step === "otp" ? (
            <ShieldCheck className="h-3.5 w-3.5" />
          ) : (
            <Bell className="h-3.5 w-3.5" />
          )}
          {tr(B.panel)}
        </span>

        <h2
          className={`mt-2.5 text-white ${
            isIndic
              ? "font-sans text-[1.35rem] font-semibold leading-snug sm:text-[1.7rem]"
              : "font-serif text-[1.6rem] font-semibold leading-tight sm:text-[2.1rem]"
          }`}
        >
          {tr(title)}
        </h2>

        <ul className="mt-5 hidden space-y-3 text-[14px] text-white/85 lg:block">
          {points.map((pt, idx) => (
            <li key={idx} className="flex items-start gap-2.5">
              <span
                style={{ backgroundColor: "rgba(201,164,92,0.18)", color: GOLD }}
                className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full"
              >
                <Check className="h-3 w-3" strokeWidth={2.5} />
              </span>
              <span className="leading-relaxed">{tr(pt)}</span>
            </li>
          ))}
        </ul>
      </div>

      <p className="hidden text-[12px] text-white/65 lg:block">{tr(foot)}</p>
    </aside>
  );
};

/* =====================================================================
   Step 2: OTP card
===================================================================== */
interface OtpCardProps {
  tr: (v: L3) => string;
  isIndic: boolean;
  destination: string;
  identifier: string;
  onBack: () => void;
  onSuccess: () => void;
}

const OtpCard: React.FC<OtpCardProps> = ({ tr, isIndic, destination, identifier, onBack, onSuccess }) => {
  const [digits, setDigits] = useState<string[]>(() => Array(OTP_LENGTH).fill(""));
  const [seconds, setSeconds] = useState(RESEND_SECONDS);
  const [trust, setTrust] = useState(true);
  const [error, setError] = useState<L3 | null>(null);
  const [notice, setNotice] = useState<L3 | null>(null);
  const [loading, setLoading] = useState(false);
  const refs = useRef<Array<HTMLInputElement | null>>([]);

  const code = digits.join("");
  const complete = code.length === OTP_LENGTH;

  useEffect(() => {
    refs.current[0]?.focus();
  }, []);

  useEffect(() => {
    if (seconds <= 0) return;
    const id = window.setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => window.clearTimeout(id);
  }, [seconds]);

  const fill = (start: number, raw: string) => {
    const chars = raw.replace(/\D/g, "").slice(0, OTP_LENGTH - start).split("");
    if (!chars.length) return;
    setDigits((prev) => {
      const next = [...prev];
      chars.forEach((c, k) => {
        next[start + k] = c;
      });
      return next;
    });
    setError(null);
    const nextIdx = start + chars.length;
    if (nextIdx < OTP_LENGTH) {
      refs.current[nextIdx]?.focus();
    }
  };

  const handleChange = (i: number, value: string) => {
    const v = value.replace(/\D/g, "");
    if (!v) {
      setDigits((prev) => {
        const next = [...prev];
        next[i] = "";
        return next;
      });
      return;
    }
    // Full OTP autofill (e.g. mobile one-time-code)
    if (v.length >= OTP_LENGTH) {
      fill(0, v);
      return;
    }
    // Single digit typed (into empty box, or replacing a selected digit)
    if (v.length === 1) {
      setDigits((prev) => {
        const next = [...prev];
        next[i] = v;
        return next;
      });
      setError(null);
      if (i < OTP_LENGTH - 1) {
        refs.current[i + 1]?.focus();
      }
      return;
    }
    // Multi-char input into an already-filled unselected box: ignore extra keystroke so it doesn't overwrite
    if (digits[i]) {
      return;
    }
    fill(i, v);
  };

  const verify = async () => {
    if (!complete) {
      setError(E.codeIncomplete);
      return;
    }
    setLoading(true);
    const res = await verifyLoginOtp({ identifier, code, trustDevice: trust });
    setLoading(false);
    if (res.ok) {
      onSuccess();
      return;
    }
    const errCode = "error" in res ? res.error : "wrong";
    setError(errCode === "expired" ? E.expired : errCode === "network" ? E.network : E.wrongCode);
    setDigits(Array(OTP_LENGTH).fill(""));
    refs.current[0]?.focus();
  };

  const handleKeyDown = (i: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !digits[i] && i > 0) {
      e.preventDefault();
      setDigits((prev) => {
        const next = [...prev];
        next[i - 1] = "";
        return next;
      });
      refs.current[i - 1]?.focus();
    } else if (e.key === "ArrowLeft" && i > 0) {
      e.preventDefault();
      refs.current[i - 1]?.focus();
    } else if (e.key === "ArrowRight" && i < OTP_LENGTH - 1) {
      e.preventDefault();
      refs.current[i + 1]?.focus();
    } else if (e.key === "Enter") {
      e.preventDefault();
      void verify();
    }
  };

  const resend = async (via: OtpChannel) => {
    if (via === "sms" && seconds > 0) return;
    const res = await resendLoginOtp({ identifier, via });
    if (!res.ok) {
      setError(E.network);
      return;
    }
    setSeconds(RESEND_SECONDS);
    setDigits(Array(OTP_LENGTH).fill(""));
    setError(null);
    setNotice(via === "sms" ? O.sentSms : O.sentWa);
    refs.current[0]?.focus();
  };

  const timer = `0:${String(seconds).padStart(2, "0")}`;

  return (
    <div className="cs-rise">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#1F5C50] transition-colors hover:text-[#174A41] cursor-pointer"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        {tr(O.back)}
      </button>

      <h1 className={`mt-4 sm:mt-5 ${titleClass(isIndic)}`}>{tr(O.title)}</h1>
      <p className="mt-2 text-[14px] leading-relaxed text-[#6B655B] sm:text-[14.5px]">
        {tr(O.desc).replace("{dest}", destination)}
      </p>

      <div role="group" aria-label={tr(O.groupLabel)} className="mt-5 grid grid-cols-6 gap-1.5 sm:mt-6 sm:gap-2.5">
        {digits.map((d, i) => (
          <input
            key={i}
            ref={(el) => {
              refs.current[i] = el;
            }}
            value={d}
            inputMode="numeric"
            autoComplete={i === 0 ? "one-time-code" : "off"}
            aria-label={`${tr(O.digitLabel)} ${i + 1}`}
            aria-invalid={!!error}
            onChange={(e) => handleChange(i, e.target.value)}
            onKeyDown={(e) => handleKeyDown(i, e)}
            onPaste={(e) => {
              e.preventDefault();
              fill(0, e.clipboardData.getData("text"));
            }}
            onFocus={(e) => e.target.select()}
            className={`h-12 w-full min-w-0 rounded-xl border bg-white text-center font-serif text-[1.4rem] font-semibold text-[#1E1D1A] outline-none transition focus:ring-4 sm:h-14 sm:text-[1.6rem] ${AUTOFILL_FIX} ${
              error
                ? "border-[#A33A2C] focus:border-[#A33A2C] focus:ring-[#A33A2C]/10"
                : "border-[#E2DDD2] focus:border-[#1F5C50] focus:ring-[#1F5C50]/10"
            }`}
          />
        ))}
      </div>

      <div aria-live="polite" className="min-h-[20px]">
        {error && (
          <p role="alert" className="mt-2.5 text-[12.5px] text-[#A33A2C]">
            {tr(error)}
          </p>
        )}
        {!error && notice && <p className="mt-2.5 text-[12.5px] text-[#1F5C50]">{tr(notice)}</p>}
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 text-[13px]">
        {seconds > 0 ? (
          <span className="tabular-nums text-[#6B655B]">
            {tr(O.resendIn)} {timer}
          </span>
        ) : (
          <button type="button" onClick={() => resend("sms")} className="font-medium text-[#1F5C50] hover:text-[#174A41] cursor-pointer">
            {tr(O.resend)}
          </button>
        )}
        <button type="button" onClick={() => resend("whatsapp")} className="font-medium text-[#1F5C50] hover:text-[#174A41] cursor-pointer">
          {tr(O.whatsapp)}
        </button>
      </div>

      <button
        type="button"
        onClick={verify}
        disabled={loading || !complete}
        className="mt-5 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#1E1D1A] text-[14px] font-medium text-white transition-all hover:bg-[#33312B] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
      >
        {loading && <Loader2 className="h-4 w-4 animate-spin" />}
        {loading ? tr(O.verifying) : tr(O.verify)}
      </button>

      <div className="mt-5 flex items-center gap-3">
        <button
          type="button"
          role="switch"
          aria-checked={trust}
          aria-label={tr(O.trust)}
          onClick={() => setTrust((v) => !v)}
          className={`relative h-5 w-9 shrink-0 rounded-full transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F5C50]/40 ${
            trust ? "bg-[#1F5C50]" : "bg-[#D9D3C7]"
          }`}
        >
          <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all ${trust ? "left-[18px]" : "left-0.5"}`} />
        </button>
        <span className="text-[13px] text-[#2C2A26]">{tr(O.trust)}</span>
      </div>

      <div className="mt-5 flex gap-2.5 border-t border-[#EDE9E0] pt-5">
        <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#8C8479]" strokeWidth={1.8} />
        <p className="text-[12.5px] leading-relaxed text-[#6B655B]">{tr(O.note)}</p>
      </div>
    </div>
  );
};

/* =====================================================================
   Page
===================================================================== */
type FormErrors = { identifier?: L3; password?: L3; form?: L3 };

export const LoginPage: React.FC = () => {
  const { language, setLanguage } = useLanguage();
  const router = useRouter();
  const tr = (v: L3) => v[language];
  const isIndic = language !== "en";

  const [step, setStep] = useState<"credentials" | "otp">("credentials");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [keep, setKeep] = useState(true);
  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(false);
  const [destination, setDestination] = useState("");

  const submitCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = identifier.trim();
    const next: FormErrors = {};
    if (!id) next.identifier = E.idRequired;
    else if (!isEmail(id) && !isMobile(id)) next.identifier = E.idInvalid;
    if (!password) next.password = E.pwRequired;
    else if (password.length < 8) next.password = E.pwShort;
    setErrors(next);
    if (next.identifier || next.password) return;

    setLoading(true);
    const res = await requestLoginOtp({ identifier: id, password, keepSignedIn: keep });
    setLoading(false);

    if (!res.ok) {
      const errCode = "error" in res ? res.error : "invalid";
      const byError: Record<string, L3> = {
        locked: E.locked,
        network: E.network,
        pending: E.pending,
        more_docs: E.moreDocs,
        rejected: E.rejected,
        invalid: E.invalid,
      };
      setErrors({ form: byError[errCode] ?? E.invalid });
      return;
    }
    setDestination(res.destination);
    setStep("otp");
  };

  const goBack = () => {
    setStep("credentials");
    setPassword("");
    setErrors({});
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF9F6] lg:flex-row">
      <BrandPanel step={step} tr={tr} isIndic={isIndic} language={language} onLanguage={setLanguage} />

      <main className="relative flex flex-1 items-start justify-center px-4 pb-28 pt-6 sm:px-8 sm:pt-10 lg:items-center lg:py-10">
        {/* Desktop language pill (phones/tablets have it in the green header) */}
        <LanguagePill value={language} onChange={setLanguage} className="absolute right-8 top-6 hidden lg:flex" />

        <div className="w-full max-w-[460px] rounded-3xl border border-[#E8E4DB] bg-[#FDFCFB] p-5 shadow-[0_24px_60px_-36px_rgba(31,30,27,0.3)] sm:p-10">
          {step === "otp" ? (
            <OtpCard
              tr={tr}
              isIndic={isIndic}
              destination={destination}
              identifier={identifier.trim()}
              onBack={goBack}
              onSuccess={() => router.push(ROUTES.afterLogin)}
            />
          ) : (
            <form onSubmit={submitCredentials} noValidate className="cs-rise">
              <h1 className={titleClass(isIndic)}>{tr(C.welcome)}</h1>
              <p className="mt-2 text-[14px] leading-relaxed text-[#6B655B] sm:text-[14.5px]">{tr(C.sub)}</p>

                              {errors.form && (
                <div
                  role="alert"
                  className={`mt-5 rounded-xl px-3.5 py-3 text-[13px] leading-relaxed ${
                    errors.form === E.pending || errors.form === E.moreDocs
                      ? "bg-[#F6EEDC] text-[#8A6420]"
                      : "bg-[#F8E9E5] text-[#A33A2C]"
                  }`}
                >
                  {tr(errors.form)}
                </div>
              )}
              <div className="mt-5 space-y-4 sm:mt-6 sm:space-y-5">
                <div>
                  <label htmlFor="identifier" className="mb-2 block text-[13.5px] font-medium text-[#1E1D1A]">
                    {tr(C.idLabel)}
                  </label>
                  <input
                    id="identifier"
                    name="identifier"
                    type="text"
                    inputMode="email"
                    autoComplete="username"
                    autoCapitalize="none"
                    spellCheck={false}
                    value={identifier}
                    onChange={(e) => {
                      setIdentifier(e.target.value);
                      if (errors.identifier) setErrors((p) => ({ ...p, identifier: undefined }));
                    }}
                    placeholder={tr(C.idPlaceholder)}
                    aria-invalid={!!errors.identifier}
                    aria-describedby={errors.identifier ? "identifier-error" : undefined}
                    className={inputClass(!!errors.identifier)}
                  />
                  <FieldError id="identifier-error" message={errors.identifier && tr(errors.identifier)} />
                </div>

                <div>
                  <label htmlFor="password" className="mb-2 block text-[13.5px] font-medium text-[#1E1D1A]">
                    {tr(C.pwLabel)}
                  </label>
                  <div className="relative">
                    <input
                      id="password"
                      name="password"
                      type={showPw ? "text" : "password"}
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (errors.password) setErrors((p) => ({ ...p, password: undefined }));
                      }}
                      placeholder={tr(C.pwPlaceholder)}
                      aria-invalid={!!errors.password}
                      aria-describedby={errors.password ? "password-error" : undefined}
                      className={`${inputClass(!!errors.password)} pr-12`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPw((v) => !v)}
                      aria-label={tr(showPw ? C.hidePw : C.showPw)}
                      className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-[#8C8479] transition-colors hover:bg-[#F2EFE9] hover:text-[#1E1D1A] cursor-pointer"
                    >
                      {showPw ? <EyeOff className="h-[18px] w-[18px]" /> : <Eye className="h-[18px] w-[18px]" />}
                    </button>
                  </div>
                  <FieldError id="password-error" message={errors.password && tr(errors.password)} />
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                <label className="flex cursor-pointer items-center gap-2.5 whitespace-nowrap text-[13px] text-[#2C2A26]">
                  <input type="checkbox" className="peer sr-only" checked={keep} onChange={(e) => setKeep(e.target.checked)} />
                  <span className="flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full border border-[#CFC8BA] bg-white text-transparent transition peer-checked:border-[#1F5C50] peer-checked:bg-[#1F5C50] peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-[#1F5C50]/40">
                    <Check className="h-3 w-3" strokeWidth={3} />
                  </span>
                  {tr(C.keep)}
                </label>
                <Link href={ROUTES.forgot} className="whitespace-nowrap text-[13px] font-medium text-[#1F5C50] hover:text-[#174A41]">
                  {tr(C.forgot)}
                </Link>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="mt-6 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#1E1D1A] text-[14px] font-medium text-white transition-all hover:bg-[#33312B] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
              >
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                {loading ? tr(C.signingIn) : tr(C.signIn)}
              </button>

              <div className="mt-6 flex flex-col items-center gap-1 border-t border-[#EDE9E0] pt-5 text-center text-[13px] text-[#6B655B] sm:flex-row sm:justify-center sm:gap-1.5">
                <span>{tr(C.newTo)}</span>
                <Link href={ROUTES.register} className="font-medium text-[#1F5C50] hover:text-[#174A41]">
                  {tr(C.register)}
                </Link>
              </div>
            </form>
          )}
        </div>
      </main>
    </div>
  );
};