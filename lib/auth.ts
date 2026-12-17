import crypto from "node:crypto";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const COOKIE = "cs_admin";
const PWD_COOKIE = "cs_admin_pwd";
const RESET_COOKIE = "cs_admin_reset";
const MAX_AGE = 60 * 60 * 12; // 12 hours
const PWD_MAX_AGE = 60 * 60 * 24 * 30; // 30 days (demo persistence)
const RESET_MAX_AGE = 60 * 15; // 15 minutes
export const ADMIN_DEMO_RESET_OTP = "123456";

const DEMO_FALLBACK_SECRET = "case-suno-demo-admin-jwt-secret-key-2026-gujarat";
const DEMO_FALLBACK_EMAIL = "admin@casesuno.com";
const DEMO_FALLBACK_PASSWORD = "12345";

function secret() {
  const s = process.env.ADMIN_JWT_SECRET;
  const key = s && s.length >= 32 ? s : DEMO_FALLBACK_SECRET;
  return new TextEncoder().encode(key);
}

const digest = (s: string) => crypto.createHash("sha256").update(s).digest();
const digestHex = (s: string) => crypto.createHash("sha256").update(s).digest("hex");

export function getAdminEmail(): string {
  return (process.env.ADMIN_EMAIL || DEMO_FALLBACK_EMAIL).trim().toLowerCase();
}

export function isConfiguredAdminEmail(email: string): boolean {
  const E = getAdminEmail();
  return crypto.timingSafeEqual(digest(email.trim().toLowerCase()), digest(E));
}

export async function checkCredentials(email: string, password: string): Promise<boolean> {
  const normalizedEmail = email.trim().toLowerCase();
  if (!isConfiguredAdminEmail(normalizedEmail)) return false;

  // Check if admin has changed/reset their password in this browser (signed httpOnly cookie)
  const overrideToken = (await cookies()).get(PWD_COOKIE)?.value;
  if (overrideToken) {
    try {
      const { payload } = await jwtVerify(overrideToken, secret());
      if (
        payload.purpose === "admin_pwd" &&
        typeof payload.email === "string" &&
        payload.email === normalizedEmail &&
        typeof payload.hash === "string"
      ) {
        return crypto.timingSafeEqual(digest(digestHex(password)), digest(payload.hash));
      }
    } catch {
      /* fall back to env/default password */
    }
  }

  const P = process.env.ADMIN_PASSWORD || DEMO_FALLBACK_PASSWORD;
  return crypto.timingSafeEqual(digest(password), digest(P));
}

export async function setAdminPasswordOverride(email: string, newPassword: string) {
  const normalizedEmail = email.trim().toLowerCase();
  const token = await new SignJWT({
    purpose: "admin_pwd",
    email: normalizedEmail,
    hash: digestHex(newPassword),
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${PWD_MAX_AGE}s`)
    .sign(secret());

  (await cookies()).set(PWD_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: PWD_MAX_AGE,
  });
}

export async function createAdminResetChallenge(email: string) {
  const normalizedEmail = email.trim().toLowerCase();
  const token = await new SignJWT({
    purpose: "admin_reset",
    email: normalizedEmail,
    otpHash: digestHex(ADMIN_DEMO_RESET_OTP),
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${RESET_MAX_AGE}s`)
    .sign(secret());

  (await cookies()).set(RESET_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: RESET_MAX_AGE,
  });
}

export async function verifyAndResetAdminPassword(
  otp: string,
  newPassword: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const token = (await cookies()).get(RESET_COOKIE)?.value;
  if (!token) return { ok: false, error: "Reset session expired. Please request a new code." };

  try {
    const { payload } = await jwtVerify(token, secret());
    if (
      payload.purpose !== "admin_reset" ||
      typeof payload.email !== "string" ||
      typeof payload.otpHash !== "string"
    ) {
      return { ok: false, error: "Invalid reset session." };
    }
    const otpOk = crypto.timingSafeEqual(digest(digestHex(otp.trim())), digest(payload.otpHash));
    if (!otpOk) return { ok: false, error: "Incorrect verification code. Demo code is 123456." };

    await setAdminPasswordOverride(payload.email, newPassword);
    (await cookies()).delete(RESET_COOKIE);
    return { ok: true };
  } catch {
    return { ok: false, error: "Reset code expired. Please request a new code." };
  }
}

export async function createSession(email: string) {
  const token = await new SignJWT({ role: "admin", email })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE}s`)
    .sign(secret());

  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function destroySession() {
  (await cookies()).delete(COOKIE);
}

export async function getSession(): Promise<{ email: string } | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    return payload.role === "admin" ? { email: String(payload.email ?? "") } : null;
  } catch {
    return null;
  }
}

/** For server pages: redirects to login when not signed in */
export async function requireAdminPage() {
  const session = await getSession();
  if (!session) redirect("/admin/login");
  return session;
}