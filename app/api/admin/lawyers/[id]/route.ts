import { z } from "zod";
import { deleteDemoLawyer, updateDemoLawyer } from "@/lib/adminDemoData";
import { getSession } from "@/lib/auth";
import { fail, ok, readJson } from "@/lib/http";

const schema = z.object({
  active: z.boolean().optional(),
  name: z.string().trim().min(2).max(120).optional(),
  phone: z.string().trim().min(8).max(20).optional(),
  email: z.string().trim().max(160).nullable().optional(),
  specialization: z.string().trim().min(2).max(160).optional(),
  city: z.string().trim().max(120).nullable().optional(),
});
type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, { params }: Ctx) {
  if (!(await getSession())) return fail(401, "Unauthorized");
  const { id } = await params;
  const parsed = schema.safeParse(await readJson(req));
  if (!parsed.success) return fail(400, "Invalid data");
  const updated = updateDemoLawyer(id, parsed.data);
  if (!updated && !id.startsWith("demo-")) return fail(404, "Lawyer not found");
  return ok();
}

export async function DELETE(_req: Request, { params }: Ctx) {
  if (!(await getSession())) return fail(401, "Unauthorized");
  const { id } = await params;
  const deleted = deleteDemoLawyer(id);
  if (!deleted && !id.startsWith("demo-")) return fail(404, "Lawyer not found");
  return ok();
}