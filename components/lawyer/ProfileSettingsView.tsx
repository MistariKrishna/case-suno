"use client";

import React, { useEffect, useState } from "react";
import {
  Check,
  ExternalLink,
  FileText,
  Lock,
  ShieldCheck,
  Upload,
  UserRound,
  X,
} from "lucide-react";
import { useLanguage, type Language } from "../../context/LanguageContext";
import {
  LAWYER_I18N,
  formatLocalizedDisplayDate,
} from "../../lib/lawyerI18n";
import {
  BAR_COUNCILS,
  GUJARAT_DISTRICTS,
  INDIAN_STATES,
  PRACTICE_AREAS,
  createChangeRequest,
  dataUrlToBlobUrl,
  formatSize,
  formatWhen,
  openDocMeta,
  readDocAsDataUrl,
  updateLawyerAlerts,
  updateLawyerProfile,
  useChangeRequests,
  type DocMeta,
  type Gender,
  type LawyerApplication,
  type LockedFieldChangeItem,
  type LockedFieldKey,
} from "../../lib/lawyerStore";
import { ModalCloseButton, ModalShell } from "../ModalShell";
import { PillButton, StatusBadge } from "./DashboardPrimitives";

const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB

async function resizeProfilePhoto(file: File, size = 240): Promise<string> {
  const bmp = await createImageBitmap(file);
  const s = Math.min(bmp.width, bmp.height);
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");
  ctx.drawImage(
    bmp,
    (bmp.width - s) / 2,
    (bmp.height - s) / 2,
    s,
    s,
    0,
    0,
    size,
    size,
  );
  bmp.close?.();
  return canvas.toDataURL("image/jpeg", 0.85);
}

/* =====================================================================
   Admin Change Request Modal (for Locked Fields)
===================================================================== */
const LOCKED_FIELDS_ORDER: LockedFieldKey[] = [
  "fullName",
  "gender",
  "email",
  "mobile",
  "barCouncil",
  "enrolmentNo",
  "enrolmentDate",
];

function currentLockedValue(app: LawyerApplication, field: LockedFieldKey): string {
  switch (field) {
    case "fullName":
      return app.fullName;
    case "gender":
      return app.gender;
    case "email":
      return app.email;
    case "mobile":
      return app.mobile;
    case "barCouncil":
      return app.barCouncil;
    case "enrolmentNo":
      return app.enrolmentNo;
    case "enrolmentDate":
      return app.enrolmentDate;
  }
}

function formatLockedDisplay(field: LockedFieldKey, val: string, lang: Language): string {
  const p = LAWYER_I18N[lang].profile;
  if (field === "gender") return p.genders[val as Gender] ?? val;
  if (field === "mobile") return `+91 ${val}`;
  if (field === "enrolmentDate") return formatLocalizedDisplayDate(val, lang);
  return val;
}

