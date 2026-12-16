import { z } from "zod";
import { updateDemoEnquiry } from "@/lib/adminDemoData";
import { getSession } from "@/lib/auth";
import { fail, ok, readJson } from "@/lib/http";
import { HANDLING, PRIORITIES, STATUSES } from "@/lib/status";

const schema = z.object({
  status: z.enum(STATUSES).optional(),
  priority: z.enum(PRIORITIES).optional(),
  handling: z.enum(HANDLING).optional(),
  lawyerId: z.string().min(1).nullable().optional(),
  shareLawyerWithClient: z.boolean().optional(),
});

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, { params }: Ctx) {
  if (!(await getSession())) return fail(401, "Unauthorized");
  const { id } = await params;

  const parsed = schema.safeParse(await readJson(req));
  if (!parsed.success) return fail(400, "Invalid data");

  const res = updateDemoEnquiry(id, parsed.data);
  if (!res.ok) {
    const status = "status" in res ? res.status : 400;
    const error = "error" in res ? res.error : "Invalid request";
    if (status === 404 && id.startsWith("demo-")) return ok();
    return fail(status, error);
  }
  return ok();
}