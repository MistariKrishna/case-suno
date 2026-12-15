import type { Language } from "../context/LanguageContext";
import { diffDaysFromToday, normalizeToIso, toLocalDate } from "./lawyerDates";
import type { CaseStatus, NavTab } from "./lawyerPanelData";
import type { ApplicationStatus, DocKind, Gender, LockedFieldKey } from "./lawyerStore";
import type { NewsCategoryId } from "./newsTypes";

export type L3 = Record<Language, string>;

export const LANG_OPTIONS: { code: Language; label: string; short: string; native: string }[] = [
  { code: "en", label: "EN", short: "EN", native: "English" },
  { code: "hi", label: "हिन्दी", short: "हिं", native: "हिन्दी" },
  { code: "gu", label: "ગુજરાતી", short: "ગુજ", native: "ગુજરાતી" },
];

export const MONTHS_SHORT_BY_LANG: Record<Language, readonly string[]> = {
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  hi: ["जन", "फ़र", "मार्च", "अप्रैल", "मई", "जून", "जुल", "अग", "सित", "अक्टू", "नव", "दिस"],
  gu: ["જાન્યુ", "ફેબ્રુ", "માર્ચ", "એપ્રિલ", "મે", "જૂન", "જુલાઈ", "ઓગ", "સપ્ટે", "ઓક્ટો", "નવે", "ડિસે"],
};

export const MONTHS_FULL_BY_LANG: Record<Language, readonly string[]> = {
  en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
  hi: ["जनवरी", "फ़रवरी", "मार्च", "अप्रैल", "मई", "जून", "जुलाई", "अगस्त", "सितंबर", "अक्टूबर", "नवंबर", "दिसंबर"],
  gu: ["જાન્યુઆરી", "ફેબ્રુઆરી", "માર્ચ", "એપ્રિલ", "મે", "જૂન", "જુલાઈ", "ઓગસ્ટ", "સપ્ટેમ્બર", "ઓક્ટોબર", "નવેમ્બર", "ડિસેમ્બર"],
};

export const WEEKDAYS_SHORT_BY_LANG: Record<Language, readonly string[]> = {
  // Monday-first for Calendar grid
  en: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
  hi: ["सोम", "मंगल", "बुध", "गुरु", "शुक्र", "शनि", "रवि"],
  gu: ["સોમ", "મંગળ", "બુધ", "ગુરુ", "શુક્ર", "શનિ", "રવિ"],
};

const JS_DAY_TO_MON_INDEX = [6, 0, 1, 2, 3, 4, 5] as const;

export function formatLocalizedShortDate(raw: string | undefined, lang: Language): string {
  const d = toLocalDate(normalizeToIso(raw));
  return `${d.getDate()} ${MONTHS_SHORT_BY_LANG[lang][d.getMonth()]}`;
}

export function formatLocalizedDisplayDate(raw: string | undefined, lang: Language): string {
  const d = toLocalDate(normalizeToIso(raw));
  const dd = String(d.getDate()).padStart(2, "0");
  return `${dd} ${MONTHS_SHORT_BY_LANG[lang][d.getMonth()]} ${d.getFullYear()}`;
}

export function formatLocalizedWeekdayHeading(iso: string, lang: Language): string {
  const d = toLocalDate(normalizeToIso(iso));
  const monIdx = JS_DAY_TO_MON_INDEX[d.getDay()];
  const weekday = WEEKDAYS_SHORT_BY_LANG[lang][monIdx];
  return `${weekday}, ${d.getDate()} ${MONTHS_SHORT_BY_LANG[lang][d.getMonth()]} ${d.getFullYear()}`;
}

export function formatLocalizedRelativeLabel(iso: string, lang: Language): string {
  const diff = diffDaysFromToday(iso);
  if (diff === 0) return LAWYER_I18N[lang].dates.today;
  if (diff === 1) return LAWYER_I18N[lang].dates.tomorrow;
  if (diff === -1) return LAWYER_I18N[lang].dates.yesterday;
  if (diff > 1) return LAWYER_I18N[lang].dates.inDays(diff);
  return LAWYER_I18N[lang].dates.daysAgo(Math.abs(diff));
}

export function formatLocalizedIntlDateTime(iso: string, lang: Language): string {
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return iso;
  const locale = lang === "hi" ? "hi-IN" : lang === "gu" ? "gu-IN" : "en-IN";
  return new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(dt);
}

