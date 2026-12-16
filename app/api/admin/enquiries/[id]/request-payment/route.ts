import { z } from "zod";
import { requestDemoPayment } from "@/lib/adminDemoData";
import { getSession } from "@/lib/auth";
import { fail, ok, readJson } from "@/lib/http";

const schema = z.object({
  amountRupees: z.number().positive().max(500000),
  note: z.string().trim().max(300).optional(),
  message: z.string().trim().min(1).max(4000),
});
type Ctx = { params: Promise<{ id: string }> };

export async function POST(req: Request, { params }: Ctx) {
  if (!(await getSession())) return fail(401, "Unauthorized");
  const { id } = await params;
  const parsed = schema.safeParse(await readJson(req));
  if (!parsed.success) return fail(400, "Enter a valid amount and message");

  const res = requestDemoPayment(id, parsed.data);
  if (!res.ok) {
    const status = "status" in res ? res.status : 400;
    const error = "error" in res ? res.error : "Invalid request";
    if (status === 404 && id.startsWith("demo-")) return ok();
    return fail(status, error);
  }
  return ok();
}