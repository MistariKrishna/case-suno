"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  Check,
  ChevronDown,
  FileText,
  Loader2,
  Lock,
  Pencil,
  ShieldCheck,
  Trash2,
  Upload,
  UserRound,
  X,
} from "lucide-react";
import { useLanguage, type Language } from "../../context/LanguageContext";
import { BAR_COUNCILS, GUJARAT_DISTRICTS, PRACTICE_AREAS, formatSize, type DocKind, type DocMeta, type Gender } from "../../lib/lawyerStore";
import { DEMO_OTP, sendContactOtp, submitApplication, uploadDocument, verifyContactOtp } from "../../lib/lawyerAuth";

type L3 = Record<Language, string>;
const l = (en: string, hi: string, gu: string): L3 => ({ en, hi, gu });

const MAX_FILE = 5 * 1024 * 1024;
const DOC_TYPES = ["application/pdf", "image/jpeg", "image/png"];
const DRAFT_KEY = "cs_demo_lawyer_draft_v1";
const LANGS: { code: Language; label: string; short: string }[] = [
  { code: "en", label: "EN", short: "EN" },
  { code: "hi", label: "हिन्दी", short: "हिं" },
  { code: "gu", label: "ગુજરાતી", short: "ગુજ" },
];

/* =====================================================================
   Copy
===================================================================== */
const T = {
  haveAccount: l("Already registered?", "पहले से रजिस्टर्ड हैं?", "પહેલેથી રજિસ્ટર્ડ છો?"),
  signIn: l("Sign in", "साइन इन", "સાઇન ઇન"),
  title: l("Register as an advocate", "अधिवक्ता के रूप में रजिस्टर करें", "વકીલ તરીકે રજિસ્ટર કરો"),
  intro: l(
    "Currently onboarding advocates practicing in Gujarat. Takes about 5 minutes — our team verifies your Sanad and Bar Council of Gujarat ID.",
    "वर्तमान में गुजरात में प्रैक्टिस करने वाले अधिवक्ताओं के लिए। लगभग 5 मिनट लगते हैं — हमारी टीम आपकी सनद और बार काउंसिल ऑफ गुजरात ID जांचती है।",
    "હાલમાં માત્ર ગુજરાતમાં પ્રેક્ટિસ કરતા વકીલો માટે. લગભગ 5 મિનિટ લાગે છે — અમારી ટીમ તમારી સનદ અને બાર કાઉન્સિલ ઓફ ગુજરાત ID ચકાસે છે.",
  ),
  steps: [
    l("Personal", "व्यक्तिगत", "વ્યક્તિગત"),
    l("Practice", "प्रैक्टिस", "પ્રેક્ટિસ"),
    l("Documents", "दस्तावेज़", "દસ્તાવેજો"),
    l("Review", "समीक्षा", "સમીક્ષા"),
  ],
  stepOf: l("Step {n} of 4", "चरण {n} / 4", "તબક્કો {n} / 4"),
  required: l("* Required", "* आवश्यक", "* જરૂરી"),
  restored: l(
    "We restored your saved draft. Re-enter your password to continue.",
    "हमने आपका सहेजा हुआ ड्राफ्ट वापस लोड किया है। आगे बढ़ने के लिए पासवर्ड फिर से डालें।",
    "અમે તમારો સાચવેલો ડ્રાફ્ટ પાછો લાવ્યા છીએ. આગળ વધવા પાસવર્ડ ફરી દાખલ કરો.",
  ),

  /* step 1 */
  s1: l("Personal details", "व्यक्तिगत विवरण", "વ્યક્તિગત વિગતો"),
  photo: l("Profile photo", "प्रोफ़ाइल फ़ोटो", "પ્રોફાઇલ ફોટો"),
  photoHint: l(
    "Clear, front-facing photo · JPG or PNG · we resize it to 240 px",
    "साफ़, सामने से ली गई फ़ोटो · JPG या PNG · हम इसे 240 px में बदलते हैं",
    "સ્પષ્ટ, સામેથી લીધેલો ફોટો · JPG અથવા PNG · અમે તેને 240 px કરીએ છીએ",
  ),
  upload: l("Upload", "अपलोड", "અપલોડ"),
  change: l("Change", "बदलें", "બદલો"),
  fullName: l("Full name (as on Sanad)", "पूरा नाम (सनद के अनुसार)", "પૂરું નામ (સનદ મુજબ)"),
  dob: l("Date of birth", "जन्म तिथि", "જન્મ તારીખ"),
  mobile: l("Mobile number", "मोबाइल नंबर", "મોબાઇલ નંબર"),
  email: l("Email address", "ईमेल पता", "ઇમેઇલ સરનામું"),
  gender: l("Gender", "लिंग", "જાતિ"),
  gFemale: l("Female", "महिला", "સ્ત્રી"),
  gMale: l("Male", "पुरुष", "પુરુષ"),
  gOther: l("Other", "अन्य", "અન્ય"),
  gNa: l("Prefer not to say", "बताना नहीं चाहते", "કહેવા માંગતા નથી"),
  password: l("Create password", "पासवर्ड बनाएं", "પાસવર્ડ બનાવો"),
  confirm: l("Confirm password", "पासवर्ड की पुष्टि करें", "પાસવર્ડની પુષ્ટિ કરો"),
  pwHint: l("At least 8 characters with a letter and a number.", "कम से कम 8 अक्षर, जिसमें एक अक्षर और एक अंक हो।", "ઓછામાં ઓછા 8 અક્ષર, જેમાં એક અક્ષર અને એક અંક હોય."),
  sendOtp: l("Send OTP", "OTP भेजें", "OTP મોકલો"),
  otpPh: l("6-digit OTP", "6 अंकों का OTP", "6 અંકનો OTP"),
  verify: l("Verify", "वेरिफाई", "વેરિફાય"),
  verified: l("Verified", "वेरिफाइड", "વેરિફાઇડ"),
  otpSent: l("OTP sent. Enter the 6-digit code.", "OTP भेज दिया। 6 अंकों का कोड डालें।", "OTP મોકલ્યો. 6 અંકનો કોડ દાખલ કરો."),
  ePhoto: l("Add a profile photo.", "प्रोफ़ाइल फ़ोटो जोड़ें।", "પ્રોફાઇલ ફોટો ઉમેરો."),
  ePhotoFile: l("Use a JPG or PNG photo under 5 MB.", "5 MB से छोटी JPG या PNG फ़ोटो चुनें।", "5 MB થી નાનો JPG કે PNG ફોટો પસંદ કરો."),
  eName: l("Enter your full name.", "अपना पूरा नाम डालें।", "તમારું પૂરું નામ દાખલ કરો."),
  eDob: l("Enter a valid date of birth (age 21 or above).", "सही जन्म तिथि डालें (आयु 21 या उससे अधिक)।", "સાચી જન્મ તારીખ દાખલ કરો (ઉંમર 21 કે વધુ)."),
  eMobile: l("Enter a valid 10-digit mobile number.", "सही 10 अंकों का मोबाइल नंबर डालें।", "સાચો 10 અંકનો મોબાઇલ નંબર દાખલ કરો."),
  eMobileVerify: l("Verify your mobile number with the OTP.", "OTP से अपना मोबाइल नंबर वेरिफाई करें।", "OTP થી તમારો મોબાઇલ નંબર વેરિફાય કરો."),
  eEmail: l("Enter a valid email address.", "सही ईमेल पता डालें।", "સાચું ઇમેઇલ સરનામું દાખલ કરો."),
  eEmailVerify: l("Verify your email with the OTP.", "OTP से अपना ईमेल वेरिफाई करें।", "OTP થી તમારો ઇમેઇલ વેરિફાય કરો."),
  eGender: l("Choose an option.", "एक विकल्प चुनें।", "એક વિકલ્પ પસંદ કરો."),
  ePw: l("Use at least 8 characters with a letter and a number.", "कम से कम 8 अक्षर, एक अक्षर और एक अंक के साथ।", "ઓછામાં ઓછા 8 અક્ષર, એક અક્ષર અને એક અંક સાથે."),
  ePwMatch: l("Passwords don't match.", "पासवर्ड मेल नहीं खाते।", "પાસવર્ડ મેળ ખાતા નથી."),
  eOtp: l("That OTP isn't right.", "यह OTP सही नहीं है।", "આ OTP સાચો નથી."),

  /* step 2 */
  s2: l("Practice details", "प्रैक्टिस विवरण", "પ્રેક્ટિસ વિગતો"),
  council: l("State Bar Council", "राज्य बार काउंसिल", "રાજ્ય બાર કાઉન્સિલ"),
  councilPh: l("Select your Bar Council", "अपनी बार काउंसिल चुनें", "તમારી બાર કાઉન્સિલ પસંદ કરો"),
  enrolNo: l("Enrolment number", "एनरोलमेंट नंबर", "એનરોલમેન્ટ નંબર"),
  enrolDate: l("Date of enrolment", "एनरोलमेंट की तारीख़", "એનરોલમેન્ટની તારીખ"),
  exp: l("Years of practice", "प्रैक्टिस के वर्ष", "પ્રેક્ટિસના વર્ષો"),
  city: l("Practice city / district (Gujarat)", "प्रैक्टिस का शहर / ज़िला (गुजरात)", "પ્રેક્ટિસનું શહેર / જિલ્લો (ગુજરાત)"),
  court: l("Primary court", "मुख्य अदालत", "મુખ્ય કોર્ટ"),
  courtPh: l("e.g. City Civil & Sessions Court, Ahmedabad", "जैसे सिटी सिविल एंड सेशंस कोर्ट, अहमदाबाद", "દા.ત. સિટી સિવિલ એન્ડ સેશન્સ કોર્ટ, અમદાવાદ"),
  officeAddress: l("Office address", "कार्यालय का पता", "ઓફિસનું સરનામું"),
  officeAddressPh: l(
    "Chamber / Office no., building, street, PIN code",
    "चैंबर / कार्यालय संख्या, भवन, मार्ग, पिन कोड",
    "ચેમ્બર / ઓફિસ નં., બિલ્ડિંગ, રોડ, પિન કોડ",
  ),
  areas: l("Practice areas", "प्रैक्टिस के क्षेत्र", "પ્રેક્ટિસના ક્ષેત્રો"),
  areasHint: l("Pick up to 5", "अधिकतम 5 चुनें", "વધુમાં વધુ 5 પસંદ કરો"),
  eCouncil: l("Select your Bar Council.", "अपनी बार काउंसिल चुनें।", "તમારી બાર કાઉન્સિલ પસંદ કરો."),
  eEnrol: l("Enter your enrolment number (e.g. G/1482/2014).", "अपना एनरोलमेंट नंबर डालें (जैसे G/1482/2014)।", "તમારો એનરોલમેન્ટ નંબર દાખલ કરો (દા.ત. G/1482/2014)."),
  eEnrolDate: l("Enter a valid enrolment date (not in the future).", "सही एनरोलमेंट तारीख़ डालें (भविष्य की नहीं)।", "સાચી એનરોલમેન્ટ તારીખ દાખલ કરો (ભવિષ્યની નહીં)."),
  eExp: l("Enter years of practice (0 to 60).", "प्रैक्टिस के वर्ष डालें (0 से 60)।", "પ્રેક્ટિસના વર્ષો દાખલ કરો (0 થી 60)."),
  eCity: l("Enter your practice city or district.", "अपना प्रैक्टिस शहर या ज़िला डालें।", "તમારું પ્રેક્ટિસ શહેર કે જિલ્લો દાખલ કરો."),
  eCourt: l("Enter your primary court.", "अपनी मुख्य अदालत डालें।", "તમારી મુખ્ય કોર્ટ દાખલ કરો."),
  eOfficeAddress: l("Enter your complete office address.", "अपना पूरा कार्यालय पता डालें।", "તમારું સંપૂર્ણ ઓફિસનું સરનામું દાખલ કરો."),
  eAreas: l("Pick at least one practice area.", "कम से कम एक क्षेत्र चुनें।", "ઓછામાં ઓછું એક ક્ષેત્ર પસંદ કરો."),

  /* step 3 */
  s3: l("Upload your documents", "अपने दस्तावेज़ अपलोड करें", "તમારા દસ્તાવેજો અપલોડ કરો"),
  s3Intro: l(
    "Our verification team checks these against the Bar Council roll, usually within 24 hours. You'll get an SMS and email when your profile is approved.",
    "हमारी वेरिफिकेशन टीम इन्हें बार काउंसिल रोल से मिलाती है, आमतौर पर 24 घंटे में। प्रोफ़ाइल स्वीकृत होने पर आपको SMS और ईमेल मिलेगा।",
    "અમારી વેરિફિકેશન ટીમ તેને બાર કાઉન્સિલ રોલ સાથે ચકાસે છે, સામાન્ય રીતે 24 કલાકમાં. પ્રોફાઇલ મંજૂર થાય ત્યારે તમને SMS અને ઇમેઇલ મળશે.",
  ),
  verifiedTitle: l("Mobile and email verified", "मोबाइल और ईमेल वेरिफाइड", "મોબાઇલ અને ઇમેઇલ વેરિફાઇડ"),
  verifiedText: l("{m} and {e} were confirmed by OTP in step 1.", "{m} और {e} की पुष्टि चरण 1 में OTP से हुई।", "{m} અને {e} ની પુષ્ટિ તબક્કા 1 માં OTP થી થઈ."),
  reqDocs: l("Required documents", "आवश्यक दस्तावेज़", "જરૂરી દસ્તાવેજો"),
  fileRule: l("PDF, JPG or PNG · max 5 MB each", "PDF, JPG या PNG · प्रत्येक अधिकतम 5 MB", "PDF, JPG અથવા PNG · દરેક વધુમાં વધુ 5 MB"),
  docSanad: l("Enrolment Certificate (Sanad)", "एनरोलमेंट सर्टिफिकेट (सनद)", "એનરોલમેન્ટ સર્ટિફિકેટ (સનદ)"),
  docBar: l("Bar Council ID card", "बार काउंसिल ID कार्ड", "બાર કાઉન્સિલ ID કાર્ડ"),
  docCop: l("Certificate of Practice (COP)", "प्रैक्टिस प्रमाणपत्र (COP)", "પ્રેક્ટિસ સર્ટિફિકેટ (COP)"),
  optional: l("Optional", "वैकल्पिक", "વૈકલ્પિક"),
  drop: l("Drag a file here or", "फ़ाइल यहां खींचें या", "ફાઇલ અહીં ખેંચો અથવા"),
  browse: l("browse", "चुनें", "પસંદ કરો"),
  uploaded: l("Uploaded", "अपलोड हो गया", "અપલોડ થઈ ગયું"),
  uploading: l("Uploading…", "अपलोड हो रहा है…", "અપલોડ થઈ રહ્યું છે…"),
  replace: l("Replace", "बदलें", "બદલો"),
  remove: l("Remove", "हटाएं", "દૂર કરો"),
  otherTitle: l("Other supporting document", "अन्य सहायक दस्तावेज़", "અન્ય સહાયક દસ્તાવેજ"),
  otherText: l("Unlocks only if our verification team asks for it.", "केवल तभी खुलता है जब हमारी वेरिफिकेशन टीम मांगे।", "ફક્ત ત્યારે જ ખુલે છે જ્યારે અમારી વેરિફિકેશન ટીમ માંગે."),
  privTitle: l("No Aadhaar, PAN or other government ID needed", "आधार, PAN या अन्य सरकारी ID की ज़रूरत नहीं", "આધાર, PAN કે અન્ય સરકારી ID ની જરૂર નથી"),
  privText: l(
    "We only ask for documents that prove your enrolment. Files are encrypted on upload and only the verification team can open them.",
    "हम केवल वही दस्तावेज़ मांगते हैं जो आपका एनरोलमेंट साबित करें। फ़ाइलें अपलोड पर एन्क्रिप्ट होती हैं और केवल वेरिफिकेशन टीम खोल सकती है।",
    "અમે ફક્ત તમારું એનરોલમેન્ટ સાબિત કરતા દસ્તાવેજો માંગીએ છીએ. ફાઇલો અપલોડ પર એન્ક્રિપ્ટ થાય છે અને ફક્ત વેરિફિકેશન ટીમ ખોલી શકે છે.",
  ),
  eDocRequired: l("This document is required.", "यह दस्तावेज़ आवश्यक है।", "આ દસ્તાવેજ જરૂરી છે."),
  eType: l("Only PDF, JPG or PNG files are allowed.", "केवल PDF, JPG या PNG फ़ाइलें मान्य हैं।", "ફક્ત PDF, JPG કે PNG ફાઇલો માન્ય છે."),
  eSize: l("File is larger than 5 MB.", "फ़ाइल 5 MB से बड़ी है।", "ફાઇલ 5 MB થી મોટી છે."),
  eWait: l("Wait for the upload to finish.", "अपलोड पूरा होने तक रुकें।", "અપલોડ પૂરો થાય ત્યાં સુધી રાહ જુઓ."),

  /* step 4 */
  s4: l("Review and submit", "समीक्षा करें और जमा करें", "સમીક્ષા કરો અને સબમિટ કરો"),
  s4Intro: l("Check everything once. You can edit any section before you submit.", "सब कुछ एक बार जांच लें। जमा करने से पहले आप कोई भी भाग बदल सकते हैं।", "બધું એકવાર ચકાસી લો. સબમિટ કરતા પહેલાં તમે કોઈ પણ ભાગ બદલી શકો છો."),
  edit: l("Edit", "बदलें", "ફેરફાર"),
  rName: l("Name", "नाम", "નામ"),
  rDob: l("Date of birth", "जन्म तिथि", "જન્મ તારીખ"),
  rMobile: l("Mobile", "मोबाइल", "મોબાઇલ"),
  rEmail: l("Email", "ईमेल", "ઇમેઇલ"),
  rCouncil: l("Bar Council", "बार काउंसिल", "બાર કાઉન્સિલ"),
  rEnrol: l("Enrolment", "एनरोलमेंट", "એનરોલમેન્ટ"),
  rPractice: l("Practice", "प्रैक्टिस", "પ્રેક્ટિસ"),
  rOfficeAddress: l("Office address", "कार्यालय का पता", "ઓફિસનું સરનામું"),
  rAreas: l("Areas", "क्षेत्र", "ક્ષેત્રો"),
  rDocs: l("Documents", "दस्तावेज़", "દસ્તાવેજો"),
  cVerify: l(
    "I agree that CASE SUNO may verify my enrolment with the Bar Council.",
    "मैं सहमत हूं कि CASE SUNO बार काउंसिल से मेरे एनरोलमेंट की जांच कर सकता है।",
    "હું સંમત છું કે CASE SUNO બાર કાઉન્સિલ સાથે મારું એનરોલમેન્ટ ચકાસી શકે છે.",
  ),
  cTerms: l("I accept the Terms & Conditions and the Privacy Policy.", "मैं नियम और शर्तें तथा गोपनीयता नीति स्वीकार करता/करती हूं।", "હું નિયમો અને શરતો તથા ગોપનીયતા નીતિ સ્વીકારું છું."),
  cWa: l("Send hearing reminders on WhatsApp", "सुनवाई रिमाइंडर व्हाट्सएप पर भेजें", "સુનાવણી રિમાઇન્ડર વોટ્સએપ પર મોકલો"),
  cNews: l("Send me product news by email", "मुझे प्रोडक्ट समाचार ईमेल पर भेजें", "મને પ્રોડક્ટ સમાચાર ઇમેઇલ પર મોકલો"),
  optionalConsents: l("Optional", "वैकल्पिक", "વૈકલ્પિક"),
  eConsent: l("This is required to continue.", "आगे बढ़ने के लिए यह आवश्यक है।", "આગળ વધવા માટે આ જરૂરી છે."),
  duplicate: l(
    "An application or account with this mobile number, email or enrolment number already exists. Try signing in, or contact support.",
    "इस मोबाइल, ईमेल या एनरोलमेंट नंबर से आवेदन या अकाउंट पहले से मौजूद है। साइन इन करें या सपोर्ट से संपर्क करें।",
    "આ મોબાઇલ, ઇમેઇલ કે એનરોલમેન્ટ નંબર સાથે અરજી અથવા એકાઉન્ટ પહેલેથી છે. સાઇન ઇન કરો અથવા સપોર્ટનો સંપર્ક કરો.",
  ),
  network: l("Couldn't reach the server. Please try again.", "सर्वर से संपर्क नहीं हो सका। फिर कोशिश करें।", "સર્વર સુધી પહોંચી શક્યા નહીં. ફરી પ્રયત્ન કરો."),

  /* buttons + footer */
  back: l("Back", "वापस", "પાછળ"),
  cont: l("Continue", "आगे बढ़ें", "આગળ વધો"),
  submit: l("Submit application", "आवेदन जमा करें", "અરજી સબમિટ કરો"),
  submitting: l("Submitting…", "जमा हो रहा है…", "સબમિટ થઈ રહ્યું છે…"),
  draft: l("Draft saved on this device", "ड्राफ्ट इस डिवाइस पर सहेजा गया", "ડ્રાફ્ટ આ ડિવાઇસ પર સચવાયો"),
  saveExit: l("Save & exit", "सहेजें और बाहर निकलें", "સાચવો અને બહાર નીકળો"),

  /* success */
  okTitle: l("Application submitted", "आवेदन जमा हो गया", "અરજી સબમિટ થઈ ગઈ"),
  okBody: l(
    "Thank you. Our team will now verify your details. You can't sign in until your application is approved.",
    "धन्यवाद। अब हमारी टीम आपके विवरण जांचेगी। आवेदन स्वीकृत होने तक आप साइन इन नहीं कर सकेंगे।",
    "આભાર. હવે અમારી ટીમ તમારી વિગતો ચકાસશે. અરજી મંજૂર થાય ત્યાં સુધી તમે સાઇન ઇન કરી શકશો નહીં.",
  ),
  ref: l("Your reference", "आपका संदर्भ", "તમારો સંદર્ભ"),
  n1: l("We check your Sanad and Bar Council ID against the roll.", "हम आपकी सनद और बार काउंसिल ID को रोल से मिलाते हैं।", "અમે તમારી સનદ અને બાર કાઉન્સિલ ID ને રોલ સાથે ચકાસીએ છીએ."),
  n2: l("You get an SMS and email, usually within 24 hours.", "आपको SMS और ईमेल मिलता है, आमतौर पर 24 घंटे में।", "તમને SMS અને ઇમેઇલ મળે છે, સામાન્ય રીતે 24 કલાકમાં."),
  n3: l("Once approved, sign in with your mobile or email and password.", "स्वीकृत होने पर मोबाइल या ईमेल और पासवर्ड से साइन इन करें।", "મંજૂર થયા પછી મોબાઇલ કે ઇમેઇલ અને પાસવર્ડથી સાઇન ઇન કરો."),
  home: l("Back to home", "होम पर जाएं", "હોમ પર જાઓ"),
  toSignIn: l("Go to sign in", "साइन इन पर जाएं", "સાઇન ઇન પર જાઓ"),
};

