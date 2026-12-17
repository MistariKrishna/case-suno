import { checkCredentials, getSession, setAdminPasswordOverride } from "@/lib/auth";
import { fail, ok, readJson } from "@/lib/http";

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return fail(401, "Unauthorized");

  const body = (await readJson(req)) as {
    currentPassword?: unknown;
    newPassword?: unknown;
  } | null;

  const currentPassword = typeof body?.currentPassword === "string" ? body.currentPassword : "";
  const newPassword = typeof body?.newPassword === "string" ? body.newPassword : "";

  if (!currentPassword) return fail(400, "Enter your current password.");
  if (newPassword.length < 6) return fail(400, "New password must be at least 6 characters.");

  const valid = await checkCredentials(session.email, currentPassword);
  if (!valid) return fail(401, "Current password is incorrect.");

  await setAdminPasswordOverride(session.email, newPassword);
  return ok();
}
