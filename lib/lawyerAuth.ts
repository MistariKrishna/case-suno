/**
 * Lawyer-facing API layer: DEMO STUBS.
 * Each function = one backend endpoint (see the table in the chat).
 * Demo OTP for everything: 123456
 */
import {
  createApplication,
  findByIdentifier,
  normMobile,
  readDocAsDataUrl,
  saveLawyerPassword,
  setSession,
  verifyLawyerPassword,
  type ApplicationInput,
  type DocKind,
  type DocMeta,
} from "./lawyerStore";

export type OtpChannel = "sms" | "whatsapp";

type Fail<E extends string> = { ok: false; error: E };

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export const DEMO_OTP = "123456";

const maskMobile = (m: string) => {
  const d = normMobile(m);
  return `+91 ${d.slice(0, 5)} •••${d.slice(-2)}`;
};

/* ---------------- Registration ---------------- */
export async function sendContactOtp(_input: {
  channel: "mobile" | "email";
  value: string;
}): Promise<{ ok: true } | Fail<"network">> {
  // TODO: POST /api/lawyer/contact-otp
  await wait(600);
  return { ok: true };
}

export async function verifyContactOtp(input: {
  channel: "mobile" | "email";
  value: string;
  code: string;
}): Promise<{ ok: true } | Fail<"wrong" | "network">> {
  // TODO: POST /api/lawyer/contact-otp/verify
  await wait(600);
  return input.code === DEMO_OTP ? { ok: true } : { ok: false, error: "wrong" };
}

export async function uploadDocument(
  file: File,
  kind: DocKind,
  onProgress: (pct: number) => void,
): Promise<{ ok: true; doc: DocMeta } | Fail<"network">> {
  // TODO: multipart POST /api/lawyer/documents (virus scan + encrypted storage), report real progress
  const dataUrlPromise = readDocAsDataUrl(file);
  for (let p = 0; p <= 100; p += 10) {
    onProgress(p);
    await wait(110);
  }
  const dataUrl = await dataUrlPromise;
  return {
    ok: true,
    doc: {
      kind,
      name: file.name,
      size: file.size,
      type: file.type,
      uploadedAt: new Date().toISOString(),
      ...(dataUrl ? { dataUrl } : {}),
    },
  };
}

export async function submitApplication(input: {
  application: ApplicationInput;
  /** Stored hashed in localStorage in demo mode so the advocate can re-login with their chosen password. */
  password: string;
}): Promise<{ ok: true; reference: string; id: string } | Fail<"duplicate" | "network">> {
  // TODO: POST /api/lawyer/applications
  await wait(1100);
  const res = createApplication(input.application);
  if (!res.ok) return { ok: false, error: "duplicate" };
  await saveLawyerPassword(res.application.id, input.password);
  return { ok: true, reference: res.application.reference, id: res.application.id };
}

/* ---------------- Login (password-only, no OTP) ---------------- */
export async function loginWithPassword(input: {
  identifier: string;
  password: string;
  keepSignedIn: boolean;
}): Promise<{ ok: true } | Fail<"invalid" | "locked" | "network" | "pending" | "more_docs" | "rejected">> {
  // TODO: POST /api/lawyer/auth/login → the server sets an httpOnly session cookie
  // Check the password FIRST, then the approval status
  // (so unknown people can't learn which numbers/emails have applications).
  await wait(700);
  const a = findByIdentifier(input.identifier);
  if (!a) return { ok: false, error: "invalid" };
  if (!(await verifyLawyerPassword(a.id, input.password))) return { ok: false, error: "invalid" };
  if (a.status === "pending") return { ok: false, error: "pending" };
  if (a.status === "more_docs") return { ok: false, error: "more_docs" };
  if (a.status === "rejected") return { ok: false, error: "rejected" };
  setSession({ lawyerId: a.id, name: a.fullName, at: new Date().toISOString() }, input.keepSignedIn);
  return { ok: true };
}