/* =====================================================================
   Types, validation, helpers
===================================================================== */
interface RegForm {
  photo: string;
  fullName: string;
  dob: string;
  mobile: string;
  mobileVerified: boolean;
  email: string;
  emailVerified: boolean;
  gender: Gender | "";
  password: string;
  confirmPassword: string;
  barCouncil: string;
  enrolmentNo: string;
  enrolmentDate: string;
  experienceYears: string;
  city: string;
  primaryCourt: string;
  officeAddress: string;
  practiceAreas: string[];
  consentVerify: boolean;
  consentTerms: boolean;
  consentWhatsapp: boolean;
  consentNews: boolean;
}

const EMPTY: RegForm = {
  photo: "",
  fullName: "",
  dob: "",
  mobile: "",
  mobileVerified: false,
  email: "",
  emailVerified: false,
  gender: "",
  password: "",
  confirmPassword: "",
  barCouncil: "Gujarat",
  enrolmentNo: "",
  enrolmentDate: "",
  experienceYears: "",
  city: "",
  primaryCourt: "",
  officeAddress: "",
  practiceAreas: [],
  consentVerify: false,
  consentTerms: false,
  consentWhatsapp: true,
  consentNews: false,
};

interface DocEntry {
  status: "uploading" | "done" | "error";
  progress: number;
  fileName: string;
  size: number;
  meta?: DocMeta;
  error?: L3;
}
type DocState = Partial<Record<DocKind, DocEntry>>;