export function formatLocalizedTime(iso: string, lang: Language): string {
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return "";
  const locale = lang === "hi" ? "hi-IN" : lang === "gu" ? "gu-IN" : "en-IN";
  return new Intl.DateTimeFormat(locale, {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(dt);
}

export function localizedCaseStatusBadge(status: CaseStatus, lang: Language): string {
  const badges = LAWYER_I18N[lang].caseBadges;
  if (status === "manual") return badges.manual;
  if (status === "mismatch") return badges.mismatch;
  if (status === "sync_failed") return badges.syncFailed;
  return badges.api;
}

export function localizedAttentionReason(reason: string | undefined, lang: Language): string | undefined {
  if (!reason) return reason;
  if (lang === "en") return reason;
  if (reason.includes("Last refresh failed")) return LAWYER_I18N[lang].caseBadges.syncFailedReason;
  if (reason.includes("Court date differs")) return LAWYER_I18N[lang].caseBadges.mismatchReason;
  return reason;
}

export function localizedAttentionBadge(badge: string | undefined, lang: Language): string | undefined {
  if (!badge) return badge;
  if (lang === "en") return badge;
  if (badge === "Sync failed") return LAWYER_I18N[lang].caseBadges.syncFailed;
  if (badge === "Date mismatch") return LAWYER_I18N[lang].caseBadges.mismatch;
  return badge;
}

export interface LawyerPanelCopy {
  brand: {
    panelTitle: string;
    advocatePrefix: string;
    languageLabel: string;
    openNav: string;
    closeNav: string;
  };
  nav: Record<NavTab, string>;
  dates: {
    today: string;
    tomorrow: string;
    yesterday: string;
    inDays: (n: number) => string;
    daysAgo: (n: number) => string;
    anchorTodayLabel: string;
  };
  caseBadges: {
    api: string;
    apiVerified: string;
    manual: string;
    mismatch: string;
    syncFailed: string;
    disposed: string;
    syncFailedReason: string;
    mismatchReason: string;
  };
  dashboard: {
    greeting: (name: string) => string;
    todaySummary: (todayLabel: string, count: number) => string;
    checkingPortals: string;
    checkUpdates: (count: number) => string;
    addCase: string;
    bannerAttention: (count: number) => string;
    bannerAllSynced: (count: number) => string;
    dismiss: string;
    statSavedCases: string;
    statHearingsToday: string;
    statNext7Days: string;
    statNeedAttention: string;
    todaysHearings: string;
    noHearingsToday: string;
    needsAttention: string;
    allDatesResolved: string;
    upcoming: string;
    allCasesArrow: string;
    courtNews: string;
    demoSample: string;
    allNewsArrow: string;
  };
  newsPopup: {
    courtNewsLabel: string;
    readStory: string;
    next: (n: number) => string;
    dismissAria: string;
  };
  search: {
    title: string;
    subtitle: string;
    placeholder: string;
    allCourts: string;
    courtGujaratHc: string;
    courtAhmedabad: string;
    courtSurat: string;
    courtVadodara: string;
    courtRajkot: string;
    inSavedDiary: (count: number) => string;
    noSavedMatch: string;
    ecourtsMatches: string;
    liveSyncReady: string;
    nextPrefix: string;
    saved: string;
    addToMyCases: string;
  };
  myCases: {
    title: string;
    subtitle: (count: number) => string;
    addCase: string;
    tabAll: (count: number) => string;
    tabToday: (count: number) => string;
    tabAttention: (count: number) => string;
    tabApi: string;
    tabManual: string;
  };
  calendar: {
    title: string;
    subtitle: (count: number) => string;
    today: string;
    addDate: string;
    legendVerified: string;
    legendManual: string;
    legendMismatch: string;
    showAll: string;
    hearingSingular: string;
    hearingPlural: string;
    noHearingsForDate: string;
    syncStatus: string;
    lastRefresh: string;
    lastRefreshValue: string;
    datesCheckedMonth: string;
    mismatchesReview: string;
    syncNote: string;
    badgeVerified: string;
    badgeManual: string;
    badgePending: string;
    badgeMismatch: string;
    listedAt: (time: string) => string;
  };
  news: {
    title: string;
    liveBadge: string;
    subtitle: string;
    lastUpdated: string;
    cached: string;
    searchPlaceholder: string;
    clearSearchAria: string;
    retry: string;
    missingKeyTitle: string;
    loadErrorTitle: string;
    hideSamples: string;
    viewSamplesDemo: string;
    noArticlesTitle: string;
    noMatchForQuery: (cat: string, q: string) => string;
    noArticlesInCat: (cat: string) => string;
    clearSearch: string;
    switchAllNews: string;
    readArticle: string;
    demoCircularsBadge: string;
    demoCircularsNote: string;
    markAllRead: string;
    showSamples: (count: number) => string;
    liveAlertLabel: string;
    itemOfTotal: (idx: number, total: number) => string;
    nextBtn: (remaining: number) => string;
    genericFetchError: string;
    genericNetworkError: string;
    categories: Record<NewsCategoryId, { label: string; description: string }>;
  };
  modals: {
    addCase: {
      title: string;
      subtitle: string;
      validationError: string;
      caseTitleLabel: string;
      caseTitlePlaceholder: string;
      caseNumberLabel: string;
      caseNumberPlaceholder: string;
      nextDateLabel: string;
      courtLabel: string;
      courtPlaceholder: string;
      courtroomLabel: string;
      courtroomPlaceholder: string;
      dateSourceLabel: string;
      sourceApi: string;
      sourceManual: string;
      stageLabel: string;
      stagePlaceholder: string;
      defaultStage: string;
      cancel: string;
      saveCase: string;
    };
    caseDetail: {
      closeAria: string;
      mismatchDetected: string;
      mismatchBodyPrefix: string;
      mismatchBodyMiddle: string;
      mismatchBodySuffix: string;
      useCourtDate: (date: string) => string;
      keepDiaryDate: (date: string) => string;
      externalCourtFacts: string;
      readOnlyApi: string;
      court: string;
      parties: string;
      externalStatus: string;
      apiNextDate: string;
      lastSynced: string;
      awaitingApi: string;
      syncTimedOutToday: string;
      disposedStatus: string;
      pendingPrefix: string;
      refreshing: string;
      refreshFromEcourts: string;
      privateState: string;
      strictlyPrivate: string;
      activeNextDate: string;
      manualEntry: string;
      dateStatus: string;
      savedHearings: string;
      recordSingular: string;
      recordPlural: string;
      reopenCase: string;
      markDisposed: string;
      hearingHistory: string;
      hearingHistorySub: string;
      addHearingRecord: string;
      newHearingEntry: string;
      errBothDates: string;
      errNextAfterHearing: string;
      errProceedingsOutcome: string;
      errPdfType: string;
      errPdfSize: string;
      errPdfRead: string;
      errPdfAttach: string;
      hearingDate: string;
      nextDateSet: string;
      summaryProceedings: string;
      proceedingsPlaceholder: string;
      judgmentOutcome: string;
      outcomePlaceholder: string;
      personalNotesOpt: string;
      personalNotes: string;
      notesPlaceholder: string;
      orderPdfOpt: string;
      orderPdf: string;
      uploadPdf: string;
      removePdfAria: string;
      cancel: string;
      saveRecord: string;
      nextDateSetPrefix: string;
      edit: string;
      save: string;
    };
    newsStory: {
      done: string;
    };
  };
  profile: {
    title: string;
    subtitle: string;
    signOut: string;
    languageCardTitle: string;
    languageCardDesc: string;
    editableTitle: string;
    editableSub: string;
    saveChanges: string;
    savedNotice: string;
    profilePhoto: string;
    photoHint: string;
    changePhoto: string;
    uploadPhoto: string;
    remove: string;
    practiceStateLabel: string;
    practiceDistrictLabel: string;
    primaryCourtLabel: string;
    experienceYearsLabel: string;
    altMobileLabel: string;
    altMobilePlaceholder: string;
    officeAddressLabel: string;
    officeAddressPlaceholder: string;
    practiceAreasLabel: string;
    atLeastOneReq: string;
    bioLabel: string;
    bioPlaceholder: string;
    errPhotoType: string;
    errPhotoSize: string;
    errPhotoRead: string;
    errState: string;
    errDistrict: string;
    errCourt: string;
    errAreas: string;
    errExperience: string;
    errOfficeAddress: string;
    errAltMobile: string;
    lockedTitle: string;
    requestChange: string;
    lockedIntegrityNote: string;
    changeSubmittedNotice: string;
    verificationStatusLabel: string;
    yourChangeRequests: (count: number) => string;
    reqApproved: string;
    reqRejected: string;
    reqPending: string;
    submittedPrefix: string;
    docSingular: string;
    docPlural: string;
    adminNotePrefix: string;
    regDocsTitle: string;
    regDocsEmpty: string;
    viewDoc: string;
    docKinds: Record<DocKind, string>;
    alertsTitle: string;
    waReminders: string;
    waRemindersDesc: string;
    smsAlerts: string;
    smsAlertsDesc: string;
    alertSaved: string;
    lockedLabels: Record<LockedFieldKey, string>;
    genders: Record<Gender, string>;
    appStatuses: Record<ApplicationStatus, string>;
    practiceAreas: Record<string, string>;
    changeModal: {
      title: string;
      subtitle: string;
      selectFields: string;
      currentPrefix: string;
      newPlaceholder: (fieldLabel: string) => string;
      reasonLabel: string;
      reasonPlaceholder: string;
      docsLabel: string;
      docsHint: string;
      uploadDocs: string;
      removeDocAria: string;
      cancel: string;
      submit: string;
      errDocType: string;
      errDocSize: string;
      errSelectField: string;
      errEnterValue: (fieldLabel: string) => string;
      errInvalidEmail: string;
      errInvalidMobile: string;
      errChangeOne: string;
      errReason: string;
      errUploadDoc: string;
      errGeneric: string;
    };
  };
}

export const LAWYER_I18N: Record<Language, LawyerPanelCopy> = {
  en: {
    brand: {
      panelTitle: "Lawyer Panel",
      advocatePrefix: "Adv.",
      languageLabel: "Language",
      openNav: "Open navigation menu",
      closeNav: "Close navigation menu",
    },
    nav: {
      dashboard: "Dashboard",
      search: "Search cases",
      cases: "My cases",
      calendar: "Case calendar",
      news: "Court news",
      profile: "Profile & settings",
    },
    dates: {
      today: "Today",
      tomorrow: "Tomorrow",
      yesterday: "Yesterday",
      inDays: (n) => `In ${n} days`,
      daysAgo: (n) => `${n} days ago`,
      anchorTodayLabel: "Tue, 1 Dec 2026",
    },
    caseBadges: {
      api: "API date",
      apiVerified: "API Verified",
      manual: "Manual – awaiting verification",
      mismatch: "Date mismatch",
      syncFailed: "Sync failed",
      disposed: "Closed / Disposed",
      syncFailedReason: "Last refresh failed — saved data unchanged",
      mismatchReason: "Court date differs from your date — choose one",
    },
    dashboard: {
      greeting: (name) => `Good morning, ${name}`,
      todaySummary: (todayLabel, count) =>
        `${todayLabel} · ${count} hearing${count === 1 ? "" : "s"} today`,
      checkingPortals: "Checking portals…",
      checkUpdates: (count) => `Check court updates (${count})`,
      addCase: "+  Add a case",
      bannerAttention: (count) =>
        `${count} matter${count === 1 ? "" : "s"} require your confirmation — click a row under Needs attention to resolve.`,
      bannerAllSynced: (count) => `All ${count} saved cases are synced with eCourtsIndia.`,
      dismiss: "Dismiss",
      statSavedCases: "Saved cases",
      statHearingsToday: "Hearings today",
      statNext7Days: "Next 7 days",
      statNeedAttention: "Need attention",
      todaysHearings: "Today's hearings",
      noHearingsToday: "No hearings listed for today.",
      needsAttention: "Needs attention",
      allDatesResolved: "All dates and court syncs are resolved.",
      upcoming: "Upcoming",
      allCasesArrow: "All cases →",
      courtNews: "Court news",
      demoSample: "Demo sample",
      allNewsArrow: "All news →",
    },
    newsPopup: {
      courtNewsLabel: "Court news",
      readStory: "Read story",
      next: (n) => `Next (${n})`,
      dismissAria: "Dismiss court news alert",
    },
    search: {
      title: "Search cases",
      subtitle: "Search your saved matters or look up records from eCourtsIndia by party name or case number.",
      placeholder: "Search by party name, case number (e.g. R/CR.MA/1234/2025) or court...",
      allCourts: "All Gujarat courts",
      courtGujaratHc: "High Court of Gujarat",
      courtAhmedabad: "City Civil & District Court, Ahmedabad",
      courtSurat: "District & Sessions Court, Surat",
      courtVadodara: "District Court, Vadodara",
      courtRajkot: "Commercial & District Court, Rajkot",
      inSavedDiary: (count) => `In your saved diary (${count})`,
      noSavedMatch: "No saved cases match your filter.",
      ecourtsMatches: "eCourtsIndia directory matches",
      liveSyncReady: "Live sync ready",
      nextPrefix: "Next:",
      saved: "Saved",
      addToMyCases: "+ Add to My cases",
    },
    myCases: {
      title: "My cases",
      subtitle: (count) => `${count} saved matters tracked across Gujarat courts.`,
      addCase: "+  Add a case",
      tabAll: (count) => `All (${count})`,
      tabToday: (count) => `Today (${count})`,
      tabAttention: (count) => `Need attention (${count})`,
      tabApi: "API synced",
      tabManual: "Manual",
    },
    calendar: {
      title: "Case calendar",
      subtitle: (count) => `${count} scheduled hearings across your active matters`,
      today: "Today",
      addDate: "+ Add date",
      legendVerified: "API verified",
      legendManual: "Manual entry",
      legendMismatch: "Date mismatch",
      showAll: "Show all",
      hearingSingular: "hearing",
      hearingPlural: "hearings",
      noHearingsForDate: "No hearings scheduled for this date.",
      syncStatus: "Sync status",
      lastRefresh: "Last eCourts refresh",
      lastRefreshValue: "Today, 9:42 AM",
      datesCheckedMonth: "Dates checked this month",
      mismatchesReview: "Mismatches to review",
      syncNote: "Dates from eCourtsIndia refresh every 6 hours. Manual dates stay amber until the court record confirms them.",
      badgeVerified: "Verified",
      badgeManual: "Manual",
      badgePending: "Pending",
      badgeMismatch: "Mismatch",
      listedAt: (time) => `Listed at ${time}`,
    },
    news: {
      title: "News & Updates",
      liveBadge: "Live GNews India",
      subtitle: "Indian news headlines fetched via GNews API. Clicking any card opens the original publisher in a new tab.",
      lastUpdated: "Last updated:",
      cached: "(cached)",
      searchPlaceholder: "Filter loaded headlines...",
      clearSearchAria: "Clear headline filter",
      retry: "Retry",
      missingKeyTitle: "GNews API key not configured",
      loadErrorTitle: "Unable to load live news",
      hideSamples: "Hide sample circulars",
      viewSamplesDemo: "View sample court circulars (Demo)",
      noArticlesTitle: "No articles found",
      noMatchForQuery: (cat, q) => `No loaded headlines in "${cat}" match "${q}".`,
      noArticlesInCat: (cat) => `GNews returned no recent Indian headlines for "${cat}".`,
      clearSearch: "Clear search",
      switchAllNews: "Switch to All News",
      readArticle: "Read Article",
      demoCircularsBadge: "Demo sample circulars",
      demoCircularsNote: "Static practice circulars for UI preview (separate from live GNews API articles).",
      markAllRead: "Mark all read",
      showSamples: (count) => `Show samples (${count})`,
      liveAlertLabel: "Latest news alert",
      itemOfTotal: (idx, total) => `${idx} of ${total}`,
      nextBtn: (remaining) => `Next (${remaining})`,
      genericFetchError: "Could not load live news right now. Please try again.",
      genericNetworkError: "Network error while contacting the news service. Please retry.",
      categories: {
        all: { label: "All News", description: "Latest top Indian headlines from GNews" },
        judiciary: {
          label: "Court & Judiciary",
          description: "Keyword-filtered from Indian national headlines (GNews does not provide a dedicated judiciary category)",
        },
        government: { label: "Government & Policies", description: "Keyword-filtered from Indian national headlines" },
        legal: {
          label: "Legal Updates",
          description: "Keyword-filtered from Indian national headlines (GNews does not provide a dedicated legal-news category)",
        },
        business: { label: "Business", description: "Indian business and commercial headlines" },
        technology: { label: "Technology", description: "Indian technology and digital updates" },
        india: { label: "India News", description: "Top national headlines across India" },
      },
    },
    modals: {
      addCase: {
        title: "Add a case",
        subtitle: "Track a matter by CNR / case number or save a manual diary date.",
        validationError: "Please enter case title, case number, court, and hearing date.",
        caseTitleLabel: "Case title",
        caseTitlePlaceholder: "e.g. Verma Enterprises vs State Bank of India",
        caseNumberLabel: "Case number",
        caseNumberPlaceholder: "e.g. W.P.(C) 2241/2025",
        nextDateLabel: "Next hearing date",
        courtLabel: "Court",
        courtPlaceholder: "High Court of Gujarat",
        courtroomLabel: "Courtroom / Hall (optional)",
        courtroomPlaceholder: "e.g. Court No. 14",
        dateSourceLabel: "Date source",
        sourceApi: "eCourts API sync",
        sourceManual: "Manual diary entry",
        stageLabel: "Stage / purpose (optional)",
        stagePlaceholder: "e.g. Arguments / Evidence",
        defaultStage: "Listed for hearing",
        cancel: "Cancel",
        saveCase: "Save case",
      },
      caseDetail: {
        closeAria: "Close case details",
        mismatchDetected: "Date mismatch detected",
        mismatchBodyPrefix: "eCourts record shows ",
        mismatchBodyMiddle: ", while your diary entry lists ",
        mismatchBodySuffix: ". Choose which date to keep:",
        useCourtDate: (date) => `Use court date (${date})`,
        keepDiaryDate: (date) => `Keep diary date (${date})`,
        externalCourtFacts: "External Court Facts",
        readOnlyApi: "Read-only API",
        court: "Court",
        parties: "Parties",
        externalStatus: "External Status",
        apiNextDate: "API Next Date",
        lastSynced: "Last Synced",
        awaitingApi: "Awaiting API",
        syncTimedOutToday: "Sync timed out today",
        disposedStatus: "Disposed / Closed",
        pendingPrefix: "Pending",
        refreshing: "Refreshing from eCourtsIndia…",
        refreshFromEcourts: "Refresh from eCourtsIndia",
        privateState: "Lawyer's Private State",
        strictlyPrivate: "Strictly Private",
        activeNextDate: "Active Next Date",
        manualEntry: "Manual Entry",
        dateStatus: "Date Status",
        savedHearings: "Saved Hearings",
        recordSingular: "record",
        recordPlural: "records",
        reopenCase: "Reopen Active Case",
        markDisposed: "Mark Case as Closed / Disposed",
        hearingHistory: "Chronological Hearing History",
        hearingHistorySub: "Append-first ledger — prior hearing records are preserved permanently.",
        addHearingRecord: "Add Hearing Record",
        newHearingEntry: "New hearing entry",
        errBothDates: "Please choose both hearing date and next date set.",
        errNextAfterHearing: "Next date set must be after the hearing date.",
        errProceedingsOutcome: "Please enter summary / proceedings and outcome.",
        errPdfType: "Please upload a PDF (.pdf) file.",
        errPdfSize: "PDF file must be 10 MB or smaller.",
        errPdfRead: "Could not read the selected PDF.",
        errPdfAttach: "Could not attach PDF.",
        hearingDate: "Hearing Date",
        nextDateSet: "Next Date Set",
        summaryProceedings: "Summary / Proceedings",
        proceedingsPlaceholder: "Arguments heard, documents filed, or bench directions...",
        judgmentOutcome: "Judgment / Outcome",
        outcomePlaceholder: "e.g. Adjourned to next date for final disposal.",
        personalNotesOpt: "Personal Notes (optional)",
        personalNotes: "Personal Notes",
        notesPlaceholder: "Private reminder for next sitting...",
        orderPdfOpt: "Order / Document PDF (optional)",
        orderPdf: "Order / Document PDF",
        uploadPdf: "Upload PDF",
        removePdfAria: "Remove PDF",
        cancel: "Cancel",
        saveRecord: "Save record",
        nextDateSetPrefix: "Next date set:",
        edit: "Edit",
        save: "Save",
      },
      newsStory: {
        done: "Done",
      },
    },
    profile: {
      title: "Profile & settings",
      subtitle: "Update your practice profile or submit an Admin Change Request for locked Bar Council credentials.",
      signOut: "Sign out",
      languageCardTitle: "Panel language",
      languageCardDesc: "Choose your preferred language for the Lawyer Panel interface.",
      editableTitle: "Editable practice profile",
      editableSub: "Changes here save immediately to your advocate profile.",
      saveChanges: "Save changes",
      savedNotice: "Profile changes saved.",
      profilePhoto: "Profile photo",
      photoHint: "JPG, JPEG, or PNG · maximum 10 MB",
      changePhoto: "Change photo",
      uploadPhoto: "Upload photo",
      remove: "Remove",
      practiceStateLabel: "Practice state *",
      practiceDistrictLabel: "Practice district / city *",
      primaryCourtLabel: "Primary court *",
      experienceYearsLabel: "Years of experience *",
      altMobileLabel: "Alternate mobile number",
      altMobilePlaceholder: "Optional 10-digit mobile",
      officeAddressLabel: "Office / chamber address *",
      officeAddressPlaceholder: "Chamber / Office no., building, street, PIN code",
      practiceAreasLabel: "Practice areas *",
      atLeastOneReq: "(at least 1 required)",
      bioLabel: "About / Bio",
      bioPlaceholder: "Brief overview of your legal practice, notable appearances, and languages...",
      errPhotoType: "Profile photo must be a JPG, JPEG, or PNG image.",
      errPhotoSize: "Profile photo must be 10 MB or smaller.",
      errPhotoRead: "Could not process image. Please choose another JPG or PNG file.",
      errState: "Please select your practice state.",
      errDistrict: "Please enter your practice district / city.",
      errCourt: "Please enter your primary court.",
      errAreas: "Select at least 1 practice area.",
      errExperience: "Years of experience must be between 0 and 60.",
      errOfficeAddress: "Please enter your office / chamber address.",
      errAltMobile: "Alternate mobile number must be a valid 10-digit Indian mobile number.",
      lockedTitle: "Locked Bar Council credentials",
      requestChange: "Request change",
      lockedIntegrityNote:
        "These fields are locked after verification to maintain Bar Council verification integrity. Submit an Admin Change Request with valid supporting documents—locked fields update only after Admin review and approval.",
      changeSubmittedNotice:
        "Admin Change Request submitted. You will see updates here once reviewed in the Admin Panel.",
      verificationStatusLabel: "Verification Status",
      yourChangeRequests: (count) => `Your change requests (${count})`,
      reqApproved: "Approved",
      reqRejected: "Rejected",
      reqPending: "Pending review",
      submittedPrefix: "Submitted",
      docSingular: "doc",
      docPlural: "docs",
      adminNotePrefix: "Admin note:",
      regDocsTitle: "Uploaded registration documents",
      regDocsEmpty: "No registration documents attached.",
      viewDoc: "View",
      docKinds: {
        sanad: "Sanad / Enrolment Certificate",
        barId: "Bar Council ID Card",
        cop: "Certificate of Practice",
        other: "Supporting Document",
      },
      alertsTitle: "Hearing & mismatch alerts",
      waReminders: "WhatsApp reminders",
      waRemindersDesc: "Evening digest at 7:00 PM for next-day hearings and urgent date mismatches.",
      smsAlerts: "SMS court sync alerts",
      smsAlertsDesc: "Immediate SMS when eCourts updates a next date or a sync fails.",
      alertSaved: "Alert preferences updated.",
      lockedLabels: {
        fullName: "Full Name",
        gender: "Gender",
        email: "Email Address",
        mobile: "Mobile Number",
        barCouncil: "Bar Council",
        enrolmentNo: "Enrolment Number",
        enrolmentDate: "Enrolment Date",
      },
      genders: {
        female: "Female",
        male: "Male",
        other: "Other",
        na: "Prefer not to say",
      },
      appStatuses: {
        pending: "Pending",
        more_docs: "More docs asked",
        approved: "Approved",
        rejected: "Rejected",
      },
      practiceAreas: {
        Criminal: "Criminal",
        Civil: "Civil",
        Family: "Family",
        Property: "Property",
        "Corporate & Commercial": "Corporate & Commercial",
        Consumer: "Consumer",
        Tax: "Tax",
        "Labour & Service": "Labour & Service",
        Cyber: "Cyber",
        Constitutional: "Constitutional",
        Arbitration: "Arbitration",
        Other: "Other",
      },
      changeModal: {
        title: "Admin Change Request",
        subtitle: "Locked Bar Council fields update only after Admin reviews your request and supporting documents.",
        selectFields: "Select locked field(s) to update",
        currentPrefix: "Current:",
        newPlaceholder: (label) => `New ${label.toLowerCase()}`,
        reasonLabel: "Reason for change *",
        reasonPlaceholder: "Explain why these verified credentials need to be updated...",
        docsLabel: "Supporting documents *",
        docsHint: "(PDF, JPG, PNG · max 10 MB)",
        uploadDocs: "Upload supporting document(s)",
        removeDocAria: "Remove document",
        cancel: "Cancel",
        submit: "Submit change request",
        errDocType: "Supporting documents must be PDF, JPG, JPEG, or PNG.",
        errDocSize: "Each supporting document must be 10 MB or smaller.",
        errSelectField: "Select at least one locked field you want to change.",
        errEnterValue: (label) => `Enter the requested new value for ${label}.`,
        errInvalidEmail: "Enter a valid email address.",
        errInvalidMobile: "Enter a valid 10-digit mobile number.",
        errChangeOne: "Update at least one selected field to a different value.",
        errReason: "Provide a brief reason for the change request.",
        errUploadDoc: "Upload at least one valid supporting document (e.g. Gazette, Bar Council letter, Sanad).",
        errGeneric: "Could not submit change request. Please try again.",
      },
    },
  },

  /* =====================================================================
     HINDI (हिन्दी)
  ===================================================================== */
  hi: {
    brand: {
      panelTitle: "लॉयर पैनल",
      advocatePrefix: "अधिवक्ता",
      languageLabel: "भाषा",
      openNav: "नेविगेशन मेनू खोलें",
      closeNav: "नेविगेशन मेनू बंद करें",
    },
    nav: {
      dashboard: "डैशबोर्ड",
      search: "मामले खोजें",
      cases: "मेरे मामले",
      calendar: "केस कैलेंडर",
      news: "अदालती समाचार",
      profile: "प्रोफ़ाइल और सेटिंग्स",
    },
    dates: {
      today: "आज",
      tomorrow: "कल",
      yesterday: "बीता कल",
      inDays: (n) => `${n} दिन में`,
      daysAgo: (n) => `${n} दिन पहले`,
      anchorTodayLabel: "मंगल, 1 दिस 2026",
    },
    caseBadges: {
      api: "API तारीख़",
      apiVerified: "API सत्यापित",
      manual: "मैन्युअल – सत्यापन लंबित",
      mismatch: "तारीख़ में अंतर",
      syncFailed: "सिंक विफल",
      disposed: "निस्तारित / बंद",
      syncFailedReason: "पिछला रिफ्रेश विफल रहा — सहेजा गया डेटा अपरिवर्तित है",
      mismatchReason: "कोर्ट की तारीख़ आपकी डायरी तारीख़ से अलग है — एक चुनें",
    },
    dashboard: {
      greeting: (name) => `सुप्रभात, ${name}`,
      todaySummary: (todayLabel, count) => `${todayLabel} · आज ${count} सुनवाई`,
      checkingPortals: "पोर्टल जांचे जा रहे हैं…",
      checkUpdates: (count) => `कोर्ट अपडेट जांचें (${count})`,
      addCase: "+  नया मामला जोड़ें",
      bannerAttention: (count) =>
        `${count} मामलों में आपकी पुष्टि आवश्यक है — हल करने के लिए 'ध्यान आवश्यक' के अंतर्गत पंक्ति पर क्लिक करें।`,
      bannerAllSynced: (count) => `सभी ${count} सहेजे गए मामले eCourtsIndia से सिंक हैं।`,
      dismiss: "बंद करें",
      statSavedCases: "सहेजे गए मामले",
      statHearingsToday: "आज की सुनवाई",
      statNext7Days: "अगले 7 दिन",
      statNeedAttention: "ध्यान आवश्यक",
      todaysHearings: "आज की सुनवाई",
      noHearingsToday: "आज के लिए कोई सुनवाई सूचीबद्ध नहीं है।",
      needsAttention: "ध्यान आवश्यक",
      allDatesResolved: "सभी तारीख़ें और कोर्ट सिंक सुव्यवस्थित हैं।",
      upcoming: "आगामी सुनवाई",
      allCasesArrow: "सभी मामले →",
      courtNews: "अदालती समाचार",
      demoSample: "डेमो नमूना",
      allNewsArrow: "सभी समाचार →",
    },
    newsPopup: {
      courtNewsLabel: "अदालती समाचार",
      readStory: "पूरी खबर पढ़ें",
      next: (n) => `अगला (${n})`,
      dismissAria: "समाचार सूचना बंद करें",
    },
    search: {
      title: "मामले खोजें",
      subtitle: "अपने सहेजे गए मामले खोजें या पक्षकार के नाम अथवा केस नंबर से eCourtsIndia रिकॉर्ड देखें।",
      placeholder: "पक्षकार का नाम, केस नंबर (जैसे R/CR.MA/1234/2025) या अदालत से खोजें...",
      allCourts: "सभी गुजरात अदालतें",
      courtGujaratHc: "गुजरात उच्च न्यायालय",
      courtAhmedabad: "सिटी सिविल और ज़िला न्यायालय, अहमदाबाद",
      courtSurat: "ज़िला और सत्र न्यायालय, सूरत",
      courtVadodara: "ज़िला न्यायालय, वडोदरा",
      courtRajkot: "वाणिज्यिक और ज़िला न्यायालय, राजकोट",
      inSavedDiary: (count) => `आपकी सहेजी गई डायरी में (${count})`,
      noSavedMatch: "आपके फ़िल्टर से कोई सहेजा गया मामला मेल नहीं खाता।",
      ecourtsMatches: "eCourtsIndia निर्देशिका परिणाम",
      liveSyncReady: "लाइव सिंक तैयार",
      nextPrefix: "अगली तारीख़:",
      saved: "सहेजा गया",
      addToMyCases: "+ मेरे मामलों में जोड़ें",
    },
    myCases: {
      title: "मेरे मामले",
      subtitle: (count) => `गुजरात के न्यायालयों में ${count} सहेजे गए मामले ट्रैक किए जा रहे हैं।`,
      addCase: "+  नया मामला जोड़ें",
      tabAll: (count) => `सभी (${count})`,
      tabToday: (count) => `आज (${count})`,
      tabAttention: (count) => `ध्यान आवश्यक (${count})`,
      tabApi: "API सिंक",
      tabManual: "मैन्युअल",
    },
    calendar: {
      title: "केस कैलेंडर",
      subtitle: (count) => `आपके सक्रिय मामलों में ${count} निर्धारित सुनवाइयाँ`,
      today: "आज",
      addDate: "+ तारीख़ जोड़ें",
      legendVerified: "API सत्यापित",
      legendManual: "मैन्युअल प्रविष्टि",
      legendMismatch: "तारीख़ में अंतर",
      showAll: "सभी दिखाएँ",
      hearingSingular: "सुनवाई",
      hearingPlural: "सुनवाइयाँ",
      noHearingsForDate: "इस तारीख़ के लिए कोई सुनवाई निर्धारित नहीं है।",
      syncStatus: "सिंक स्थिति",
      lastRefresh: "अंतिम eCourts रिफ्रेश",
      lastRefreshValue: "आज, सुबह 9:42",
      datesCheckedMonth: "इस माह जाँची गई तारीख़ें",
      mismatchesReview: "समीक्षा के लिए अंतर",
      syncNote: "eCourtsIndia से तारीख़ें हर 6 घंटे में अपडेट होती हैं। कोर्ट रिकॉर्ड की पुष्टि होने तक मैन्युअल तारीख़ें एम्बर रंग में रहती हैं।",
      badgeVerified: "सत्यापित",
      badgeManual: "मैन्युअल",
      badgePending: "लंबित",
      badgeMismatch: "अंतर",
      listedAt: (time) => `${time} पर सूचीबद्ध`,
    },
    news: {
      title: "समाचार और अपडेट",
      liveBadge: "लाइव GNews भारत",
      subtitle: "GNews API द्वारा प्राप्त भारतीय समाचार सुर्खियाँ। किसी भी कार्ड पर क्लिक करने से मूल प्रकाशक नया टैब में खुलता है।",
      lastUpdated: "अंतिम अपडेट:",
      cached: "(कैश्ड)",
      searchPlaceholder: "लोड की गई सुर्खियाँ फ़िल्टर करें...",
      clearSearchAria: "फ़िल्टर साफ़ करें",
      retry: "पुनः प्रयास करें",
      missingKeyTitle: "GNews API कुंजी कॉन्फ़िगर नहीं है",
      loadErrorTitle: "लाइव समाचार लोड करने में असमर्थ",
      hideSamples: "नमूना परिपत्र छिपाएँ",
      viewSamplesDemo: "नमूना अदालती परिपत्र देखें (डेमो)",
      noArticlesTitle: "कोई लेख नहीं मिला",
      noMatchForQuery: (cat, q) => `"${cat}" में कोई सुर्खी "${q}" से मेल नहीं खाती।`,
      noArticlesInCat: (cat) => `GNews से "${cat}" के लिए कोई हालिया भारतीय सुर्खी नहीं मिली।`,
      clearSearch: "खोज साफ़ करें",
      switchAllNews: "सभी समाचार पर जाएँ",
      readArticle: "लेख पढ़ें",
      demoCircularsBadge: "डेमो नमूना परिपत्र",
      demoCircularsNote: "UI पूर्वावलोकन के लिए स्थिर अभ्यास परिपत्र (लाइव GNews लेखों से अलग)।",
      markAllRead: "सभी पठित चिह्नित करें",
      showSamples: (count) => `नमूने दिखाएँ (${count})`,
      liveAlertLabel: "ताज़ा समाचार अलर्ट",
      itemOfTotal: (idx, total) => `${idx} / ${total}`,
      nextBtn: (remaining) => `अगला (${remaining})`,
      genericFetchError: "अभी लाइव समाचार लोड नहीं हो सके। कृपया पुनः प्रयास करें।",
      genericNetworkError: "समाचार सेवा से जुड़ने में नेटवर्क त्रुटि। कृपया पुनः प्रयास करें।",
      categories: {
        all: { label: "सभी समाचार", description: "GNews से भारत की ताज़ा प्रमुख सुर्खियाँ" },
        judiciary: {
          label: "अदालत और न्यायपालिका",
          description: "भारतीय राष्ट्रीय सुर्खियों से कीवर्ड-फ़िल्टर (GNews में अलग न्यायपालिका श्रेणी नहीं है)",
        },
        government: { label: "सरकार और नीतियाँ", description: "भारतीय राष्ट्रीय सुर्खियों से कीवर्ड-फ़िल्टर" },
        legal: {
          label: "कानूनी अपडेट",
          description: "भारतीय राष्ट्रीय सुर्खियों से कीवर्ड-फ़िल्टर (GNews में अलग कानूनी श्रेणी नहीं है)",
        },
        business: { label: "व्यापार", description: "भारतीय व्यापार और वाणिज्यिक सुर्खियाँ" },
        technology: { label: "प्रौद्योगिकी", description: "भारतीय तकनीक और डिजिटल अपडेट" },
        india: { label: "भारत समाचार", description: "भारत भर की प्रमुख राष्ट्रीय सुर्खियाँ" },
      },
    },
    modals: {
      addCase: {
        title: "नया मामला जोड़ें",
        subtitle: "CNR / केस नंबर से मामला ट्रैक करें या मैन्युअल डायरी तारीख़ सहेजें।",
        validationError: "कृपया मामले का शीर्षक, केस नंबर, अदालत और सुनवाई की तारीख़ दर्ज करें।",
        caseTitleLabel: "मामले का शीर्षक",
        caseTitlePlaceholder: "जैसे वर्मा एंटरप्राइजेज बनाम भारतीय स्टेट बैंक",
        caseNumberLabel: "केस नंबर",
        caseNumberPlaceholder: "जैसे W.P.(C) 2241/2025",
        nextDateLabel: "अगली सुनवाई की तारीख़",
        courtLabel: "अदालत",
        courtPlaceholder: "गुजरात उच्च न्यायालय",
        courtroomLabel: "कोर्ट रूम / हॉल (वैकल्पिक)",
        courtroomPlaceholder: "जैसे कोर्ट नं. 14",
        dateSourceLabel: "तारीख़ का स्रोत",
        sourceApi: "eCourts API सिंक",
        sourceManual: "मैन्युअल डायरी प्रविष्टि",
        stageLabel: "चरण / उद्देश्य (वैकल्पिक)",
        stagePlaceholder: "जैसे बहस / साक्ष्य",
        defaultStage: "सुनवाई के लिए सूचीबद्ध",
        cancel: "रद्द करें",
        saveCase: "मामला सहेजें",
      },
      caseDetail: {
        closeAria: "मामले का विवरण बंद करें",
        mismatchDetected: "तारीख़ में अंतर पाया गया",
        mismatchBodyPrefix: "eCourts रिकॉर्ड ",
        mismatchBodyMiddle: " दिखाता है, जबकि आपकी डायरी में ",
        mismatchBodySuffix: " दर्ज है। रखने के लिए तारीख़ चुनें:",
        useCourtDate: (date) => `कोर्ट तारीख़ चुनें (${date})`,
        keepDiaryDate: (date) => `डायरी तारीख़ रखें (${date})`,
        externalCourtFacts: "अदालती तथ्य (बाहरी)",
        readOnlyApi: "केवल-पठनीय API",
        court: "अदालत",
        parties: "पक्षकार",
        externalStatus: "बाहरी स्थिति",
        apiNextDate: "API अगली तारीख़",
        lastSynced: "अंतिम सिंक",
        awaitingApi: "API की प्रतीक्षा",
        syncTimedOutToday: "आज सिंक समय समाप्त",
        disposedStatus: "निस्तारित / बंद",
        pendingPrefix: "लंबित",
        refreshing: "eCourtsIndia से रिफ्रेश हो रहा है…",
        refreshFromEcourts: "eCourtsIndia से रिफ्रेश करें",
        privateState: "अधिवक्ता की निजी स्थिति",
        strictlyPrivate: "पूर्णतः गोपनीय",
        activeNextDate: "सक्रिय अगली तारीख़",
        manualEntry: "मैन्युअल प्रविष्टि",
        dateStatus: "तारीख़ स्थिति",
        savedHearings: "सहेजी गई सुनवाइयाँ",
        recordSingular: "रिकॉर्ड",
        recordPlural: "रिकॉर्ड",
        reopenCase: "मामला पुनः खोलें",
        markDisposed: "मामला निस्तारित / बंद चिह्नित करें",
        hearingHistory: "कालानुक्रमिक सुनवाई इतिहास",
        hearingHistorySub: "क्रमिक बही — पिछली सुनवाइयों के रिकॉर्ड स्थायी रूप से सुरक्षित रहते हैं।",
        addHearingRecord: "सुनवाई रिकॉर्ड जोड़ें",
        newHearingEntry: "नई सुनवाई प्रविष्टि",
        errBothDates: "कृपया सुनवाई की तारीख़ और अगली तारीख़ दोनों चुनें।",
        errNextAfterHearing: "अगली तारीख़ सुनवाई की तारीख़ के बाद की होनी चाहिए।",
        errProceedingsOutcome: "कृपया कार्यवाही का सारांश और परिणाम दर्ज करें।",
        errPdfType: "कृपया PDF (.pdf) फ़ाइल अपलोड करें।",
        errPdfSize: "PDF फ़ाइल 10 MB या उससे कम होनी चाहिए।",
        errPdfRead: "चयनित PDF पढ़ा नहीं जा सका।",
        errPdfAttach: "PDF संलग्न नहीं किया जा सका।",
        hearingDate: "सुनवाई की तारीख़",
        nextDateSet: "निर्धारित अगली तारीख़",
        summaryProceedings: "सारांश / कार्यवाही",
        proceedingsPlaceholder: "सुनी गई बहस, दायर दस्तावेज़ या पीठ के निर्देश...",
        judgmentOutcome: "आदेश / परिणाम",
        outcomePlaceholder: "जैसे अंतिम निपटारे के लिए अगली तारीख़ पर स्थगित।",
        personalNotesOpt: "व्यक्तिगत नोट्स (वैकल्पिक)",
        personalNotes: "व्यक्तिगत नोट्स",
        notesPlaceholder: "अगली पेशी के लिए निजी रिमाइंडर...",
        orderPdfOpt: "आदेश / दस्तावेज़ PDF (वैकल्पिक)",
        orderPdf: "आदेश / दस्तावेज़ PDF",
        uploadPdf: "PDF अपलोड करें",
        removePdfAria: "PDF हटाएँ",
        cancel: "रद्द करें",
        saveRecord: "रिकॉर्ड सहेजें",
        nextDateSetPrefix: "अगली तारीख़:",
        edit: "संपादित करें",
        save: "सहेजें",
      },
      newsStory: {
        done: "पूर्ण",
      },
    },
    profile: {
      title: "प्रोफ़ाइल और सेटिंग्स",
      subtitle: "अपना अभ्यास प्रोफ़ाइल अपडेट करें या लॉक किए गए बार काउंसिल विवरण के लिए एडमिन बदलाव अनुरोध भेजें।",
      signOut: "साइन आउट",
      languageCardTitle: "पैनल की भाषा",
      languageCardDesc: "लॉयर पैनल इंटरफ़ेस के लिए अपनी पसंदीदा भाषा चुनें।",
      editableTitle: "संपादन योग्य अभ्यास प्रोफ़ाइल",
      editableSub: "यहाँ किए गए बदलाव तुरंत आपके अधिवक्ता प्रोफ़ाइल में सहेजे जाते हैं।",
      saveChanges: "बदलाव सहेजें",
      savedNotice: "प्रोफ़ाइल बदलाव सहेजे गए।",
      profilePhoto: "प्रोफ़ाइल फ़ोटो",
      photoHint: "JPG, JPEG या PNG · अधिकतम 10 MB",
      changePhoto: "फ़ोटो बदलें",
      uploadPhoto: "फ़ोटो अपलोड करें",
      remove: "हटाएँ",
      practiceStateLabel: "अभ्यास राज्य *",
      practiceDistrictLabel: "अभ्यास जिला / शहर *",
      primaryCourtLabel: "मुख्य अदालत *",
      experienceYearsLabel: "अनुभव (वर्ष) *",
      altMobileLabel: "वैकल्पिक मोबाइल नंबर",
      altMobilePlaceholder: "वैकल्पिक 10 अंकों का मोबाइल",
      officeAddressLabel: "कार्यालय / चैंबर का पता *",
      officeAddressPlaceholder: "चैंबर / कार्यालय नं., भवन, सड़क, पिन कोड",
      practiceAreasLabel: "अभ्यास के क्षेत्र *",
      atLeastOneReq: "(कम से कम 1 आवश्यक)",
      bioLabel: "परिचय / बायो",
      bioPlaceholder: "अपने कानूनी अभ्यास, प्रमुख मामलों और भाषाओं का संक्षिप्त विवरण...",
      errPhotoType: "प्रोफ़ाइल फ़ोटो JPG, JPEG या PNG छवि होनी चाहिए।",
      errPhotoSize: "प्रोफ़ाइल फ़ोटो 10 MB या उससे कम होनी चाहिए।",
      errPhotoRead: "छवि संसाधित नहीं हो सकी। कृपया दूसरी JPG या PNG फ़ाइल चुनें।",
      errState: "कृपया अपना अभ्यास राज्य चुनें।",
      errDistrict: "कृपया अपना अभ्यास जिला / शहर दर्ज करें।",
      errCourt: "कृपया अपनी मुख्य अदालत दर्ज करें।",
      errAreas: "कम से कम 1 अभ्यास क्षेत्र चुनें।",
      errExperience: "अनुभव के वर्ष 0 से 60 के बीच होने चाहिए।",
      errOfficeAddress: "कृपया अपना कार्यालय / चैंबर पता दर्ज करें।",
      errAltMobile: "वैकल्पिक मोबाइल नंबर एक मान्य 10 अंकों का भारतीय मोबाइल नंबर होना चाहिए।",
      lockedTitle: "लॉक किए गए बार काउंसिल विवरण",
      requestChange: "बदलाव का अनुरोध करें",
      lockedIntegrityNote:
        "बार काउंसिल सत्यापन की अखंडता बनाए रखने के लिए सत्यापन के बाद ये फ़ील्ड लॉक कर दिए जाते हैं। मान्य सहायक दस्तावेजों के साथ एडमिन बदलाव अनुरोध सबमिट करें — लॉक किए गए फ़ील्ड एडमिन समीक्षा और अनुमोदन के बाद ही अपडेट होते हैं।",
      changeSubmittedNotice:
        "एडमिन बदलाव अनुरोध सबमिट हो गया है। एडमिन पैनल में समीक्षा के बाद अपडेट यहाँ दिखेंगे।",
      verificationStatusLabel: "सत्यापन स्थिति",
      yourChangeRequests: (count) => `आपके बदलाव अनुरोध (${count})`,
      reqApproved: "स्वीकृत",
      reqRejected: "अस्वीकृत",
      reqPending: "समीक्षा लंबित",
      submittedPrefix: "सबमिट किया गया",
      docSingular: "दस्तावेज़",
      docPlural: "दस्तावेज़",
      adminNotePrefix: "एडमिन टिप्पणी:",
      regDocsTitle: "पंजीकरण के समय अपलोड किए गए दस्तावेज़",
      regDocsEmpty: "कोई पंजीकरण दस्तावेज़ संलग्न नहीं है।",
      viewDoc: "देखें",
      docKinds: {
        sanad: "सनद / नामांकन प्रमाणपत्र",
        barId: "बार काउंसिल ID कार्ड",
        cop: "प्रैक्टिस प्रमाणपत्र (COP)",
        other: "सहायक दस्तावेज़",
      },
      alertsTitle: "सुनवाई और अंतर अलर्ट",
      waReminders: "WhatsApp रिमाइंडर",
      waRemindersDesc: "अगले दिन की सुनवाई और तारीख़ में अंतर के लिए शाम 7:00 बजे सारांश।",
      smsAlerts: "SMS कोर्ट सिंक अलर्ट",
      smsAlertsDesc: "जब eCourts अगली तारीख़ अपडेट करे या सिंक विफल हो तो तुरंत SMS।",
      alertSaved: "अलर्ट प्राथमिकताएँ अपडेट की गईं।",
      lockedLabels: {
        fullName: "पूरा नाम",
        gender: "लिंग",
        email: "ईमेल पता",
        mobile: "मोबाइल नंबर",
        barCouncil: "बार काउंसिल",
        enrolmentNo: "नामांकन संख्या",
        enrolmentDate: "नामांकन तारीख़",
      },
      genders: {
        female: "महिला",
        male: "पुरुष",
        other: "अन्य",
        na: "बताना नहीं चाहते",
      },
      appStatuses: {
        pending: "लंबित",
        more_docs: "अधिक दस्तावेज़ मांगे गए",
        approved: "स्वीकृत",
        rejected: "अस्वीकृत",
      },
      practiceAreas: {
        Criminal: "आपराधिक",
        Civil: "दीवानी",
        Family: "पारिवारिक",
        Property: "संपत्ति",
        "Corporate & Commercial": "कॉर्पोरेट और वाणिज्यिक",
        Consumer: "उपभोक्ता",
        Tax: "कर (टैक्स)",
        "Labour & Service": "श्रम और सेवा",
        Cyber: "साइबर",
        Constitutional: "संवैधानिक",
        Arbitration: "मध्यस्थता",
        Other: "अन्य",
      },
      changeModal: {
        title: "एडमिन बदलाव अनुरोध",
        subtitle: "लॉक किए गए बार काउंसिल फ़ील्ड एडमिन द्वारा आपके अनुरोध और दस्तावेजों की समीक्षा के बाद ही अपडेट होते हैं।",
        selectFields: "अपडेट करने के लिए लॉक फ़ील्ड चुनें",
        currentPrefix: "वर्तमान:",
        newPlaceholder: (label) => `नया ${label}`,
        reasonLabel: "बदलाव का कारण *",
        reasonPlaceholder: "बताएँ कि इन सत्यापित विवरणों को अपडेट क्यों करना आवश्यक है...",
        docsLabel: "सहायक दस्तावेज़ *",
        docsHint: "(PDF, JPG, PNG · अधिकतम 10 MB)",
        uploadDocs: "सहायक दस्तावेज़ अपलोड करें",
        removeDocAria: "दस्तावेज़ हटाएँ",
        cancel: "रद्द करें",
        submit: "अनुरोध सबमिट करें",
        errDocType: "सहायक दस्तावेज़ PDF, JPG, JPEG या PNG होने चाहिए।",
        errDocSize: "प्रत्येक दस्तावेज़ 10 MB या उससे कम होना चाहिए।",
        errSelectField: "बदलने के लिए कम से कम एक लॉक फ़ील्ड चुनें।",
        errEnterValue: (label) => `${label} के लिए नया मान दर्ज करें।`,
        errInvalidEmail: "एक मान्य ईमेल पता दर्ज करें।",
        errInvalidMobile: "एक मान्य 10 अंकों का मोबाइल नंबर दर्ज करें।",
        errChangeOne: "कम से कम एक चयनित फ़ील्ड में नया मान दर्ज करें।",
        errReason: "बदलाव अनुरोध का संक्षिप्त कारण लिखें।",
        errUploadDoc: "कम से कम एक मान्य सहायक दस्तावेज़ अपलोड करें (जैसे राजपत्र, बार काउंसिल पत्र, सनद)।",
        errGeneric: "बदलाव अनुरोध सबमिट नहीं हो सका। कृपया पुनः प्रयास करें।",
      },
    },
  },

  /* =====================================================================
     GUJARATI (ગુજરાતી)
  ===================================================================== */
  gu: {
    brand: {
      panelTitle: "લોયર પૅનલ",
      advocatePrefix: "એડવોકેટ",
      languageLabel: "ભાષા",
      openNav: "નેવિગેશન મેનુ ખોલો",
      closeNav: "નેવિગેશન મેનુ બંધ કરો",
    },
    nav: {
      dashboard: "ડેશબોર્ડ",
      search: "કેસ શોધો",
      cases: "મારા કેસ",
      calendar: "કેસ કૅલેન્ડર",
      news: "કોર્ટ સમાચાર",
      profile: "પ્રોફાઇલ અને સેટિંગ્સ",
    },
    dates: {
      today: "આજે",
      tomorrow: "આવતીકાલે",
      yesterday: "ગઈકાલે",
      inDays: (n) => `${n} દિવસમાં`,
      daysAgo: (n) => `${n} દિવસ પહેલાં`,
      anchorTodayLabel: "મંગળ, 1 ડિસે 2026",
    },
    caseBadges: {
      api: "API તારીખ",
      apiVerified: "API ચકાસાયેલ",
      manual: "મેન્યુઅલ – ચકાસણી બાકી",
      mismatch: "તારીખમાં તફાવત",
      syncFailed: "સિંક નિષ્ફળ",
      disposed: "નિકાલ / બંધ",
      syncFailedReason: "છેલ્લું રિફ્રેશ નિષ્ફળ ગયું — સાચવેલ ડેટા યથાવત છે",
      mismatchReason: "કોર્ટની તારીખ તમારી ડાયરીની તારીખથી અલગ છે — એક પસંદ કરો",
    },
    dashboard: {
      greeting: (name) => `સુપ્રભાત, ${name}`,
      todaySummary: (todayLabel, count) => `${todayLabel} · આજે ${count} સુનાવણી`,
      checkingPortals: "પોર્ટલ તપાસાઈ રહ્યા છે…",
      checkUpdates: (count) => `કોર્ટ અપડેટ તપાસો (${count})`,
      addCase: "+  નવો કેસ ઉમેરો",
      bannerAttention: (count) =>
        `${count} કેસોમાં તમારી ખાતરી જરૂરી છે — ઉકેલવા માટે 'ધ્યાન જરૂરી' હેઠળની હરોળ પર ક્લિક કરો.`,
      bannerAllSynced: (count) => `બધા ${count} સાચવેલા કેસ eCourtsIndia સાથે સિંક છે.`,
      dismiss: "બંધ કરો",
      statSavedCases: "સાચવેલા કેસ",
      statHearingsToday: "આજની સુનાવણી",
      statNext7Days: "આગામી 7 દિવસ",
      statNeedAttention: "ધ્યાન જરૂરી",
      todaysHearings: "આજની સુનાવણી",
      noHearingsToday: "આજે કોઈ સુનાવણી સૂચિબદ્ધ નથી.",
      needsAttention: "ધ્યાન જરૂરી",
      allDatesResolved: "બધી તારીખો અને કોર્ટ સિંક ઉકેલાઈ ગયા છે.",
      upcoming: "આગામી સુનાવણી",
      allCasesArrow: "બધા કેસ →",
      courtNews: "કોર્ટ સમાચાર",
      demoSample: "ડેમો નમૂનો",
      allNewsArrow: "બધા સમાચાર →",
    },
    newsPopup: {
      courtNewsLabel: "કોર્ટ સમાચાર",
      readStory: "સમાચાર વાંચો",
      next: (n) => `આગળ (${n})`,
      dismissAria: "સમાચાર સૂચના બંધ કરો",
    },
    search: {
      title: "કેસ શોધો",
      subtitle: "તમારા સાચવેલા કેસ શોધો અથવા પક્ષકારના નામ કે કેસ નંબરથી eCourtsIndia રેકોર્ડ તપાસો.",
      placeholder: "પક્ષકારનું નામ, કેસ નંબર (જેમ કે R/CR.MA/1234/2025) અથવા કોર્ટ દ્વારા શોધો...",
      allCourts: "બધી ગુજરાત કોર્ટ",
      courtGujaratHc: "ગુજરાત હાઈકોર્ટ",
      courtAhmedabad: "સિટી સિવિલ અને ડિસ્ટ્રિક્ટ કોર્ટ, અમદાવાદ",
      courtSurat: "ડિસ્ટ્રિક્ટ અને સેશન્સ કોર્ટ, સુરત",
      courtVadodara: "ડિસ્ટ્રિક્ટ કોર્ટ, વડોદરા",
      courtRajkot: "કોમર્શિયલ અને ડિસ્ટ્રિક્ટ કોર્ટ, રાજકોટ",
      inSavedDiary: (count) => `તમારી સાચવેલી ડાયરીમાં (${count})`,
      noSavedMatch: "તમારા ફિલ્ટર સાથે કોઈ સાચવેલ કેસ મળ્યો નથી.",
      ecourtsMatches: "eCourtsIndia ડિરેક્ટરી પરિણામો",
      liveSyncReady: "લાઇવ સિંક તૈયાર",
      nextPrefix: "આગળ:",
      saved: "સાચવેલ",
      addToMyCases: "+ મારા કેસમાં ઉમેરો",
    },
    myCases: {
      title: "મારા કેસ",
      subtitle: (count) => `ગુજરાતની કોર્ટમાં ${count} સાચવેલા કેસ ટ્રેક થઈ રહ્યા છે.`,
      addCase: "+  નવો કેસ ઉમેરો",
      tabAll: (count) => `બધા (${count})`,
      tabToday: (count) => `આજે (${count})`,
      tabAttention: (count) => `ધ્યાન જરૂરી (${count})`,
      tabApi: "API સિંક",
      tabManual: "મેન્યુઅલ",
    },
    calendar: {
      title: "કેસ કૅલેન્ડર",
      subtitle: (count) => `તમારા સક્રિય કેસોમાં ${count} નિર્ધારિત સુનાવણીઓ`,
      today: "આજે",
      addDate: "+ તારીખ ઉમેરો",
      legendVerified: "API ચકાસાયેલ",
      legendManual: "મેન્યુઅલ એન્ટ્રી",
      legendMismatch: "તારીખમાં તફાવત",
      showAll: "બધા બતાવો",
      hearingSingular: "સુનાવણી",
      hearingPlural: "સુનાવણીઓ",
      noHearingsForDate: "આ તારીખ માટે કોઈ સુનાવણી નિર્ધારિત નથી.",
      syncStatus: "સિંક સ્થિતિ",
      lastRefresh: "છેલ્લું eCourts રિફ્રેશ",
      lastRefreshValue: "આજે, સવારે 9:42",
      datesCheckedMonth: "આ મહિને તપાસેલ તારીખો",
      mismatchesReview: "સમીક્ષા માટેના તફાવત",
      syncNote: "eCourtsIndia પરથી તારીખો દર 6 કલાકે અપડેટ થાય છે. કોર્ટ રેકોર્ડ પુષ્ટિ ન કરે ત્યાં સુધી મેન્યુઅલ તારીખો એમ્બર રંગમાં રહે છે.",
      badgeVerified: "ચકાસાયેલ",
      badgeManual: "મેન્યુઅલ",
      badgePending: "બાકી",
      badgeMismatch: "તફાવત",
      listedAt: (time) => `${time} વાગ્યે સૂચિબદ્ધ`,
    },
    news: {
      title: "સમાચાર અને અપડેટ્સ",
      liveBadge: "લાઇવ GNews ભારત",
      subtitle: "GNews API દ્વારા મેળવેલા ભારતીય સમાચાર. કોઈપણ કાર્ડ પર ક્લિક કરવાથી મૂળ પ્રકાશક નવા ટેબમાં ખૂલે છે.",
      lastUpdated: "છેલ્લું અપડેટ:",
      cached: "(કેશ્ડ)",
      searchPlaceholder: "લોડ થયેલા સમાચાર ફિલ્ટર કરો...",
      clearSearchAria: "ફિલ્ટર સાફ કરો",
      retry: "ફરી પ્રયાસ કરો",
      missingKeyTitle: "GNews API કી સેટ કરેલ નથી",
      loadErrorTitle: "લાઇવ સમાચાર લોડ કરવામાં અસમર્થ",
      hideSamples: "નમૂના પરિપત્રો છુપાવો",
      viewSamplesDemo: "નમૂના કોર્ટ પરિપત્રો જુઓ (ડેમો)",
      noArticlesTitle: "કોઈ લેખ મળ્યા નથી",
      noMatchForQuery: (cat, q) => `"${cat}" માં કોઈ સમાચાર "${q}" સાથે મેળ ખાતા નથી.`,
      noArticlesInCat: (cat) => `GNews તરફથી "${cat}" માટે કોઈ તાજેતરના ભારતીય સમાચાર મળ્યા નથી.`,
      clearSearch: "શોધ સાફ કરો",
      switchAllNews: "બધા સમાચાર પર જાઓ",
      readArticle: "લેખ વાંચો",
      demoCircularsBadge: "ડેમો નમૂના પરિપત્રો",
      demoCircularsNote: "UI પૂર્વાવલોકન માટે સ્થિર અભ્યાસ પરિપત્રો (લાઇવ GNews લેખોથી અલગ).",
      markAllRead: "બધા વાંચેલા માર્ક કરો",
      showSamples: (count) => `નમૂના બતાવો (${count})`,
      liveAlertLabel: "તાજા સમાચાર એલર્ટ",
      itemOfTotal: (idx, total) => `${idx} / ${total}`,
      nextBtn: (remaining) => `આગળ (${remaining})`,
      genericFetchError: "અત્યારે લાઇવ સમાચાર લોડ થઈ શક્યા નથી. કૃપા કરીને ફરી પ્રયાસ કરો.",
      genericNetworkError: "સમાચાર સેવા સાથે જોડાવામાં નેટવર્ક ભૂલ. કૃપા કરીને ફરી પ્રયાસ કરો.",
      categories: {
        all: { label: "બધા સમાચાર", description: "GNews પરથી ભારતના તાજા મુખ્ય સમાચાર" },
        judiciary: {
          label: "કોર્ટ અને ન્યાયતંત્ર",
          description: "ભારતીય રાષ્ટ્રીય સમાચારમાંથી કીવર્ડ-ફિલ્ટર કરેલ (GNews માં અલગ ન્યાયતંત્ર શ્રેણી નથી)",
        },
        government: { label: "સરકાર અને નીતિઓ", description: "ભારતીય રાષ્ટ્રીય સમાચારમાંથી કીવર્ડ-ફિલ્ટર કરેલ" },
        legal: {
          label: "કાનૂની અપડેટ્સ",
          description: "ભારતીય રાષ્ટ્રીય સમાચારમાંથી કીવર્ડ-ફિલ્ટર કરેલ (GNews માં અલગ કાનૂની શ્રેણી નથી)",
        },
        business: { label: "વ્યવસાય", description: "ભારતીય વ્યવસાય અને વ્યાપારિક સમાચાર" },
        technology: { label: "ટેકનોલોજી", description: "ભારતીય ટેકનોલોજી અને ડિજિટલ અપડેટ્સ" },
        india: { label: "ભારત સમાચાર", description: "સમગ્ર ભારતના મુખ્ય રાષ્ટ્રીય સમાચાર" },
      },
    },
    modals: {
      addCase: {
        title: "નવો કેસ ઉમેરો",
        subtitle: "CNR / કેસ નંબરથી કેસ ટ્રેક કરો અથવા મેન્યુઅલ ડાયરી તારીખ સાચવો.",
        validationError: "કૃપા કરીને કેસનું શીર્ષક, કેસ નંબર, કોર્ટ અને સુનાવણીની તારીખ દાખલ કરો.",
        caseTitleLabel: "કેસનું શીર્ષક",
        caseTitlePlaceholder: "દા.ત. વર્મા એન્ટરપ્રાઇઝિસ વિ. સ્ટેટ બેંક ઓફ ઈન્ડિયા",
        caseNumberLabel: "કેસ નંબર",
        caseNumberPlaceholder: "દા.ત. W.P.(C) 2241/2025",
        nextDateLabel: "આગામી સુનાવણીની તારીખ",
        courtLabel: "કોર્ટ",
        courtPlaceholder: "ગુજરાત હાઈકોર્ટ",
        courtroomLabel: "કોર્ટરૂમ / હોલ (વૈકલ્પિક)",
        courtroomPlaceholder: "દા.ત. કોર્ટ નં. 14",
        dateSourceLabel: "તારીખનો સ્ત્રોત",
        sourceApi: "eCourts API સિંક",
        sourceManual: "મેન્યુઅલ ડાયરી એન્ટ્રી",
        stageLabel: "તબક્કો / હેતુ (વૈકલ્પિક)",
        stagePlaceholder: "દા.ત. દલીલો / પુરાવા",
        defaultStage: "સુનાવણી માટે સૂચિબદ્ધ",
        cancel: "રદ કરો",
        saveCase: "કેસ સાચવો",
      },
      caseDetail: {
        closeAria: "કેસની વિગતો બંધ કરો",
        mismatchDetected: "તારીખમાં તફાવત જણાયો",
        mismatchBodyPrefix: "eCourts રેકોર્ડ ",
        mismatchBodyMiddle: " બતાવે છે, જ્યારે તમારી ડાયરીમાં ",
        mismatchBodySuffix: " છે. કઈ તારીખ રાખવી તે પસંદ કરો:",
        useCourtDate: (date) => `કોર્ટની તારીખ વાપરો (${date})`,
        keepDiaryDate: (date) => `ડાયરીની તારીખ રાખો (${date})`,
        externalCourtFacts: "કોર્ટની બાહ્ય વિગતો",
        readOnlyApi: "માત્ર-વાંચી શકાય તેવું API",
        court: "કોર્ટ",
        parties: "પક્ષકારો",
        externalStatus: "બાહ્ય સ્થિતિ",
        apiNextDate: "API આગામી તારીખ",
        lastSynced: "છેલ્લું સિંક",
        awaitingApi: "API ની રાહમાં",
        syncTimedOutToday: "આજે સિંક સમય સમાપ્ત",
        disposedStatus: "નિકાલ / બંધ",
        pendingPrefix: "બાકી",
        refreshing: "eCourtsIndia પરથી રિફ્રેશ થઈ રહ્યું છે…",
        refreshFromEcourts: "eCourtsIndia પરથી રિફ્રેશ કરો",
        privateState: "વકીલની ખાનગી સ્થિતિ",
        strictlyPrivate: "સંપૂર્ણપણે ખાનગી",
        activeNextDate: "સક્રિય આગામી તારીખ",
        manualEntry: "મેન્યુઅલ એન્ટ્રી",
        dateStatus: "તારીખ સ્થિતિ",
        savedHearings: "સાચવેલ સુનાવણીઓ",
        recordSingular: "રેકોર્ડ",
        recordPlural: "રેકોર્ડ્સ",
        reopenCase: "સક્રિય કેસ ફરી ખોલો",
        markDisposed: "કેસ નિકાલ / બંધ તરીકે માર્ક કરો",
        hearingHistory: "કાળક્રમ મુજબ સુનાવણી ઇતિહાસ",
        hearingHistorySub: "ક્રમિક ખાતાવહી — અગાઉની સુનાવણીના રેકોર્ડ કાયમ માટે સુરક્ષિત રહે છે.",
        addHearingRecord: "સુનાવણી રેકોર્ડ ઉમેરો",
        newHearingEntry: "નવી સુનાવણી એન્ટ્રી",
        errBothDates: "કૃપા કરીને સુનાવણીની તારીખ અને આગામી તારીખ બંને પસંદ કરો.",
        errNextAfterHearing: "આગામી તારીખ સુનાવણીની તારીખ પછીની હોવી જોઈએ.",
        errProceedingsOutcome: "કૃપા કરીને કાર્યવાહીનો સારાંશ અને પરિણામ દાખલ કરો.",
        errPdfType: "કૃપા કરીને PDF (.pdf) ફાઇલ અપલોડ કરો.",
        errPdfSize: "PDF ફાઇલ 10 MB અથવા તેનાથી નાની હોવી જોઈએ.",
        errPdfRead: "પસંદ કરેલ PDF વાંચી શકાયું નહીં.",
        errPdfAttach: "PDF જોડી શકાયું નહીં.",
        hearingDate: "સુનાવણીની તારીખ",
        nextDateSet: "નક્કી કરેલ આગામી તારીખ",
        summaryProceedings: "સારાંશ / કાર્યવાહી",
        proceedingsPlaceholder: "થયેલી દલીલો, રજૂ કરેલ દસ્તાવેજો અથવા બેંચની સૂચનાઓ...",
        judgmentOutcome: "હુકમ / પરિણામ",
        outcomePlaceholder: "દા.ત. અંતિમ નિકાલ માટે આગામી તારીખ સુધી મુલતવી.",
        personalNotesOpt: "ખાનગી નોંધો (વૈકલ્પિક)",
        personalNotes: "ખાનગી નોંધો",
        notesPlaceholder: "આગામી મુદત માટે ખાનગી નોંધ...",
        orderPdfOpt: "હુકમ / દસ્તાવેજ PDF (વૈકલ્પિક)",
        orderPdf: "હુકમ / દસ્તાવેજ PDF",
        uploadPdf: "PDF અપલોડ કરો",
        removePdfAria: "PDF દૂર કરો",
        cancel: "રદ કરો",
        saveRecord: "રેકોર્ડ સાચવો",
        nextDateSetPrefix: "આગામી તારીખ:",
        edit: "ફેરફાર કરો",
        save: "સાચવો",
      },
      newsStory: {
        done: "પૂર્ણ",
      },
    },
    profile: {
      title: "પ્રોફાઇલ અને સેટિંગ્સ",
      subtitle: "તમારી પ્રેક્ટિસ પ્રોફાઇલ અપડેટ કરો અથવા લોક કરેલ બાર કાઉન્સિલ વિગતો માટે એડમિન ફેરફાર વિનંતી સબમિટ કરો.",
      signOut: "સાઇન આઉટ",
      languageCardTitle: "પૅનલની ભાષા",
      languageCardDesc: "લોયર પૅનલ ઇન્ટરફેસ માટે તમારી પસંદગીની ભાષા પસંદ કરો.",
      editableTitle: "ફેરફાર કરી શકાય તેવી પ્રેક્ટિસ પ્રોફાઇલ",
      editableSub: "અહીં કરેલા ફેરફારો તરત જ તમારી વકીલ પ્રોફાઇલમાં સાચવવામાં આવે છે.",
      saveChanges: "ફેરફારો સાચવો",
      savedNotice: "પ્રોફાઇલ ફેરફારો સાચવવામાં આવ્યા.",
      profilePhoto: "પ્રોફાઇલ ફોટો",
      photoHint: "JPG, JPEG અથવા PNG · મહત્તમ 10 MB",
      changePhoto: "ફોટો બદલો",
      uploadPhoto: "ફોટો અપલોડ કરો",
      remove: "દૂર કરો",
      practiceStateLabel: "પ્રેક્ટિસ રાજ્ય *",
      practiceDistrictLabel: "પ્રેક્ટિસ જિલ્લો / શહેર *",
      primaryCourtLabel: "મુખ્ય કોર્ટ *",
      experienceYearsLabel: "અનુભવ (વર્ષ) *",
      altMobileLabel: "વૈકલ્પિક મોબાઇલ નંબર",
      altMobilePlaceholder: "વૈકલ્પિક 10 અંકનો મોબાઇલ",
      officeAddressLabel: "ઓફિસ / ચેમ્બરનું સરનામું *",
      officeAddressPlaceholder: "ચેમ્બર / ઓફિસ નં., મકાન, રસ્તો, પિન કોડ",
      practiceAreasLabel: "પ્રેક્ટિસના ક્ષેત્રો *",
      atLeastOneReq: "(ઓછામાં ઓછું 1 જરૂરી)",
      bioLabel: "પરિચય / બાયો",
      bioPlaceholder: "તમારી કાનૂની પ્રેક્ટિસ, મુખ્ય કેસો અને ભાષાઓનો ટૂંકો પરિચય...",
      errPhotoType: "પ્રોફાઇલ ફોટો JPG, JPEG અથવા PNG છબી હોવી જોઈએ.",
      errPhotoSize: "પ્રોફાઇલ ફોટો 10 MB અથવા તેનાથી નાનો હોવો જોઈએ.",
      errPhotoRead: "છબી પ્રોસેસ થઈ શકી નહીં. કૃપા કરીને બીજી JPG અથવા PNG ફાઇલ પસંદ કરો.",
      errState: "કૃપા કરીને તમારું પ્રેક્ટિસ રાજ્ય પસંદ કરો.",
      errDistrict: "કૃપા કરીને તમારો પ્રેક્ટિસ જિલ્લો / શહેર દાખલ કરો.",
      errCourt: "કૃપા કરીને તમારી મુખ્ય કોર્ટ દાખલ કરો.",
      errAreas: "ઓછામાં ઓછું 1 પ્રેક્ટિસ ક્ષેત્ર પસંદ કરો.",
      errExperience: "અનુભવના વર્ષ 0 થી 60 ની વચ્ચે હોવા જોઈએ.",
      errOfficeAddress: "કૃપા કરીને તમારું ઓફિસ / ચેમ્બર સરનામું દાખલ કરો.",
      errAltMobile: "વૈકલ્પિક મોબાઇલ નંબર માન્ય 10-અંકનો ભારતીય મોબાઇલ નંબર હોવો જોઈએ.",
      lockedTitle: "લોક કરેલ બાર કાઉન્સિલ વિગતો",
      requestChange: "ફેરફારની વિનંતી કરો",
      lockedIntegrityNote:
        "બાર કાઉન્સિલ ચકાસણીની વિશ્વસનીયતા જાળવવા માટે ચકાસણી પછી આ વિગતો લોક કરવામાં આવે છે. માન્ય સહાયક દસ્તાવેજો સાથે એડમિન ફેરફાર વિનંતી સબમિટ કરો — એડમિન સમીક્ષા અને મંજૂરી પછી જ લોક કરેલ વિગતો અપડેટ થાય છે.",
      changeSubmittedNotice:
        "એડમિન ફેરફાર વિનંતી સબમિટ થઈ ગઈ છે. એડમિન પૅનલમાં સમીક્ષા પછી અપડેટ્સ અહીં દેખાશે.",
      verificationStatusLabel: "ચકાસણી સ્થિતિ",
      yourChangeRequests: (count) => `તમારી ફેરફાર વિનંતીઓ (${count})`,
      reqApproved: "મંજૂર",
      reqRejected: "નામંજૂર",
      reqPending: "સમીક્ષા બાકી",
      submittedPrefix: "સબમિટ કર્યું",
      docSingular: "દસ્તાવેજ",
      docPlural: "દસ્તાવેજો",
      adminNotePrefix: "એડમિન નોંધ:",
      regDocsTitle: "રજીસ્ટ્રેશન સમયે અપલોડ કરેલા દસ્તાવેજો",
      regDocsEmpty: "કોઈ રજીસ્ટ્રેશન દસ્તાવેજ જોડેલ નથી.",
      viewDoc: "જુઓ",
      docKinds: {
        sanad: "સનદ / નોંધણી પ્રમાણપત્ર",
        barId: "બાર કાઉન્સિલ ID કાર્ડ",
        cop: "પ્રેક્ટિસ પ્રમાણપત્ર (COP)",
        other: "સહાયક દસ્તાવેજ",
      },
      alertsTitle: "સુનાવણી અને તફાવત એલર્ટ્સ",
      waReminders: "WhatsApp રિમાઇન્ડર",
      waRemindersDesc: "બીજા દિવસની સુનાવણી અને તાત્કાલિક તારીખ તફાવત માટે સાંજે 7:00 વાગ્યે સારાંશ.",
      smsAlerts: "SMS કોર્ટ સિંક એલર્ટ્સ",
      smsAlertsDesc: "જ્યારે eCourts આગામી તારીખ અપડેટ કરે અથવા સિંક નિષ્ફળ જાય ત્યારે તરત જ SMS.",
      alertSaved: "એલર્ટ પસંદગીઓ અપડેટ કરવામાં આવી.",
      lockedLabels: {
        fullName: "પૂરું નામ",
        gender: "લિંગ",
        email: "ઈમેલ સરનામું",
        mobile: "મોબાઇલ નંબર",
        barCouncil: "બાર કાઉન્સિલ",
        enrolmentNo: "નોંધણી નંબર",
        enrolmentDate: "નોંધણી તારીખ",
      },
      genders: {
        female: "સ્ત્રી",
        male: "પુરુષ",
        other: "અન્ય",
        na: "કહેવા માંગતા નથી",
      },
      appStatuses: {
        pending: "બાકી",
        more_docs: "વધુ દસ્તાવેજો માંગ્યા",
        approved: "મંજૂર",
        rejected: "નામંજૂર",
      },
      practiceAreas: {
        Criminal: "ફોજદારી",
        Civil: "દીવાની",
        Family: "કૌટુંબિક",
        Property: "મિલકત",
        "Corporate & Commercial": "કોર્પોરેટ અને વ્યાપારિક",
        Consumer: "ગ્રાહક",
        Tax: "કર (ટેક્સ)",
        "Labour & Service": "શ્રમ અને સેવા",
        Cyber: "સાયબર",
        Constitutional: "બંધારણીય",
        Arbitration: "મધ્યસ્થી",
        Other: "અન્ય",
      },
      changeModal: {
        title: "એડમિન ફેરફાર વિનંતી",
        subtitle: "એડમિન તમારી વિનંતી અને સહાયક દસ્તાવેજોની સમીક્ષા કરે પછી જ લોક કરેલ બાર કાઉન્સિલ વિગતો અપડેટ થાય છે.",
        selectFields: "અપડેટ કરવા માટે લોક કરેલ વિગત(ઓ) પસંદ કરો",
        currentPrefix: "વર્તમાન:",
        newPlaceholder: (label) => `નવું ${label}`,
        reasonLabel: "ફેરફારનું કારણ *",
        reasonPlaceholder: "આ ચકાસાયેલ વિગતો અપડેટ કરવાની જરૂર કેમ છે તે સમજાવો...",
        docsLabel: "સહાયક દસ્તાવેજો *",
        docsHint: "(PDF, JPG, PNG · મહત્તમ 10 MB)",
        uploadDocs: "સહાયક દસ્તાવેજ(ઓ) અપલોડ કરો",
        removeDocAria: "દસ્તાવેજ દૂર કરો",
        cancel: "રદ કરો",
        submit: "વિનંતી સબમિટ કરો",
        errDocType: "સહાયક દસ્તાવેજો PDF, JPG, JPEG અથવા PNG હોવા જોઈએ.",
        errDocSize: "દરેક સહાયક દસ્તાવેજ 10 MB અથવા તેનાથી નાનો હોવો જોઈએ.",
        errSelectField: "તમે બદલવા માંગતા હો તે ઓછામાં ઓછી એક લોક કરેલ વિગત પસંદ કરો.",
        errEnterValue: (label) => `${label} માટે નવું મૂલ્ય દાખલ કરો.`,
        errInvalidEmail: "માન્ય ઈમેલ સરનામું દાખલ કરો.",
        errInvalidMobile: "માન્ય 10-અંકનો મોબાઇલ નંબર દાખલ કરો.",
        errChangeOne: "ઓછામાં ઓછી એક પસંદ કરેલ વિગતમાં અલગ મૂલ્ય દાખલ કરો.",
        errReason: "ફેરફાર વિનંતીનું ટૂંકું કારણ લખો.",
        errUploadDoc: "ઓછામાં ઓછો એક માન્ય સહાયક દસ્તાવેજ અપલોડ કરો (જેમ કે ગેઝેટ, બાર કાઉન્સિલ પત્ર, સનદ).",
        errGeneric: "ફેરફાર વિનંતી સબમિટ થઈ શકી નહીં. કૃપા કરીને ફરી પ્રયાસ કરો.",
      },
    },
  },
};
