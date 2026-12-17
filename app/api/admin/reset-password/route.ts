import { verifyAndResetAdminPassword } from "@/lib/auth";
import { clientIp, fail, ok, rateLimit, readJson } from "@/lib/http";

export async function POST(req: Request) {
  if (!rateLimit(`admin-reset:${clientIp(req)}`, 10, 15 * 60_000)) {
    return fail(429, "Too many attempts. Please try again later.");
  }

  const body = (await readJson(req)) as { otp?: unknown; newPassword?: unknown } | null;
  const otp = typeof body?.otp === "string" ? body.otp.trim() : "";
  const newPassword = typeof body?.newPassword === "string" ? body.newPassword : "";

  if (!/^\d{6}$/.test(otp)) {
    return fail(400, "Enter the 6-digit verification code.");
  }
  if (newPassword.length < 6) {
    return fail(400, "New password must be at least 6 characters.");
  }

  const res = await verifyAndResetAdminPassword(otp, newPassword);
  if (!res.ok) {
    const err = "error" in res ? res.error : "Could not reset password.";
    return fail(400, err);
  }

  return ok();
}