const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

const ageOn = (dob: string) => {
  const d = new Date(dob);
  if (!dob || isNaN(+d)) return -1;
  const t = new Date();
  let a = t.getFullYear() - d.getFullYear();
  const m = t.getMonth() - d.getMonth();
  if (m < 0 || (m === 0 && t.getDate() < d.getDate())) a--;
  return a;
};

function validate(step: number, f: RegForm, docs: DocState): Record<string, L3> {
  const e: Record<string, L3> = {};
  if (step === 0) {
    if (!f.photo) e.photo = T.ePhoto;
    if (f.fullName.trim().length < 3) e.fullName = T.eName;
    const age = ageOn(f.dob);
    if (age < 21 || age > 90) e.dob = T.eDob;
    if (!/^[6-9]\d{9}$/.test(f.mobile)) e.mobile = T.eMobile;
    if (f.email.trim() && !isEmail(f.email.trim())) e.email = T.eEmail;
    if (!f.gender) e.gender = T.eGender;
    if (f.password.length < 8 || !/[A-Za-z]/.test(f.password) || !/\d/.test(f.password)) e.password = T.ePw;
    if (f.confirmPassword !== f.password || !f.confirmPassword) e.confirmPassword = T.ePwMatch;
  }
  if (step === 1) {
    if (!f.barCouncil) e.barCouncil = T.eCouncil;
    if (!/^[A-Za-z0-9][A-Za-z0-9/&.\- ]{2,29}$/.test(f.enrolmentNo.trim())) e.enrolmentNo = T.eEnrol;
    const ed = new Date(f.enrolmentDate);
    if (!f.enrolmentDate || isNaN(+ed) || ed > new Date()) e.enrolmentDate = T.eEnrolDate;
    const yrs = Number(f.experienceYears);
    if (f.experienceYears === "" || !Number.isFinite(yrs) || yrs < 0 || yrs > 60) e.experienceYears = T.eExp;
    if (f.city.trim().length < 2) e.city = T.eCity;
    if (f.primaryCourt.trim().length < 3) e.primaryCourt = T.eCourt;
    if (f.officeAddress.trim().length < 5) e.officeAddress = T.eOfficeAddress;
    if (f.practiceAreas.length === 0) e.practiceAreas = T.eAreas;
  }
  if (step === 2) {
    (["sanad", "barId"] as DocKind[]).forEach((k) => {
      if (docs[k]?.status !== "done") e[k] = T.eDocRequired;
    });
    if (Object.values(docs).some((d) => d?.status === "uploading")) e.uploading = T.eWait;
  }
  if (step === 3) {
    if (!f.consentVerify) e.consentVerify = T.eConsent;
    if (!f.consentTerms) e.consentTerms = T.eConsent;
  }
  return e;
}

async function resizePhoto(file: File, size = 240): Promise<string> {
  const bmp = await createImageBitmap(file);
  const s = Math.min(bmp.width, bmp.height);
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas unavailable");
  ctx.drawImage(bmp, (bmp.width - s) / 2, (bmp.height - s) / 2, s, s, 0, 0, size, size);
  bmp.close?.();
  return canvas.toDataURL("image/jpeg", 0.82);
}

/* =====================================================================
   Styles
===================================================================== */
const AUTOFILL_FIX =
  "[&:-webkit-autofill]:shadow-[0_0_0_1000px_#fff_inset] [&:-webkit-autofill]:[-webkit-text-fill-color:#1E1D1A]";