export async function requestLoginOtp(input: {
  identifier: string;
  password: string;
  keepSignedIn: boolean;
}): Promise<
  { ok: true; destination: string } | Fail<"invalid" | "locked" | "network" | "pending" | "more_docs" | "rejected">
> {
  // TODO: POST /api/lawyer/auth/login
  // Check the password FIRST, then the approval status
  // (so unknown people can't learn which numbers/emails have applications).
  await wait(900);
  const a = findByIdentifier(input.identifier);
  if (!a) return { ok: false, error: "invalid" };
  if (!(await verifyLawyerPassword(a.id, input.password))) return { ok: false, error: "invalid" };
  if (a.status === "pending") return { ok: false, error: "pending" };
  if (a.status === "more_docs") return { ok: false, error: "more_docs" };
  if (a.status === "rejected") return { ok: false, error: "rejected" };
  return { ok: true, destination: maskMobile(a.mobile) };
}

export async function resendLoginOtp(_input: {
  identifier: string;
  via: OtpChannel;
}): Promise<{ ok: true } | Fail<"network">> {
  // TODO: POST /api/lawyer/auth/resend
  await wait(500);
  return { ok: true };
}

export async function verifyLoginOtp(input: {
  identifier: string;
  code: string;
  trustDevice: boolean;
}): Promise<{ ok: true } | Fail<"wrong" | "expired" | "network">> {
  // TODO: POST /api/lawyer/auth/verify → the server sets an httpOnly session cookie
  await wait(800);
  const a = findByIdentifier(input.identifier);
  if (!a || a.status !== "approved" || input.code !== DEMO_OTP) return { ok: false, error: "wrong" };
  setSession({ lawyerId: a.id, name: a.fullName, at: new Date().toISOString() }, input.trustDevice);
  return { ok: true };
}

/* ---------------- Forgot Password ---------------- */
const maskEmail = (email: string) => {
  const [user = "", domain = ""] = email.split("@");
  if (!user || !domain) return email;
  const visible = user.slice(0, 2);
  return `${visible}${"•".repeat(Math.max(2, user.length - 2))}@${domain}`;
};

export async function requestPasswordResetOtp(input: {
  identifier: string;
}): Promise<
  | { ok: true; maskedMobile: string; maskedEmail: string; lawyerName: string }
  | Fail<"not_found" | "network">
> {
  // TODO: POST /api/lawyer/auth/forgot-password
  await wait(700);
  const a = findByIdentifier(input.identifier);
  if (!a) return { ok: false, error: "not_found" };
  return {
    ok: true,
    maskedMobile: maskMobile(a.mobile),
    maskedEmail: maskEmail(a.email),
    lawyerName: a.fullName,
  };
}

export async function resendPasswordResetOtp(_input: {
  identifier: string;
  via: OtpChannel;
}): Promise<{ ok: true } | Fail<"network">> {
  // TODO: POST /api/lawyer/auth/forgot-password/resend
  await wait(500);
  return { ok: true };
}

export async function verifyPasswordResetOtp(input: {
  identifier: string;
  code: string;
}): Promise<{ ok: true } | Fail<"wrong" | "network">> {
  // TODO: POST /api/lawyer/auth/forgot-password/verify
  await wait(600);
  const a = findByIdentifier(input.identifier);
  if (!a || input.code !== DEMO_OTP) return { ok: false, error: "wrong" };
  return { ok: true };
}

export async function resetLawyerPassword(input: {
  identifier: string;
  code: string;
  newPassword: string;
}): Promise<{ ok: true } | Fail<"wrong" | "not_found" | "network">> {
  // TODO: POST /api/lawyer/auth/reset-password
  await wait(800);
  const a = findByIdentifier(input.identifier);
  if (!a) return { ok: false, error: "not_found" };
  if (input.code !== DEMO_OTP) return { ok: false, error: "wrong" };
  await saveLawyerPassword(a.id, input.newPassword);
  return { ok: true };
}