const ChangeRequestModal: React.FC<{
  application: LawyerApplication;
  onClose: () => void;
  onSubmitted: () => void;
}> = ({ application, onClose, onSubmitted }) => {
  const { language } = useLanguage();
  const p = LAWYER_I18N[language].profile;
  const cm = p.changeModal;
  const [selectedFields, setSelectedFields] = useState<LockedFieldKey[]>(["fullName"]);
  const [values, setValues] = useState<Record<LockedFieldKey, string>>({
    fullName: application.fullName,
    gender: application.gender,
    email: application.email,
    mobile: application.mobile,
    barCouncil: application.barCouncil,
    enrolmentNo: application.enrolmentNo,
    enrolmentDate: application.enrolmentDate,
  });
  const [reason, setReason] = useState("");
  const [docs, setDocs] = useState<DocMeta[]>([]);
  const [error, setError] = useState("");

  const toggleField = (field: LockedFieldKey) => {
    setSelectedFields((prev) =>
      prev.includes(field) ? prev.filter((f) => f !== field) : [...prev, field],
    );
    setError("");
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (!files.length) return;

    for (const file of files) {
      const okType =
        file.type === "application/pdf" ||
        file.type === "image/jpeg" ||
        file.type === "image/png" ||
        /\.(pdf|jpe?g|png)$/i.test(file.name);
      if (!okType) {
        setError(cm.errDocType);
        return;
      }
      if (file.size > MAX_FILE_BYTES) {
        setError(cm.errDocSize);
        return;
      }
    }

    const nextDocs: DocMeta[] = await Promise.all(
      files.map(async (file) => {
        const dataUrl = await readDocAsDataUrl(file);
        return {
          kind: "other" as const,
          name: file.name,
          size: file.size,
          type: file.type || "application/pdf",
          uploadedAt: new Date().toISOString(),
          ...(dataUrl ? { dataUrl } : {}),
        };
      }),
    );
    setDocs((prev) => [...prev, ...nextDocs]);
    setError("");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedFields.length === 0) {
      setError(cm.errSelectField);
      return;
    }

    const changes: LockedFieldChangeItem[] = [];
    for (const field of selectedFields) {
      const curr = currentLockedValue(application, field);
      const req = (values[field] ?? "").trim();
      const fieldLabel = p.lockedLabels[field];
      if (!req) {
        setError(cm.errEnterValue(fieldLabel));
        return;
      }
      if (field === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(req)) {
        setError(cm.errInvalidEmail);
        return;
      }
      if (field === "mobile" && !/^[6-9]\d{9}$/.test(req.replace(/\D/g, "").slice(-10))) {
        setError(cm.errInvalidMobile);
        return;
      }
      if (req !== curr) {
        changes.push({
          field,
          label: fieldLabel,
          currentValue: curr,
          requestedValue: field === "mobile" ? req.replace(/\D/g, "").slice(-10) : req,
        });
      }
    }

    if (changes.length === 0) {
      setError(cm.errChangeOne);
      return;
    }
    if (reason.trim().length < 5) {
      setError(cm.errReason);
      return;
    }
    if (docs.length === 0) {
      setError(cm.errUploadDoc);
      return;
    }

    const created = createChangeRequest({
      lawyerId: application.id,
      changes,
      reason,
      documents: docs,
    });
    if (!created) {
      setError(cm.errGeneric);
      return;
    }
    onSubmitted();
    onClose();
  };

  return (
    <ModalShell
      onClose={onClose}
      maxWidthClass="max-w-xl"
      panelClassName="bg-[#FDFCFB] rounded-2xl"
      ariaLabel={cm.title}
    >
      <div className="flex items-start justify-between gap-4 border-b border-[#E8E4DB] px-6 py-4">
        <div>
          <h2 className="font-serif text-[26px] font-semibold leading-tight text-[#1E1D1A]">
            {cm.title}
          </h2>
          <p className="mt-1 text-[13px] text-[#6B655B]">
            {cm.subtitle}
          </p>
        </div>
        <ModalCloseButton onClick={onClose} />
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 overflow-y-auto px-6 py-5">
        {error && (
          <p role="alert" className="rounded-xl bg-[#F8E9E5] px-3.5 py-2.5 text-[13px] text-[#A33A2C]">
            {error}
          </p>
        )}

        <div>
          <p className="mb-2 text-[13px] font-medium text-[#1E1D1A]">
            {cm.selectFields}
          </p>
          <div className="flex flex-wrap gap-2">
            {LOCKED_FIELDS_ORDER.map((field) => {
              const active = selectedFields.includes(field);
              return (
                <button
                  key={field}
                  type="button"
                  onClick={() => toggleField(field)}
                  aria-pressed={active}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12.5px] font-medium transition-colors cursor-pointer ${
                    active
                      ? "border-[#1F5C50] bg-[#E6EFEC] text-[#1F5C50]"
                      : "border-[#E8E4DB] bg-white text-[#6B655B] hover:border-[#BFB6A6]"
                  }`}
                >
                  {active && <Check className="size-3" strokeWidth={3} />}
                  {p.lockedLabels[field]}
                </button>
              );
            })}
          </div>
        </div>

        {selectedFields.map((field) => (
          <div key={field} className="rounded-xl border border-[#E8E4DB] bg-[#FAF9F6] p-3.5 space-y-2">
            <div className="flex items-center justify-between gap-2 text-[12.5px]">
              <span className="font-semibold text-[#1E1D1A]">{p.lockedLabels[field]}</span>
              <span className="text-[#6B655B]">
                {cm.currentPrefix} {formatLockedDisplay(field, currentLockedValue(application, field), language)}
              </span>
            </div>

            {field === "gender" ? (
              <select
                value={values.gender}
                onChange={(e) => setValues((prev) => ({ ...prev, gender: e.target.value }))}
                className="w-full rounded-lg border border-[#E8E4DB] bg-white px-3 py-2 text-[13.5px] text-[#1E1D1A] outline-none focus:border-[#1F5C50]"
              >
                {(Object.keys(p.genders) as Gender[]).map((g) => (
                  <option key={g} value={g}>
                    {p.genders[g]}
                  </option>
                ))}
              </select>
            ) : field === "barCouncil" ? (
              <select
                value={values.barCouncil}
                onChange={(e) => setValues((prev) => ({ ...prev, barCouncil: e.target.value }))}
                className="w-full rounded-lg border border-[#E8E4DB] bg-white px-3 py-2 text-[13.5px] text-[#1E1D1A] outline-none focus:border-[#1F5C50]"
              >
                {BAR_COUNCILS.map((bc) => (
                  <option key={bc} value={bc}>
                    {bc}
                  </option>
                ))}
              </select>
            ) : (
              <input
                type={
                  field === "enrolmentDate"
                    ? "date"
                    : field === "email"
                      ? "email"
                      : field === "mobile"
                        ? "tel"
                        : "text"
                }
                value={values[field]}
                onChange={(e) => setValues((prev) => ({ ...prev, [field]: e.target.value }))}
                placeholder={cm.newPlaceholder(p.lockedLabels[field])}
                className="w-full rounded-lg border border-[#E8E4DB] bg-white px-3 py-2 text-[13.5px] text-[#1E1D1A] outline-none focus:border-[#1F5C50]"
              />
            )}
          </div>
        ))}

        <div>
          <label className="mb-1.5 block text-[13px] font-medium text-[#1E1D1A]">
            {cm.reasonLabel}
          </label>
          <textarea
            rows={2}
            value={reason}
            onChange={(e) => {
              setReason(e.target.value);
              setError("");
            }}
            placeholder={cm.reasonPlaceholder}
            className="w-full rounded-xl border border-[#E8E4DB] bg-white px-3.5 py-2.5 text-[13.5px] text-[#1E1D1A] outline-none focus:border-[#1F5C50]"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-[13px] font-medium text-[#1E1D1A]">
            {cm.docsLabel} <span className="font-normal text-[#8C8479]">{cm.docsHint}</span>
          </label>
          <label className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-[#CFC8BA] bg-white px-4 py-3 text-[13px] font-medium text-[#1E1D1A] transition-colors hover:border-[#1F5C50] hover:bg-[#FAF9F6] cursor-pointer">
            <Upload className="size-4 text-[#1F5C50]" />
            {cm.uploadDocs}
            <input
              type="file"
              multiple
              accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
              onChange={handleFileChange}
              className="sr-only"
            />
          </label>
          {docs.length > 0 && (
            <ul className="mt-2 space-y-1.5">
              {docs.map((d, i) => (
                <li
                  key={`${d.name}-${i}`}
                  className="flex items-center justify-between gap-2 rounded-lg border border-[#E8E4DB] bg-[#FAF9F6] px-3 py-1.5 text-[12.5px]"
                >
                  <span className="inline-flex min-w-0 items-center gap-1.5">
                    <FileText className="size-3.5 shrink-0 text-[#1F5C50]" />
                    <span className="truncate font-medium text-[#1E1D1A]">{d.name}</span>
                    <span className="shrink-0 text-[#8C8479]">· {formatSize(d.size)}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setDocs((prev) => prev.filter((_, idx) => idx !== i))}
                    aria-label={cm.removeDocAria}
                    className="text-[#6B655B] hover:text-[#A33A2C] cursor-pointer"
                  >
                    <X className="size-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="flex justify-end gap-2 border-t border-[#E8E4DB] pt-4">
          <PillButton label={cm.cancel} variant="Secondary" onClick={onClose} />
          <PillButton label={cm.submit} type="submit" variant="Primary" />
        </div>
      </form>
    </ModalShell>
  );
};

/* =====================================================================
   Profile & Settings View
===================================================================== */
export const ProfileSettingsView: React.FC<{
  lawyerName: string;
  enrolmentNo: string;
  application: LawyerApplication | null;
  onApplicationUpdated: (updated: LawyerApplication) => void;
  onSignOut: () => void;
}> = ({ lawyerName, enrolmentNo, application, onApplicationUpdated, onSignOut }) => {
  const { language } = useLanguage();
  const copy = LAWYER_I18N[language];
  const p = copy.profile;
  const { requests } = useChangeRequests(application?.id);

  // Editable form state
  const [practiceState, setPracticeState] = useState(
    application?.practiceState ?? application?.barCouncil ?? "Gujarat",
  );
  const [practiceDistrict, setPracticeDistrict] = useState(application?.city ?? "Ahmedabad");
  const [primaryCourt, setPrimaryCourt] = useState(
    application?.primaryCourt ?? "High Court of Gujarat",
  );
  const [practiceAreas, setPracticeAreas] = useState<string[]>(
    application?.practiceAreas ?? ["Civil", "Labour & Service"],
  );
  const [experienceYears, setExperienceYears] = useState(
    String(application?.experienceYears ?? 12),
  );
  const [officeAddress, setOfficeAddress] = useState(
    application?.officeAddress ?? "Chamber 14, High Court of Gujarat Complex, Sola, Ahmedabad",
  );
  const [alternateMobile, setAlternateMobile] = useState(
    application?.alternateMobile ?? "",
  );
  const [bio, setBio] = useState(application?.bio ?? "");
  const [profilePhoto, setProfilePhoto] = useState<string | undefined>(
    application?.photo,
  );

  const [formError, setFormError] = useState("");
  const [formSaved, setFormSaved] = useState(false);
  const [photoError, setPhotoError] = useState("");
  const [showChangeModal, setShowChangeModal] = useState(false);
  const [changeNotice, setChangeNotice] = useState(false);
  const [previewDoc, setPreviewDoc] = useState<DocMeta | null>(null);
  const [previewBlobUrl, setPreviewBlobUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!previewDoc?.dataUrl) {
      setPreviewBlobUrl(null);
      return;
    }
    const url = dataUrlToBlobUrl(previewDoc.dataUrl);
    setPreviewBlobUrl(url);
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [previewDoc]);

  const [waAlerts, setWaAlerts] = useState(application?.consents.whatsapp ?? true);
  const [smsAlerts, setSmsAlerts] = useState(application?.smsAlerts ?? true);
  const [alertSavedNotice, setAlertSavedNotice] = useState(false);

  // Sync form state when underlying application changes (e.g. admin approves a change request)
  useEffect(() => {
    if (!application) return;
    setPracticeState(application.practiceState ?? application.barCouncil);
    setPracticeDistrict(application.city);
    setPrimaryCourt(application.primaryCourt);
    setPracticeAreas(application.practiceAreas);
    setExperienceYears(String(application.experienceYears));
    setOfficeAddress(application.officeAddress);
    setAlternateMobile(application.alternateMobile ?? "");
    setBio(application.bio ?? "");
    setProfilePhoto(application.photo);
    setWaAlerts(application.consents.whatsapp);
    setSmsAlerts(application.smsAlerts ?? true);
  }, [application]);

  const toggleArea = (area: string) => {
    setFormSaved(false);
    setFormError("");
    setPracticeAreas((prev) =>
      prev.includes(area) ? prev.filter((a) => a !== area) : [...prev, area],
    );
  };

  const handlePhotoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setPhotoError("");

    const validType =
      file.type === "image/jpeg" ||
      file.type === "image/png" ||
      /\.(jpe?g|png)$/i.test(file.name);
    if (!validType) {
      setPhotoError(p.errPhotoType);
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setPhotoError(p.errPhotoSize);
      return;
    }
    try {
      const dataUrl = await resizeProfilePhoto(file, 240);
      setProfilePhoto(dataUrl);
      setFormSaved(false);
    } catch {
      setPhotoError(p.errPhotoRead);
    }
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setFormSaved(false);
    setFormError("");

    if (!practiceState.trim()) {
      setFormError(p.errState);
      return;
    }
    if (practiceDistrict.trim().length < 2) {
      setFormError(p.errDistrict);
      return;
    }
    if (primaryCourt.trim().length < 3) {
      setFormError(p.errCourt);
      return;
    }
    if (practiceAreas.length === 0) {
      setFormError(p.errAreas);
      return;
    }
    const yrs = Number(experienceYears);
    if (experienceYears.trim() === "" || !Number.isFinite(yrs) || yrs < 0 || yrs > 60) {
      setFormError(p.errExperience);
      return;
    }
    if (officeAddress.trim().length < 5) {
      setFormError(p.errOfficeAddress);
      return;
    }
    const altDigits = alternateMobile.replace(/\D/g, "");
    if (alternateMobile.trim() && !/^[6-9]\d{9}$/.test(altDigits.slice(-10))) {
      setFormError(p.errAltMobile);
      return;
    }

    if (!application) return;
    const updated = updateLawyerProfile(application.id, {
      practiceState,
      city: practiceDistrict,
      primaryCourt,
      practiceAreas,
      experienceYears: yrs,
      officeAddress,
      alternateMobile: alternateMobile.trim() ? altDigits.slice(-10) : undefined,
      bio,
      photo: profilePhoto,
    });
    if (updated) {
      onApplicationUpdated(updated);
      setFormSaved(true);
    }
  };

  const lockedItems: { label: string; value: React.ReactNode }[] = [
    { label: p.lockedLabels.fullName, value: `${copy.brand.advocatePrefix} ${application?.fullName ?? lawyerName}` },
    { label: p.lockedLabels.gender, value: application ? p.genders[application.gender] : p.genders.female },
    { label: p.lockedLabels.email, value: application?.email ?? "meera.joshi@example.in" },
    { label: p.lockedLabels.mobile, value: application ? `+91 ${application.mobile}` : "+91 9810000001" },
    { label: p.lockedLabels.barCouncil, value: application?.barCouncil ?? "Gujarat" },
    { label: p.lockedLabels.enrolmentNo, value: application?.enrolmentNo ?? enrolmentNo },
    {
      label: p.lockedLabels.enrolmentDate,
      value: application?.enrolmentDate
        ? formatLocalizedDisplayDate(application.enrolmentDate, language)
        : formatLocalizedDisplayDate("2014-08-12", language),
    },
    {
      label: p.verificationStatusLabel,
      value: (
        <StatusBadge
          label={application ? p.appStatuses[application.status] : p.appStatuses.approved}
          tone="green"
        />
      ),
    },
  ];

  const inputClass =
    "w-full rounded-xl border border-[#E8E4DB] bg-[#FAF9F6] px-3.5 py-2.5 text-[14px] text-[#1E1D1A] outline-none transition-colors focus:border-[#1F5C50] focus:bg-white";

  return (
    <div className="flex flex-col gap-3.5 sm:gap-[16px]">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-3 sm:gap-4 pb-[4px] sm:pb-[8px]">
        <div>
          <h1 className="font-serif text-[28px] sm:text-[36px] lg:text-[44px] font-semibold leading-[1.08] tracking-[-0.44px] text-[#1E1D1A]">
            {p.title}
          </h1>
          <p className="mt-1 sm:mt-[6px] text-[13.5px] sm:text-[15px] leading-[1.45] text-[#6B655B]">
            {p.subtitle}
          </p>
        </div>
        <PillButton label={p.signOut} variant="Secondary" onClick={onSignOut} />
      </div>

      {/* Editable Practice Profile */}
      <form
        onSubmit={handleSaveProfile}
        className="rounded-[14px] sm:rounded-[16px] border border-[#E8E4DB] bg-[#FDFCFB] p-4 sm:p-[20px] space-y-4 sm:space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F0ECE4] pb-4">
          <div>
            <h2 className="font-sans text-[16px] font-semibold text-[#1E1D1A]">
              {p.editableTitle}
            </h2>
            <p className="text-[13px] text-[#6B655B]">
              {p.editableSub}
            </p>
          </div>
          <PillButton label={p.saveChanges} type="submit" variant="Primary" size="Small" />
        </div>

        {formError && (
          <p role="alert" className="rounded-xl bg-[#F8E9E5] px-4 py-2.5 text-[13px] text-[#A33A2C]">
            {formError}
          </p>
        )}
        {formSaved && (
          <p role="status" className="rounded-xl bg-[#E6EFEC] px-4 py-2.5 text-[13px] font-medium text-[#1F5C50]">
            {p.savedNotice}
          </p>
        )}

        {/* Profile Photo */}
        <div className="flex flex-wrap items-center gap-4 rounded-xl border border-[#E8E4DB] bg-[#FAF9F6] p-4">
          {profilePhoto ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={profilePhoto}
              alt={`${copy.brand.advocatePrefix} ${lawyerName}`}
              className="size-16 shrink-0 rounded-full border border-[#E8E4DB] object-cover"
            />
          ) : (
            <div className="flex size-16 shrink-0 items-center justify-center rounded-full border border-[#E8E4DB] bg-[#E6EFEC] text-[#1F5C50]">
              <UserRound className="size-7" />
            </div>
          )}
          <div className="min-w-0 flex-1">
            <p className="text-[13.5px] font-semibold text-[#1E1D1A]">{p.profilePhoto}</p>
            <p className="text-[12.5px] text-[#6B655B]">{p.photoHint}</p>
            {photoError && <p className="mt-1 text-[12px] text-[#A33A2C]">{photoError}</p>}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex items-center gap-1.5 rounded-full border border-[#E8E4DB] bg-white px-3.5 py-1.5 text-[12.5px] font-medium text-[#1E1D1A] transition-colors hover:bg-[#F5F2EB] cursor-pointer">
              <Upload className="size-3.5" />
              {profilePhoto ? p.changePhoto : p.uploadPhoto}
              <input
                type="file"
                accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                onChange={handlePhotoSelect}
                className="sr-only"
              />
            </label>
            {profilePhoto && (
              <button
                type="button"
                onClick={() => {
                  setProfilePhoto(undefined);
                  setFormSaved(false);
                }}
                className="rounded-full px-3 py-1.5 text-[12.5px] font-medium text-[#6B655B] hover:text-[#A33A2C] cursor-pointer"
              >
                {p.remove}
              </button>
            )}
          </div>
        </div>

        {/* Editable fields grid */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label htmlFor="prof-state" className="mb-1.5 block text-[13px] font-medium text-[#1E1D1A]">
              {p.practiceStateLabel}
            </label>
            <select
              id="prof-state"
              value={practiceState}
              onChange={(e) => {
                setPracticeState(e.target.value);
                setFormSaved(false);
              }}
              className={inputClass}
            >
              {INDIAN_STATES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="prof-district" className="mb-1.5 block text-[13px] font-medium text-[#1E1D1A]">
              {p.practiceDistrictLabel}
            </label>
            <input
              id="prof-district"
              type="text"
              list="prof-gujarat-districts"
              required
              value={practiceDistrict}
              onChange={(e) => {
                setPracticeDistrict(e.target.value);
                setFormSaved(false);
              }}
              className={inputClass}
            />
            <datalist id="prof-gujarat-districts">
              {GUJARAT_DISTRICTS.map((d) => (
                <option key={d} value={d} />
              ))}
            </datalist>
          </div>

          <div>
            <label htmlFor="prof-court" className="mb-1.5 block text-[13px] font-medium text-[#1E1D1A]">
              {p.primaryCourtLabel}
            </label>
            <input
              id="prof-court"
              type="text"
              required
              value={primaryCourt}
              onChange={(e) => {
                setPrimaryCourt(e.target.value);
                setFormSaved(false);
              }}
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="prof-exp" className="mb-1.5 block text-[13px] font-medium text-[#1E1D1A]">
              {p.experienceYearsLabel}
            </label>
            <input
              id="prof-exp"
              type="number"
              min={0}
              max={60}
              required
              value={experienceYears}
              onChange={(e) => {
                setExperienceYears(e.target.value);
                setFormSaved(false);
              }}
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="prof-alt-mobile" className="mb-1.5 block text-[13px] font-medium text-[#1E1D1A]">
              {p.altMobileLabel}
            </label>
            <input
              id="prof-alt-mobile"
              type="tel"
              value={alternateMobile}
              onChange={(e) => {
                setAlternateMobile(e.target.value);
                setFormSaved(false);
              }}
              placeholder={p.altMobilePlaceholder}
              className={inputClass}
            />
          </div>

          <div className="sm:col-span-2 lg:col-span-3">
            <label htmlFor="prof-office" className="mb-1.5 block text-[13px] font-medium text-[#1E1D1A]">
              {p.officeAddressLabel}
            </label>
            <textarea
              id="prof-office"
              rows={2}
              required
              value={officeAddress}
              onChange={(e) => {
                setOfficeAddress(e.target.value);
                setFormSaved(false);
              }}
              placeholder={p.officeAddressPlaceholder}
              className={inputClass}
            />
          </div>

          <div className="sm:col-span-2 lg:col-span-3">
            <p className="mb-2 text-[13px] font-medium text-[#1E1D1A]">
              {p.practiceAreasLabel}{" "}
              <span className="font-normal text-[#8C8479]">{p.atLeastOneReq}</span>
            </p>
            <div className="flex flex-wrap gap-2">
              {PRACTICE_AREAS.map((area) => {
                const active = practiceAreas.includes(area);
                return (
                  <button
                    key={area}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleArea(area)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[12.5px] font-medium transition-colors cursor-pointer ${
                      active
                        ? "border-[#1F5C50] bg-[#E6EFEC] text-[#1F5C50]"
                        : "border-[#E8E4DB] bg-[#FAF9F6] text-[#6B655B] hover:border-[#BFB6A6]"
                    }`}
                  >
                    {active && <Check className="size-3" strokeWidth={3} />}
                    {p.practiceAreas[area] ?? area}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="sm:col-span-2 lg:col-span-3">
            <label htmlFor="prof-bio" className="mb-1.5 block text-[13px] font-medium text-[#1E1D1A]">
              {p.bioLabel}
            </label>
            <textarea
              id="prof-bio"
              rows={3}
              value={bio}
              onChange={(e) => {
                setBio(e.target.value);
                setFormSaved(false);
              }}
              placeholder={p.bioPlaceholder}
              className={inputClass}
            />
          </div>
        </div>
      </form>

      {/* Locked Credentials & Admin Change Requests */}
      <div className="grid grid-cols-1 gap-[16px] lg:grid-cols-2">
        <section className="rounded-[16px] border border-[#E8E4DB] bg-[#FDFCFB] p-[20px] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Lock className="size-4 text-[#6B655B]" />
              <h2 className="font-sans text-[16px] font-semibold text-[#1E1D1A]">
                {p.lockedTitle}
              </h2>
            </div>
            {application && (
              <PillButton
                label={p.requestChange}
                size="Small"
                variant="Secondary"
                onClick={() => {
                  setChangeNotice(false);
                  setShowChangeModal(true);
                }}
              />
            )}
          </div>

          <div className="flex items-start gap-2.5 rounded-xl border border-[#D5E4DE] bg-[#E6EFEC]/60 p-3 text-[12.5px] leading-relaxed text-[#1F5C50]">
            <ShieldCheck className="mt-0.5 size-4 shrink-0" />
            <span>{p.lockedIntegrityNote}</span>
          </div>

          {changeNotice && (
            <p role="status" className="rounded-xl bg-[#E6EFEC] px-3.5 py-2.5 text-[12.5px] font-medium text-[#1F5C50]">
              {p.changeSubmittedNotice}
            </p>
          )}

          <dl className="grid grid-cols-1 gap-3 text-[13.5px] sm:grid-cols-2">
            {lockedItems.map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-[#EFECE4] bg-[#FAF9F6] px-3.5 py-2.5"
              >
                <dt className="flex items-center gap-1.5 text-[11.5px] text-[#8C8479]">
                  <Lock className="size-3" />
                  {item.label}
                </dt>
                <dd className="mt-0.5 font-medium text-[#1E1D1A] [overflow-wrap:anywhere]">
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>

          {/* Uploaded Registration Documents */}
          <div className="border-t border-[#E8E4DB] pt-3 space-y-2.5">
            <p className="text-[13px] font-semibold text-[#1E1D1A]">
              {p.regDocsTitle} ({application?.documents.length ?? 0})
            </p>
            {!application || application.documents.length === 0 ? (
              <p className="text-[12.5px] text-[#8C8479]">{p.regDocsEmpty}</p>
            ) : (
              <ul className="space-y-2">
                {application.documents.map((doc, idx) => (
                  <li
                    key={`${doc.kind}-${doc.name}-${idx}`}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#EFECE4] bg-[#FAF9F6] px-3.5 py-2.5 text-[12.5px]"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#E6EFEC] text-[#1F5C50]">
                        <FileText className="size-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-[#1E1D1A]">
                          {p.docKinds[doc.kind] ?? doc.kind}
                        </p>
                        <p className="truncate text-[11.5px] text-[#6B655B]">
                          {doc.name} · {formatSize(doc.size)} · {formatWhen(doc.uploadedAt)}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setPreviewDoc(doc)}
                      className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#E8E4DB] bg-white px-3 py-1 text-[12px] font-medium text-[#1E1D1A] transition-colors hover:border-[#1F5C50] hover:text-[#1F5C50] cursor-pointer"
                    >
                      {p.viewDoc}
                      <ExternalLink className="size-3" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Submitted Change Requests */}
          {requests.length > 0 && (
            <div className="border-t border-[#E8E4DB] pt-3 space-y-2.5">
              <p className="text-[13px] font-semibold text-[#1E1D1A]">
                {p.yourChangeRequests(requests.length)}
              </p>
              <div className="space-y-2">
                {requests.map((r) => (
                  <div
                    key={r.id}
                    className="rounded-xl border border-[#E8E4DB] bg-[#FAF9F6] p-3 text-[12.5px]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[#1E1D1A]">
                        {r.changes.map((c) => p.lockedLabels[c.field] ?? c.label).join(", ")}
                      </span>
                      <StatusBadge
                        label={
                          r.status === "approved"
                            ? p.reqApproved
                            : r.status === "rejected"
                              ? p.reqRejected
                              : p.reqPending
                        }
                        tone={
                          r.status === "approved"
                            ? "green"
                            : r.status === "rejected"
                              ? "red"
                              : "amber"
                        }
                      />
                    </div>
                    <p className="mt-1 text-[#6B655B]">
                      {p.submittedPrefix} {formatWhen(r.submittedAt)} · {r.documents.length}{" "}
                      {r.documents.length === 1 ? p.docSingular : p.docPlural}
                    </p>
                    {r.adminRemarks && (
                      <p className="mt-1 text-[#1E1D1A]">
                        {p.adminNotePrefix} “{r.adminRemarks}”
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Hearing & Mismatch Alerts */}
        <section className="h-fit rounded-[16px] border border-[#E8E4DB] bg-[#FDFCFB] p-[20px] space-y-4">
          <h2 className="font-sans text-[16px] font-semibold text-[#1E1D1A]">
            {p.alertsTitle}
          </h2>
          <label className="flex items-start justify-between gap-4 rounded-xl border border-[#E8E4DB] bg-[#FAF9F6] p-3.5 cursor-pointer">
            <div>
              <p className="text-[14px] font-semibold text-[#1E1D1A]">{p.waReminders}</p>
              <p className="text-[13px] text-[#6B655B]">{p.waRemindersDesc}</p>
            </div>
            <input
              type="checkbox"
              checked={waAlerts}
              onChange={(e) => {
                const nextWa = e.target.checked;
                setWaAlerts(nextWa);
                if (application) {
                  const updated = updateLawyerAlerts(application.id, {
                    whatsapp: nextWa,
                    sms: smsAlerts,
                  });
                  if (updated) onApplicationUpdated(updated);
                }
                setAlertSavedNotice(true);
              }}
              className="mt-1 size-4 accent-[#1F5C50]"
            />
          </label>
          <label className="flex items-start justify-between gap-4 rounded-xl border border-[#E8E4DB] bg-[#FAF9F6] p-3.5 cursor-pointer">
            <div>
              <p className="text-[14px] font-semibold text-[#1E1D1A]">{p.smsAlerts}</p>
              <p className="text-[13px] text-[#6B655B]">{p.smsAlertsDesc}</p>
            </div>
            <input
              type="checkbox"
              checked={smsAlerts}
              onChange={(e) => {
                const nextSms = e.target.checked;
                setSmsAlerts(nextSms);
                if (application) {
                  const updated = updateLawyerAlerts(application.id, {
                    whatsapp: waAlerts,
                    sms: nextSms,
                  });
                  if (updated) onApplicationUpdated(updated);
                }
                setAlertSavedNotice(true);
              }}
              className="mt-1 size-4 accent-[#1F5C50]"
            />
          </label>
          {alertSavedNotice && (
            <p className="text-[12.5px] font-medium text-[#1F5C50]">
              {p.alertSaved}
            </p>
          )}
        </section>
      </div>

      {showChangeModal && application && (
        <ChangeRequestModal
          application={application}
          onClose={() => setShowChangeModal(false)}
          onSubmitted={() => setChangeNotice(true)}
        />
      )}

      {previewDoc && application && (
        <ModalShell
          onClose={() => setPreviewDoc(null)}
          maxWidthClass="max-w-3xl"
          ariaLabel={previewDoc.name}
        >
          <div className="flex items-start justify-between gap-3 border-b border-[#E8E4DB] px-5 py-4">
            <div className="min-w-0">
              <p className="truncate font-sans text-[15px] font-semibold text-[#1E1D1A]">
                {p.docKinds[previewDoc.kind] ?? previewDoc.kind}
              </p>
              <p className="truncate text-[12.5px] text-[#6B655B]">
                {previewDoc.name} · {formatSize(previewDoc.size)} · {formatWhen(previewDoc.uploadedAt)}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() =>
                  openDocMeta(previewDoc, {
                    advocate: `${copy.brand.advocatePrefix} ${application.fullName}`,
                    barCouncil: application.barCouncil,
                    enrolmentNo: application.enrolmentNo,
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-full border border-[#E8E4DB] bg-white px-3 py-1.5 text-[12.5px] font-medium text-[#1E1D1A] transition-colors hover:border-[#1F5C50] hover:text-[#1F5C50] cursor-pointer"
              >
                <ExternalLink className="size-3.5" />
                {p.viewDoc}
              </button>
              <ModalCloseButton onClick={() => setPreviewDoc(null)} />
            </div>
          </div>

          <div className="max-h-[75vh] overflow-auto bg-[#FAF9F6] p-4 sm:p-5">
            {previewDoc.dataUrl &&
            (previewDoc.type.startsWith("image/") ||
              previewDoc.dataUrl.startsWith("data:image/")) ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={previewBlobUrl || previewDoc.dataUrl}
                alt={previewDoc.name}
                className="mx-auto max-h-[68vh] w-auto rounded-xl border border-[#E8E4DB] bg-white object-contain shadow-sm"
              />
            ) : previewDoc.dataUrl &&
              (previewDoc.type === "application/pdf" ||
                previewDoc.dataUrl.startsWith("data:application/pdf")) &&
              previewBlobUrl ? (
              <iframe
                src={previewBlobUrl}
                title={previewDoc.name}
                className="h-[68vh] w-full rounded-xl border border-[#E8E4DB] bg-white"
              />
            ) : (
              <div className="rounded-xl border border-[#E8E4DB] bg-white p-6 text-center text-[13.5px] text-[#6B655B] space-y-2">
                <p className="font-semibold text-[#1E1D1A]">{previewDoc.name}</p>
                <p>
                  {formatSize(previewDoc.size)} · {formatWhen(previewDoc.uploadedAt)}
                </p>
                <p className="text-[12.5px]">
                  {language === "hi"
                    ? "इस दस्तावेज़ का पूर्वावलोकन उपलब्ध नहीं है (फ़ाइल 2 MB से बड़ी हो सकती है या डेमो रिकॉर्ड है)।"
                    : language === "gu"
                      ? "આ દસ્તાવેજનું પ્રિવ્યૂ ઉપલબ્ધ નથી (ફાઇલ 2 MB કરતાં મોટી હોઈ શકે છે અથવા ડેમો રેકોર્ડ છે)."
                      : "Inline preview is unavailable for this record (demo seed or file larger than 2 MB)."}
                </p>
              </div>
            )}
          </div>
        </ModalShell>
      )}
    </div>
  );
};