const inputCls = (hasError: boolean, extra = "") =>
  `h-12 w-full rounded-xl border bg-white px-3.5 text-[16px] sm:text-[15px] text-[#1E1D1A] outline-none transition placeholder:text-[#9C9588] focus:ring-4 ${AUTOFILL_FIX} ${
    hasError
      ? "border-[#A33A2C] focus:border-[#A33A2C] focus:ring-[#A33A2C]/10"
      : "border-[#E2DDD2] focus:border-[#1F5C50] focus:ring-[#1F5C50]/10"
  } ${extra}`;

const CARD =
  "rounded-3xl border border-[#E8E4DB] bg-[#FDFCFB] p-5 shadow-[0_24px_60px_-40px_rgba(31,30,27,0.3)] sm:p-8";

const h2Cls = (isIndic: boolean) =>
  `text-[#1E1D1A] ${isIndic ? "font-sans text-[1.2rem] font-semibold" : "font-serif text-[1.6rem] font-semibold leading-tight"}`;

/* =====================================================================
   Small building blocks (module-level so they never remount)
===================================================================== */
const Field: React.FC<{
  id: string;
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}> = ({ id, label, required, hint, error, children }) => (
  <div>
    <label htmlFor={id} className="mb-2 block text-[13.5px] font-medium text-[#1E1D1A]">
      {label}
      {required && <span className="text-[#A33A2C]"> *</span>}
    </label>
    {children}
    {hint && !error && <p className="mt-1.5 text-[12.5px] text-[#8C8479]">{hint}</p>}
    {error && (
      <p id={`${id}-error`} role="alert" className="mt-1.5 text-[12.5px] text-[#A33A2C]">
        {error}
      </p>
    )}
  </div>
);

const Banner: React.FC<{ icon: React.ReactNode; title: string; text: string }> = ({ icon, title, text }) => (
  <div className="flex gap-3 rounded-2xl border border-[#D5E4DE] bg-[#E6EFEC] p-4 sm:p-5">
    <span className="mt-0.5 shrink-0 text-[#1F5C50]">{icon}</span>
    <div className="min-w-0">
      <p className="text-[14px] font-semibold text-[#174A41]">{title}</p>
      <p className="mt-0.5 text-[13px] leading-relaxed text-[#2F5D52] [overflow-wrap:anywhere]">{text}</p>
    </div>
  </div>
);

