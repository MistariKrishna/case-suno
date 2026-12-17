import {
  ADMIN_DEMO_RESET_OTP,
  createAdminResetChallenge,
  isConfiguredAdminEmail,
} from "@/lib/auth";
import { clientIp, fail, ok, rateLimit, readJson } from "@/lib/http";

function maskEmail(email: string): string {
  const [user = "", domain = ""] = email.trim().split("@");
  if (!user || !domain) return email;
  const visible = user.slice(0, 2);
  return `${visible}${"•".repeat(Math.max(2, user.length - 2))}@${domain}`;
}

export async function POST(req: Request) {
  if (!rateLimit(`admin-forgot:${clientIp(req)}`, 8, 15 * 60_000)) {
    return fail(429, "Too many reset attempts. Please try again later.");
  }

  const body = (await readJson(req)) as { email?: unknown } | null;
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";

  if (!email || !email.includes("@")) {
    return fail(400, "Enter a valid admin email address.");
  }

  if (!isConfiguredAdminEmail(email)) {
    await new Promise((r) => setTimeout(r, 500));
    return fail(404, "No admin account found for this email.");
  }

  await createAdminResetChallenge(email);
  return ok({
    maskedEmail: maskEmail(email),
    demoNote: `Demo email verification code: ${ADMIN_DEMO_RESET_OTP}`,
  });
}