const Stepper: React.FC<{ step: number; labels: string[]; onJump: (i: number) => void }> = ({ step, labels, onJump }) => (
  <ol className="flex items-center" aria-label="Progress">
    {labels.map((label, i) => {
      const state = i < step ? "done" : i === step ? "current" : "todo";
      return (
        <li key={i} className={`flex items-center ${i < labels.length - 1 ? "flex-1" : ""}`}>
          <button
            type="button"
            disabled={state !== "done"}
            onClick={() => onJump(i)}
            aria-current={state === "current" ? "step" : undefined}
            className="flex items-center gap-2.5 disabled:cursor-default"
          >
            <span
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[12px] font-semibold transition-colors ${
                state === "done"
                  ? "bg-[#1F5C50] text-white"
                  : state === "current"
                    ? "bg-[#1E1D1A] text-white"
                    : "border border-[#D9D3C7] bg-white text-[#8C8479]"
              }`}
            >
              {state === "done" ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : i + 1}
            </span>
            <span
              className={`text-[13.5px] ${state === "current" ? "inline font-semibold text-[#1E1D1A]" : "hidden text-[#6B655B] sm:inline"}`}
            >
              {label}
            </span>
          </button>
          {i < labels.length - 1 && <span aria-hidden="true" className="mx-2 h-px flex-1 bg-[#DCD6C9] sm:mx-3" />}
        </li>
      );
    })}
  </ol>
);

/* Mobile / email with OTP verification */
interface ContactVerifyProps {
  channel: "mobile" | "email";
  id: string;
  label: string;
  placeholder: string;
  value: string;
  verified: boolean;
  error?: string;
  tr: (v: L3) => string;
  onChange: (v: string) => void;
  onVerified: () => void;
  onReset: () => void;
}

const ContactVerify: React.FC<ContactVerifyProps> = ({
  channel,
  id,
  label,
  placeholder,
  value,
  verified,
  error,
  tr,
  onChange,
  onVerified,
  onReset,
}) => {
  const [stage, setStage] = useState<"idle" | "sending" | "sent" | "checking">("idle");
  const [code, setCode] = useState("");
  const [localErr, setLocalErr] = useState<L3 | null>(null);

  const valid = channel === "mobile" ? /^[6-9]\d{9}$/.test(value) : isEmail(value.trim());

  const send = async () => {
    if (!valid) {
      setLocalErr(channel === "mobile" ? T.eMobile : T.eEmail);
      return;
    }
    setStage("sending");
    const r = await sendContactOtp({ channel, value });
    if (!r.ok) {
      setLocalErr(T.network);
      setStage("idle");
      return;
    }
    setLocalErr(null);
    setStage("sent");
  };

  const check = async () => {
    setStage("checking");
    const r = await verifyContactOtp({ channel, value, code });
    if (r.ok) {
      setStage("idle");
      setCode("");
      setLocalErr(null);
      onVerified();
    } else {
      const errCode = "error" in r ? r.error : "network";
      setLocalErr(errCode === "wrong" ? T.eOtp : T.network);
      setStage("sent");
    }
  };

  const reset = () => {
    setStage("idle");
    setCode("");
    setLocalErr(null);
    onReset();
  };

  const shownError = localErr ? tr(localErr) : error;
  const locked = verified || stage === "sent" || stage === "checking";

  return (
    <Field id={id} label={label} required error={shownError}>
      <div className="flex gap-2">
        <div className="relative min-w-0 flex-1">
          {channel === "mobile" && (
            <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[15px] text-[#6B655B]">+91</span>
          )}
          <input
            id={id}
            type={channel === "mobile" ? "tel" : "email"}
            inputMode={channel === "mobile" ? "numeric" : "email"}
            autoComplete={channel === "mobile" ? "tel-national" : "email"}
            autoCapitalize="none"
            spellCheck={false}
            value={value}
            readOnly={locked}
            onChange={(e) => {
              setLocalErr(null);
              onChange(channel === "mobile" ? e.target.value.replace(/\D/g, "").slice(0, 10) : e.target.value);
            }}
            placeholder={placeholder}
            aria-invalid={!!shownError}
            aria-describedby={shownError ? `${id}-error` : undefined}
            className={inputCls(!!shownError, `${channel === "mobile" ? "pl-12" : ""} ${locked ? "bg-[#F7F5EF]" : ""}`)}
          />
        </div>
        {verified ? (
          <button
            type="button"
            onClick={reset}
            className="h-12 shrink-0 rounded-xl border border-[#E2DDD2] bg-white px-3.5 text-[13px] font-medium text-[#4A4742] hover:bg-[#F7F5EF] cursor-pointer"
          >
            {tr(T.change)}
          </button>
        ) : stage === "idle" || stage === "sending" ? (
          <button
            type="button"
            onClick={send}
            disabled={stage === "sending"}
            className="inline-flex h-12 shrink-0 items-center gap-1.5 rounded-xl bg-[#1F5C50] px-4 text-[13px] font-medium text-white transition-colors hover:bg-[#174A41] disabled:opacity-60 cursor-pointer"
          >
            {stage === "sending" && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            {tr(T.sendOtp)}
          </button>
        ) : (
          <button
            type="button"
            onClick={reset}
            className="h-12 shrink-0 rounded-xl border border-[#E2DDD2] bg-white px-3.5 text-[13px] font-medium text-[#4A4742] hover:bg-[#F7F5EF] cursor-pointer"
          >
            {tr(T.change)}
          </button>
        )}
      </div>

      {verified && (
        <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[#E6EFEC] px-2.5 py-1 text-[12px] font-semibold text-[#1F5C50]">
          <Check className="h-3 w-3" strokeWidth={3} />
          {tr(T.verified)}
        </p>
      )}

      {(stage === "sent" || stage === "checking") && !verified && (
        <div className="mt-3">
          <p className="mb-2 text-[12.5px] text-[#6B655B]">{tr(T.otpSent)}</p>
          <div className="flex gap-2">
            <input
              value={code}
              onChange={(e) => {
                setLocalErr(null);
                setCode(e.target.value.replace(/\D/g, "").slice(0, 6));
              }}
              inputMode="numeric"
              autoComplete="one-time-code"
              placeholder={tr(T.otpPh)}
              aria-label={tr(T.otpPh)}
              className={inputCls(false, "tracking-[0.3em]")}
            />
            <button
              type="button"
              onClick={check}
              disabled={code.length !== 6 || stage === "checking"}
              className="inline-flex h-12 shrink-0 items-center gap-1.5 rounded-xl bg-[#1E1D1A] px-4 text-[13px] font-medium text-white hover:bg-[#33312B] disabled:opacity-50 cursor-pointer"
            >
              {stage === "checking" && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {tr(T.verify)}
            </button>
          </div>
          {process.env.NODE_ENV !== "production" && (
            <p className="mt-1.5 text-[11.5px] text-[#8C8479]">Demo OTP: {DEMO_OTP}</p>
          )}
        </div>
      )}
    </Field>
  );
};

/* One document upload slot */
interface DocSlotProps {
  label: string;
  required: boolean;
  entry?: DocEntry;
  error?: string;
  tr: (v: L3) => string;
  onFile: (f: File) => void;
  onRemove: () => void;
}

const FILE_ACCEPT = ".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png";

const DocSlot: React.FC<DocSlotProps> = ({ label, required, entry, error, tr, onFile, onRemove }) => {
  const [drag, setDrag] = useState(false);
  const pick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (file) onFile(file);
  };

  if (entry?.status === "uploading") {
    return (
      <div className="rounded-2xl border border-[#E2DDD2] bg-white p-4">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F4F1EA] text-[#1F5C50]">
            <Upload className="h-[18px] w-[18px]" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[14px] font-medium text-[#1E1D1A]">
              {label}
              {required && <span className="text-[#A33A2C]"> *</span>}
            </p>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#EFEBE3]">
              <div className="h-full rounded-full bg-[#1F5C50] transition-all" style={{ width: `${entry.progress}%` }} />
            </div>
            <p className="mt-1.5 truncate text-[12px] text-[#8C8479]">
              {entry.fileName} · {formatSize(entry.size)} · {entry.progress}%
            </p>
          </div>
          <button
            type="button"
            onClick={onRemove}
            aria-label={tr(T.remove)}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#8C8479] hover:bg-[#F2EFE9] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    );
  }

  if (entry?.status === "done") {
    return (
      <div className="rounded-2xl border border-[#D5E4DE] bg-white p-4">
        <div className="flex flex-wrap items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E6EFEC] text-[#1F5C50]">
            <FileText className="h-[18px] w-[18px]" />
          </span>
          <div className="min-w-0 flex-1 basis-40">
            <p className="text-[14px] font-medium text-[#1E1D1A]">
              {label}
              {required && <span className="text-[#A33A2C]"> *</span>}
            </p>
            <p className="truncate text-[12px] text-[#8C8479]">
              {entry.fileName} · {formatSize(entry.size)}
            </p>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#E6EFEC] px-2.5 py-0.5 text-[11.5px] font-semibold text-[#1F5C50]">
            <Check className="h-3 w-3" strokeWidth={3} />
            {tr(T.uploaded)}
          </span>
          <label className="cursor-pointer rounded-lg border border-[#E2DDD2] px-3 py-1.5 text-[12.5px] font-medium text-[#4A4742] hover:bg-[#F7F5EF]">
            {tr(T.replace)}
            <input type="file" accept={FILE_ACCEPT} className="sr-only" onChange={pick} />
          </label>
          <button
            type="button"
            onClick={onRemove}
            aria-label={tr(T.remove)}
            className="flex h-8 w-8 items-center justify-center rounded-full text-[#A33A2C] hover:bg-[#F8E9E5] cursor-pointer"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    );
  }

  const shown = entry?.error ? tr(entry.error) : error;
  return (
    <div>
      <label
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          const file = e.dataTransfer.files?.[0];
          if (file) onFile(file);
        }}
        className={`flex cursor-pointer flex-col items-center gap-1 rounded-2xl border-2 border-dashed px-4 py-6 text-center transition-colors ${
          shown ? "border-[#A33A2C]/60 bg-[#FBF3F1]" : drag ? "border-[#1F5C50] bg-[#E6EFEC]" : "border-[#D9D3C7] bg-white hover:border-[#1F5C50]/60"
        }`}
      >
        <Upload className="h-5 w-5 text-[#1F5C50]" />
        <span className="mt-1 text-[14px] font-medium text-[#1E1D1A]">
          {label}
          {required ? <span className="text-[#A33A2C]"> *</span> : <span className="font-normal text-[#8C8479]"> · {tr(T.optional)}</span>}
        </span>
        <span className="text-[12.5px] text-[#6B655B]">
          {tr(T.drop)} <span className="font-medium text-[#1F5C50]">{tr(T.browse)}</span>
        </span>
        <input type="file" accept={FILE_ACCEPT} className="sr-only" onChange={pick} />
      </label>
      {shown && (
        <p role="alert" className="mt-1.5 text-[12.5px] text-[#A33A2C]">
          {shown}
        </p>
      )}
    </div>
  );
};

const ReviewBlock: React.FC<{
  title: string;
  editLabel: string;
  onEdit: () => void;
  rows: [string, React.ReactNode][];
}> = ({ title, editLabel, onEdit, rows }) => (
  <div className="rounded-2xl border border-[#EDE9E0] bg-white p-4 sm:p-5">
    <div className="flex items-center justify-between gap-3">
      <h3 className="text-[14px] font-semibold text-[#1E1D1A]">{title}</h3>
      <button
        type="button"
        onClick={onEdit}
        className="inline-flex items-center gap-1 text-[12.5px] font-medium text-[#1F5C50] hover:text-[#174A41] cursor-pointer"
      >
        <Pencil className="h-3 w-3" />
        {editLabel}
      </button>
    </div>
    <dl className="mt-3 space-y-2">
      {rows.map(([k, v]) => (
        <div key={k} className="flex flex-col gap-0.5 text-[13.5px] sm:flex-row sm:gap-4">
          <dt className="shrink-0 text-[#8C8479] sm:w-32">{k}</dt>
          <dd className="min-w-0 text-[#1E1D1A] [overflow-wrap:anywhere]">{v}</dd>
        </div>
      ))}
    </dl>
  </div>
);

const Consent: React.FC<{
  checked: boolean;
  onChange: (v: boolean) => void;
  text: string;
  error?: string;
  children?: React.ReactNode;
}> = ({ checked, onChange, text, error, children }) => (
  <div>
    <label className="flex cursor-pointer items-start gap-3 text-[13.5px] leading-snug text-[#2C2A26]">
      <input type="checkbox" className="peer sr-only" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span
        className={`mt-0.5 flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-md border bg-white text-transparent transition peer-checked:border-[#1F5C50] peer-checked:bg-[#1F5C50] peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-[#1F5C50]/40 ${
          error ? "border-[#A33A2C]" : "border-[#CFC8BA]"
        }`}
      >
        <Check className="h-3 w-3" strokeWidth={3} />
      </span>
      <span>
        {text} {children}
      </span>
    </label>
    {error && (
      <p role="alert" className="mt-1 pl-[30px] text-[12.5px] text-[#A33A2C]">
        {error}
      </p>
    )}
  </div>
);

/* =====================================================================
   Page
===================================================================== */
export const LawyerRegisterPage: React.FC = () => {
  const { language, setLanguage } = useLanguage();
  const router = useRouter();
  const tr = (v: L3) => v[language];
  const isIndic = language !== "en";

  const [step, setStep] = useState(0);
  const [f, setF] = useState<RegForm>(EMPTY);
  const [docs, setDocs] = useState<DocState>({});
  const [attempted, setAttempted] = useState<Record<number, boolean>>({});
  const [hydrated, setHydrated] = useState(false);
  const [restored, setRestored] = useState(false);
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const [today, setToday] = useState("");
  const [photoError, setPhotoError] = useState<L3 | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<L3 | null>(null);
  const [done, setDone] = useState<{ reference: string } | null>(null);
  const tokens = useRef<Record<string, number>>({});

  const set = <K extends keyof RegForm>(k: K, v: RegForm[K]) => setF((p) => ({ ...p, [k]: v }));

  /* load draft once */
  useEffect(() => {
    setToday(new Date().toISOString().slice(0, 10));
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (raw) {
        const d = JSON.parse(raw) as { form?: Partial<RegForm>; savedAt?: string };
        if (d.form) {
          setF((p) => ({
            ...p,
            ...d.form,
            barCouncil: BAR_COUNCILS.includes(d.form?.barCouncil || "") ? d.form!.barCouncil! : "Gujarat",
            password: "",
            confirmPassword: "",
          }));
          setRestored(true);
        }
        if (d.savedAt) setSavedAt(d.savedAt);
      }
    } catch {
      /* ignore broken draft */
    }
    setHydrated(true);
  }, []);

  /* autosave (never saves passwords or files) */
  useEffect(() => {
    if (!hydrated || done) return;
    const id = window.setTimeout(() => {
      try {
        const at = new Date().toISOString();
        localStorage.setItem(DRAFT_KEY, JSON.stringify({ form: { ...f, password: "", confirmPassword: "" }, savedAt: at }));
        setSavedAt(at);
      } catch {
        /* storage full */
      }
    }, 700);
    return () => window.clearTimeout(id);
  }, [f, hydrated, done]);

  const errs = useMemo(() => validate(step, f, docs), [step, f, docs]);
  const err = (k: string) => (attempted[step] && errs[k] ? tr(errs[k]) : undefined);

  const go = (n: number) => {
    setStep(n);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const focusFirstError = () =>
    window.setTimeout(() => {
      const el = document.querySelector<HTMLElement>('[aria-invalid="true"], [role="alert"]');
      el?.scrollIntoView({ block: "center", behavior: "smooth" });
      if (el && "focus" in el) el.focus({ preventScroll: true });
    }, 60);

  const next = () => {
    setAttempted((p) => ({ ...p, [step]: true }));
    if (Object.keys(errs).length) {
      focusFirstError();
      return;
    }
    go(step + 1);
  };

  /* photo */
  const onPhoto = async (file?: File) => {
    if (!file) return;
    if (!["image/jpeg", "image/png"].includes(file.type) || file.size > MAX_FILE) {
      setPhotoError(T.ePhotoFile);
      return;
    }
    try {
      set("photo", await resizePhoto(file));
      setPhotoError(null);
    } catch {
      setPhotoError(T.ePhotoFile);
    }
  };

  /* documents */
  const startUpload = async (kind: DocKind, file: File) => {
    const fail = (error: L3) =>
      setDocs((p) => ({ ...p, [kind]: { status: "error", progress: 0, fileName: file.name, size: file.size, error } }));
    if (!DOC_TYPES.includes(file.type)) return fail(T.eType);
    if (file.size > MAX_FILE) return fail(T.eSize);

    const token = (tokens.current[kind] = (tokens.current[kind] ?? 0) + 1);
    setDocs((p) => ({ ...p, [kind]: { status: "uploading", progress: 0, fileName: file.name, size: file.size } }));
    const res = await uploadDocument(file, kind, (pct) => {
      if (tokens.current[kind] !== token) return;
      setDocs((p) => (p[kind]?.status === "uploading" ? { ...p, [kind]: { ...p[kind]!, progress: pct } } : p));
    });
    if (tokens.current[kind] !== token) return; // removed or replaced meanwhile
    setDocs((p) => ({
      ...p,
      [kind]: res.ok
        ? { status: "done", progress: 100, fileName: file.name, size: file.size, meta: res.doc }
        : { status: "error", progress: 0, fileName: file.name, size: file.size, error: T.network },
    }));
  };

  const removeDoc = (kind: DocKind) => {
    tokens.current[kind] = (tokens.current[kind] ?? 0) + 1;
    setDocs((p) => {
      const n = { ...p };
      delete n[kind];
      return n;
    });
  };

  /* submit */
  const submit = async () => {
    setAttempted((p) => ({ ...p, 3: true }));
    for (const s of [0, 1, 2, 3]) {
      if (Object.keys(validate(s, f, docs)).length) {
        setAttempted((p) => ({ ...p, [s]: true }));
        go(s);
        focusFirstError();
        return;
      }
    }
    setSubmitting(true);
    setSubmitError(null);
    const documents = (["sanad", "barId", "cop", "other"] as DocKind[]).flatMap((k) => {
      const m = docs[k]?.meta;
      return docs[k]?.status === "done" && m ? [m] : [];
    });
    const res = await submitApplication({
      password: f.password,
      application: {
        fullName: f.fullName.trim(),
        dob: f.dob,
        mobile: f.mobile,
        email: f.email.trim(),
        gender: f.gender as Gender,
        photo: f.photo,
        barCouncil: f.barCouncil,
        enrolmentNo: f.enrolmentNo.trim(),
        enrolmentDate: f.enrolmentDate,
        experienceYears: Number(f.experienceYears),
        city: f.city.trim(),
        primaryCourt: f.primaryCourt.trim(),
        officeAddress: f.officeAddress.trim(),
        practiceAreas: f.practiceAreas,
        documents,
        consents: { verifyEnrolment: f.consentVerify, terms: f.consentTerms, whatsapp: f.consentWhatsapp, productNews: f.consentNews },
        language,
      },
    });
    setSubmitting(false);
    if (!res.ok) {
      const errCode = "error" in res ? res.error : "network";
      setSubmitError(errCode === "duplicate" ? T.duplicate : T.network);
      return;
    }
    try {
      localStorage.removeItem(DRAFT_KEY);
    } catch {
      /* ignore */
    }
    setDone({ reference: res.reference });
    window.scrollTo({ top: 0 });
  };

  const toggleArea = (a: string) =>
    setF((p) => {
      const has = p.practiceAreas.includes(a);
      if (!has && p.practiceAreas.length >= 5) return p;
      return { ...p, practiceAreas: has ? p.practiceAreas.filter((x) => x !== a) : [...p.practiceAreas, a] };
    });

  const savedTime = savedAt
    ? new Date(savedAt).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", hour12: true }).toUpperCase()
    : null;

  /* ---------------- header ---------------- */
  const header = (
    <header className="border-b border-[#EDE9E0] bg-white/70 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-[1100px] items-center justify-between gap-3 px-4 sm:px-8">
        <Link href="/" aria-label="CASE SUNO home">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.png" alt="CASE SUNO" className="h-8 w-auto sm:h-9" />
        </Link>
        <div className="flex items-center gap-3 sm:gap-5">
          <div role="group" aria-label="Language" className="flex items-center gap-0.5 rounded-full border border-[#E8E4DB] bg-white/80 p-1">
            {LANGS.map((x) => (
              <button
                key={x.code}
                type="button"
                onClick={() => setLanguage(x.code)}
                aria-pressed={language === x.code}
                className={`rounded-full px-2.5 py-1.5 text-[12px] font-medium transition-colors cursor-pointer sm:px-3 ${
                  language === x.code ? "bg-[#1E1D1A] text-white" : "text-[#4A4742] hover:bg-[#F2EFE9]"
                }`}
              >
                <span className="sm:hidden">{x.short}</span>
                <span className="hidden sm:inline">{x.label}</span>
              </button>
            ))}
          </div>
          <p className="hidden text-[13px] text-[#6B655B] sm:block">
            {tr(T.haveAccount)}{" "}
            <Link href="/login" className="font-medium text-[#1F5C50] hover:text-[#174A41]">
              {tr(T.signIn)}
            </Link>
          </p>
          <Link href="/login" className="text-[13px] font-medium text-[#1F5C50] sm:hidden">
            {tr(T.signIn)}
          </Link>
        </div>
      </div>
    </header>
  );

  /* ---------------- success ---------------- */
  if (done) {
    return (
      <div className="min-h-screen bg-[#FAF9F6]">
        {header}
        <main className="mx-auto max-w-[620px] px-4 py-10 sm:py-16">
          <div className={`${CARD} cs-rise text-center`}>
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#1F5C50] text-white">
              <Check className="h-7 w-7" strokeWidth={3} />
            </span>
            <h1 className={`mt-5 ${isIndic ? "font-sans text-[1.5rem] font-semibold" : "font-serif text-[2.2rem] font-semibold leading-tight"} text-[#1E1D1A]`}>
              {tr(T.okTitle)}
            </h1>
            <p className="mx-auto mt-3 max-w-[460px] text-[14.5px] leading-relaxed text-[#6B655B]">{tr(T.okBody)}</p>
            <div className="mx-auto mt-5 inline-block rounded-xl bg-[#F4F1EA] px-4 py-2.5">
              <p className="text-[11.5px] uppercase tracking-wider text-[#8C8479]">{tr(T.ref)}</p>
              <p className="text-[15px] font-semibold tracking-wide text-[#1E1D1A]">{done.reference}</p>
            </div>
            <ol className="mx-auto mt-6 max-w-[460px] space-y-3 text-left">
              {[T.n1, T.n2, T.n3].map((n, i) => (
                <li key={i} className="flex gap-3 text-[13.5px] text-[#3F3F3B]">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#E6EFEC] text-[12px] font-semibold text-[#1F5C50]">
                    {i + 1}
                  </span>
                  <span className="pt-0.5">{tr(n)}</span>
                </li>
              ))}
            </ol>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <Link
                href="/"
                className="inline-flex h-11 items-center justify-center rounded-full border border-[#D9D3C7] bg-white px-6 text-[14px] font-medium text-[#1E1D1A] hover:bg-[#F7F5EF]"
              >
                {tr(T.home)}
              </Link>
              <Link
                href="/login"
                className="inline-flex h-11 items-center justify-center rounded-full bg-[#1E1D1A] px-6 text-[14px] font-medium text-white hover:bg-[#33312B]"
              >
                {tr(T.toSignIn)}
              </Link>
            </div>
          </div>
        </main>
      </div>
    );
  }

  const councilErr = err("barCouncil");
  const genderOptions: [Gender, L3][] = [
    ["female", T.gFemale],
    ["male", T.gMale],
    ["other", T.gOther],
    ["na", T.gNa],
  ];

  return (
    <div className="min-h-screen bg-[#FAF9F6]">
      {header}

      <main className="mx-auto max-w-[880px] px-4 pb-10 pt-8 sm:px-6 sm:pt-12">
        <h1 className={`text-[#171613] ${isIndic ? "font-sans text-[1.7rem] font-semibold leading-snug" : "font-serif text-[2.3rem] font-medium leading-[1.05] sm:text-[2.9rem]"}`}>
          {tr(T.title)}
        </h1>
        <p className="mt-3 max-w-[680px] text-[14.5px] leading-relaxed text-[#4A4742] sm:text-[15.5px]">{tr(T.intro)}</p>

        <div className="mt-7">
          <Stepper step={step} labels={T.steps.map(tr)} onJump={go} />
        </div>

        {restored && step === 0 && (
          <p className="mt-5 rounded-xl bg-[#F6EEDC] px-4 py-3 text-[13px] text-[#8A6420]">{tr(T.restored)}</p>
        )}

        <div className="mt-6 space-y-5">
          {/* ================= STEP 1 ================= */}
          {step === 0 && (
            <section className={`${CARD} cs-rise`}>
              <div className="flex items-baseline justify-between gap-3">
                <h2 className={h2Cls(isIndic)}>{tr(T.s1)}</h2>
                <span className="text-[12.5px] text-[#8C8479]">{tr(T.required)}</span>
              </div>

              {/* photo */}
              <div className="mt-6 flex flex-wrap items-center gap-4 border-b border-[#EDE9E0] pb-6">
                <div
                  className={`flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full border bg-[#F4F1EA] ${
                    err("photo") || photoError ? "border-[#A33A2C]" : "border-[#E2DDD2]"
                  }`}
                >
                  {f.photo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={f.photo} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <UserRound className="h-8 w-8 text-[#B5AD9E]" strokeWidth={1.5} />
                  )}
                </div>
                <div className="min-w-[180px] flex-1">
                  <p className="text-[13.5px] font-medium text-[#1E1D1A]">
                    {tr(T.photo)} <span className="text-[#A33A2C]">*</span>
                  </p>
                  <p className="mt-0.5 text-[12.5px] leading-snug text-[#8C8479]">{tr(T.photoHint)}</p>
                  {(photoError || err("photo")) && (
                    <p role="alert" className="mt-1 text-[12.5px] text-[#A33A2C]">
                      {photoError ? tr(photoError) : err("photo")}
                    </p>
                  )}
                </div>
                <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border border-[#D9D3C7] bg-white px-4 text-[13px] font-medium text-[#1E1D1A] hover:bg-[#F7F5EF]">
                  <Camera className="h-4 w-4 text-[#1F5C50]" />
                  {f.photo ? tr(T.change) : tr(T.upload)}
                  <input
                    type="file"
                    accept="image/jpeg,image/png"
                    className="sr-only"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      e.target.value = "";
                      void onPhoto(file);
                    }}
                  />
                </label>
              </div>

              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                <Field id="fullName" label={tr(T.fullName)} required error={err("fullName")}>
                  <input
                    id="fullName"
                    autoComplete="name"
                    value={f.fullName}
                    onChange={(e) => set("fullName", e.target.value)}
                    aria-invalid={!!err("fullName")}
                    aria-describedby={err("fullName") ? "fullName-error" : undefined}
                    className={inputCls(!!err("fullName"))}
                  />
                </Field>
                <Field id="dob" label={tr(T.dob)} required error={err("dob")}>
                  <input
                    id="dob"
                    type="date"
                    autoComplete="bday"
                    max={today || undefined}
                    value={f.dob}
                    onChange={(e) => set("dob", e.target.value)}
                    aria-invalid={!!err("dob")}
                    aria-describedby={err("dob") ? "dob-error" : undefined}
                    className={inputCls(!!err("dob"))}
                  />
                </Field>

                <Field id="mobile" label={tr(T.mobile)} required error={err("mobile")}>
                  <div className="relative">
                    <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[14.5px] font-medium text-[#6B655B]">
                      +91
                    </span>
                    <input
                      id="mobile"
                      type="tel"
                      inputMode="numeric"
                      autoComplete="tel-national"
                      value={f.mobile}
                      onChange={(e) => set("mobile", e.target.value.replace(/\D/g, "").slice(0, 10))}
                      placeholder="98100 12345"
                      aria-invalid={!!err("mobile")}
                      aria-describedby={err("mobile") ? "mobile-error" : undefined}
                      className={inputCls(!!err("mobile"), "pl-12")}
                    />
                  </div>
                </Field>
                <Field id="email" label={tr(T.email)} error={err("email")}>
                  <input
                    id="email"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    value={f.email}
                    onChange={(e) => set("email", e.target.value)}
                    placeholder="you@example.in"
                    aria-invalid={!!err("email")}
                    aria-describedby={err("email") ? "email-error" : undefined}
                    className={inputCls(!!err("email"))}
                  />
                </Field>
              </div>

              <div className="mt-5">
                <p id="gender-label" className="mb-2 text-[13.5px] font-medium text-[#1E1D1A]">
                  {tr(T.gender)} <span className="text-[#A33A2C]">*</span>
                </p>
                <div role="radiogroup" aria-labelledby="gender-label" className="flex flex-wrap gap-2">
                  {genderOptions.map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      role="radio"
                      aria-checked={f.gender === val}
                      onClick={() => set("gender", val)}
                      className={`rounded-full border px-4 py-2 text-[13.5px] font-medium transition-colors cursor-pointer ${
                        f.gender === val
                          ? "border-[#1F5C50] bg-[#E6EFEC] text-[#1F5C50]"
                          : "border-[#E2DDD2] bg-white text-[#4A4742] hover:border-[#BFB6A6]"
                      }`}
                    >
                      {tr(label)}
                    </button>
                  ))}
                </div>
                {err("gender") && (
                  <p role="alert" className="mt-1.5 text-[12.5px] text-[#A33A2C]">
                    {err("gender")}
                  </p>
                )}
              </div>

              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                <Field id="password" label={tr(T.password)} required hint={tr(T.pwHint)} error={err("password")}>
                  <input
                    id="password"
                    type="password"
                    autoComplete="new-password"
                    value={f.password}
                    onChange={(e) => set("password", e.target.value)}
                    aria-invalid={!!err("password")}
                    aria-describedby={err("password") ? "password-error" : undefined}
                    className={inputCls(!!err("password"))}
                  />
                </Field>
                <Field id="confirmPassword" label={tr(T.confirm)} required error={err("confirmPassword")}>
                  <input
                    id="confirmPassword"
                    type="password"
                    autoComplete="new-password"
                    value={f.confirmPassword}
                    onChange={(e) => set("confirmPassword", e.target.value)}
                    aria-invalid={!!err("confirmPassword")}
                    aria-describedby={err("confirmPassword") ? "confirmPassword-error" : undefined}
                    className={inputCls(!!err("confirmPassword"))}
                  />
                </Field>
              </div>
            </section>
          )}

          {/* ================= STEP 2 ================= */}
          {step === 1 && (
            <section className={`${CARD} cs-rise`}>
              <div className="flex items-baseline justify-between gap-3">
                <h2 className={h2Cls(isIndic)}>{tr(T.s2)}</h2>
                <span className="text-[12.5px] text-[#8C8479]">{tr(T.required)}</span>
              </div>

              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <Field id="barCouncil" label={tr(T.council)} required error={councilErr}>
                    <div className="relative">
                      <select
                        id="barCouncil"
                        value={f.barCouncil}
                        onChange={(e) => set("barCouncil", e.target.value)}
                        aria-invalid={!!councilErr}
                        aria-describedby={councilErr ? "barCouncil-error" : undefined}
                        className={inputCls(!!councilErr, `appearance-none pr-10 ${f.barCouncil ? "" : "text-[#9C9588]"}`)}
                      >
                        <option value="">{tr(T.councilPh)}</option>
                        {BAR_COUNCILS.map((c) => (
                          <option key={c} value={c}>
                            Bar Council of {c}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C8479]" />
                    </div>
                  </Field>
                </div>

                <Field id="enrolmentNo" label={tr(T.enrolNo)} required error={err("enrolmentNo")}>
                  <input
                    id="enrolmentNo"
                    autoCapitalize="characters"
                    value={f.enrolmentNo}
                    onChange={(e) => set("enrolmentNo", e.target.value.toUpperCase())}
                    placeholder="G/1482/2014"
                    aria-invalid={!!err("enrolmentNo")}
                    aria-describedby={err("enrolmentNo") ? "enrolmentNo-error" : undefined}
                    className={inputCls(!!err("enrolmentNo"))}
                  />
                </Field>
                <Field id="enrolmentDate" label={tr(T.enrolDate)} required error={err("enrolmentDate")}>
                  <input
                    id="enrolmentDate"
                    type="date"
                    max={today || undefined}
                    value={f.enrolmentDate}
                    onChange={(e) => set("enrolmentDate", e.target.value)}
                    aria-invalid={!!err("enrolmentDate")}
                    aria-describedby={err("enrolmentDate") ? "enrolmentDate-error" : undefined}
                    className={inputCls(!!err("enrolmentDate"))}
                  />
                </Field>
                <Field id="experienceYears" label={tr(T.exp)} required error={err("experienceYears")}>
                  <input
                    id="experienceYears"
                    type="number"
                    inputMode="numeric"
                    min={0}
                    max={60}
                    value={f.experienceYears}
                    onChange={(e) => set("experienceYears", e.target.value)}
                    aria-invalid={!!err("experienceYears")}
                    aria-describedby={err("experienceYears") ? "experienceYears-error" : undefined}
                    className={inputCls(!!err("experienceYears"))}
                  />
                </Field>
                <Field id="city" label={tr(T.city)} required error={err("city")}>
                  <input
                    id="city"
                    list="gujarat-districts-list"
                    value={f.city}
                    onChange={(e) => set("city", e.target.value)}
                    placeholder="e.g. Ahmedabad, Surat, Vadodara"
                    aria-invalid={!!err("city")}
                    aria-describedby={err("city") ? "city-error" : undefined}
                    className={inputCls(!!err("city"))}
                  />
                  <datalist id="gujarat-districts-list">
                    {GUJARAT_DISTRICTS.map((d) => (
                      <option key={d} value={d} />
                    ))}
                  </datalist>
                </Field>
                <div className="sm:col-span-2">
                  <Field id="primaryCourt" label={tr(T.court)} required error={err("primaryCourt")}>
                    <input
                      id="primaryCourt"
                      value={f.primaryCourt}
                      onChange={(e) => set("primaryCourt", e.target.value)}
                      placeholder={tr(T.courtPh)}
                      aria-invalid={!!err("primaryCourt")}
                      aria-describedby={err("primaryCourt") ? "primaryCourt-error" : undefined}
                      className={inputCls(!!err("primaryCourt"))}
                    />
                  </Field>
                </div>
                <div className="sm:col-span-2">
                  <Field id="officeAddress" label={tr(T.officeAddress)} required error={err("officeAddress")}>
                    <textarea
                      id="officeAddress"
                      rows={2}
                      required
                      value={f.officeAddress}
                      onChange={(e) => set("officeAddress", e.target.value)}
                      placeholder={tr(T.officeAddressPh)}
                      aria-invalid={!!err("officeAddress")}
                      aria-describedby={err("officeAddress") ? "officeAddress-error" : undefined}
                      className={`${inputCls(!!err("officeAddress"))} h-auto py-3 resize-y`}
                    />
                  </Field>
                </div>
              </div>

              <div className="mt-5">
                <p id="areas-label" className="text-[13.5px] font-medium text-[#1E1D1A]">
                  {tr(T.areas)} <span className="text-[#A33A2C]">*</span>{" "}
                  <span className="font-normal text-[#8C8479]">· {tr(T.areasHint)}</span>
                </p>
                <div role="group" aria-labelledby="areas-label" className="mt-2 flex flex-wrap gap-2">
                  {PRACTICE_AREAS.map((a) => {
                    const on = f.practiceAreas.includes(a);
                    return (
                      <button
                        key={a}
                        type="button"
                        aria-pressed={on}
                        onClick={() => toggleArea(a)}
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-[13px] font-medium transition-colors cursor-pointer ${
                          on ? "border-[#1F5C50] bg-[#E6EFEC] text-[#1F5C50]" : "border-[#E2DDD2] bg-white text-[#4A4742] hover:border-[#BFB6A6]"
                        }`}
                      >
                        {on && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                        {a}
                      </button>
                    );
                  })}
                </div>
                {err("practiceAreas") && (
                  <p role="alert" className="mt-1.5 text-[12.5px] text-[#A33A2C]">
                    {err("practiceAreas")}
                  </p>
                )}
              </div>
            </section>
          )}

          {/* ================= STEP 3 ================= */}
          {step === 2 && (
            <>
              <section className="cs-rise space-y-5">
                <div>
                  <h2 className={h2Cls(isIndic)}>{tr(T.s3)}</h2>
                  <p className="mt-2 max-w-[700px] text-[14px] leading-relaxed text-[#4A4742]">{tr(T.s3Intro)}</p>
                </div>
              </section>

              <section className={`${CARD} cs-rise`}>
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                  <h3 className={h2Cls(isIndic)}>{tr(T.reqDocs)}</h3>
                  <span className="text-[12.5px] text-[#8C8479]">{tr(T.fileRule)}</span>
                </div>
                <div className="mt-5 space-y-4">
                  <DocSlot label={tr(T.docSanad)} required entry={docs.sanad} error={err("sanad")} tr={tr} onFile={(x) => void startUpload("sanad", x)} onRemove={() => removeDoc("sanad")} />
                  <DocSlot label={tr(T.docBar)} required entry={docs.barId} error={err("barId")} tr={tr} onFile={(x) => void startUpload("barId", x)} onRemove={() => removeDoc("barId")} />
                </div>

                <div className="my-6 border-t border-[#EDE9E0]" />
                <h3 className={h2Cls(isIndic)}>{tr(T.optional)}</h3>
                <div className="mt-5 space-y-4">
                  <DocSlot label={tr(T.docCop)} required={false} entry={docs.cop} tr={tr} onFile={(x) => void startUpload("cop", x)} onRemove={() => removeDoc("cop")} />
                  <div className="flex items-start gap-3 rounded-2xl border border-[#EDE9E0] bg-[#F7F5EF] p-4">
                    <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#8C8479]" />
                    <div>
                      <p className="text-[13.5px] font-medium text-[#4A4742]">{tr(T.otherTitle)}</p>
                      <p className="mt-0.5 text-[12.5px] text-[#8C8479]">{tr(T.otherText)}</p>
                    </div>
                  </div>
                </div>
                {err("uploading") && (
                  <p role="alert" className="mt-4 text-[12.5px] text-[#A33A2C]">
                    {err("uploading")}
                  </p>
                )}
              </section>

              <div className="cs-rise">
                <Banner icon={<ShieldCheck className="h-5 w-5" />} title={tr(T.privTitle)} text={tr(T.privText)} />
              </div>
            </>
          )}

          {/* ================= STEP 4 ================= */}
          {step === 3 && (
            <section className="cs-rise space-y-4">
              <div>
                <h2 className={h2Cls(isIndic)}>{tr(T.s4)}</h2>
                <p className="mt-2 text-[14px] text-[#4A4742]">{tr(T.s4Intro)}</p>
              </div>

              <ReviewBlock
                title={tr(T.steps[0])}
                editLabel={tr(T.edit)}
                onEdit={() => go(0)}
                rows={[
                  [tr(T.rName), (
                    <span className="inline-flex items-center gap-2">
                      {f.photo && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={f.photo} alt="" className="h-7 w-7 rounded-full object-cover" />
                      )}
                      {f.fullName}
                    </span>
                  )],
                  [tr(T.rDob), f.dob],
                  [tr(T.rMobile), `+91 ${f.mobile}`],
                  [tr(T.rEmail), f.email.trim() || "—"],
                ]}
              />
              <ReviewBlock
                title={tr(T.steps[1])}
                editLabel={tr(T.edit)}
                onEdit={() => go(1)}
                rows={[
                  [tr(T.rCouncil), `Bar Council of ${f.barCouncil}`],
                  [tr(T.rEnrol), `${f.enrolmentNo} · ${f.enrolmentDate}`],
                  [tr(T.rPractice), `${f.city} · ${f.primaryCourt} · ${f.experienceYears} yrs`],
                  [tr(T.rOfficeAddress), f.officeAddress],
                  [tr(T.rAreas), f.practiceAreas.join(", ")],
                ]}
              />
              <ReviewBlock
                title={tr(T.steps[2])}
                editLabel={tr(T.edit)}
                onEdit={() => go(2)}
                rows={[
                  [tr(T.rDocs), (
                    <ul className="space-y-1">
                      {(["sanad", "barId", "cop"] as DocKind[]).map((k) =>
                        docs[k]?.status === "done" ? (
                          <li key={k}>
                            {docs[k]!.fileName} <span className="text-[#8C8479]">· {formatSize(docs[k]!.size)}</span>
                          </li>
                        ) : null,
                      )}
                    </ul>
                  )],
                ]}
              />

              <div className={`${CARD} space-y-4`}>
                <Consent checked={f.consentVerify} onChange={(v) => set("consentVerify", v)} text={tr(T.cVerify)} error={err("consentVerify")} />
                <Consent checked={f.consentTerms} onChange={(v) => set("consentTerms", v)} text={tr(T.cTerms)} error={err("consentTerms")}>
                  <Link href="/terms-and-conditions" target="_blank" className="font-medium text-[#1F5C50] underline-offset-2 hover:underline">
                    T&amp;C
                  </Link>{" "}
                  ·{" "}
                  <Link href="/privacy-policy" target="_blank" className="font-medium text-[#1F5C50] underline-offset-2 hover:underline">
                    Privacy
                  </Link>
                </Consent>
                <div className="border-t border-[#EDE9E0] pt-4">
                  <p className="mb-3 text-[12px] font-semibold uppercase tracking-wider text-[#8C8479]">{tr(T.optionalConsents)}</p>
                  <div className="space-y-3">
                    <Consent checked={f.consentWhatsapp} onChange={(v) => set("consentWhatsapp", v)} text={tr(T.cWa)} />
                    <Consent checked={f.consentNews} onChange={(v) => set("consentNews", v)} text={tr(T.cNews)} />
                  </div>
                </div>
              </div>

              {submitError && (
                <p role="alert" className="rounded-xl bg-[#F8E9E5] px-4 py-3 text-[13px] leading-relaxed text-[#A33A2C]">
                  {tr(submitError)}
                </p>
              )}
            </section>
          )}
        </div>
      </main>

      {/* footer controls */}
      <div className="sticky bottom-0 border-t border-[#EDE9E0] bg-[#FAF9F6]/95 backdrop-blur">
        <div className="mx-auto flex max-w-[880px] flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3 sm:px-6">
          <p className="order-2 w-full text-[12.5px] text-[#8C8479] sm:order-1 sm:w-auto">
            {tr(T.stepOf).replace("{n}", String(step + 1))} · {tr(T.draft)}
            {savedTime ? ` · ${savedTime}` : ""}
          </p>
          <div className="order-1 flex w-full items-center gap-2.5 sm:order-2 sm:w-auto">
            {step > 0 && (
              <button
                type="button"
                onClick={() => go(step - 1)}
                className="inline-flex h-11 items-center gap-1.5 rounded-full border border-[#D9D3C7] bg-white px-5 text-[14px] font-medium text-[#1E1D1A] hover:bg-[#F7F5EF] cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
                {tr(T.back)}
              </button>
            )}
            {step > 0 && (
              <button
                type="button"
                onClick={() => router.push("/")}
                className="hidden h-11 px-3 text-[13px] font-medium text-[#6B655B] hover:text-[#1E1D1A] sm:inline-flex sm:items-center cursor-pointer"
              >
                {tr(T.saveExit)}
              </button>
            )}
            {step < 3 ? (
              <button
                type="button"
                onClick={next}
                className="group inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-[#1E1D1A] px-6 text-[14px] font-medium text-white transition-all hover:bg-[#33312B] active:scale-[0.99] sm:flex-none cursor-pointer"
              >
                {tr(T.cont)}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={submit}
                disabled={submitting}
                className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-[#1F5C50] px-6 text-[14px] font-medium text-white transition-all hover:bg-[#174A41] active:scale-[0.99] disabled:opacity-60 sm:flex-none cursor-pointer"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                {submitting ? tr(T.submitting) : tr(T.submit)}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};