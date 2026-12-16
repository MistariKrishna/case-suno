import { z } from "zod";
import { addDemoEnquiryMessage } from "@/lib/adminDemoData";
import { getSession } from "@/lib/auth";
import { fail, ok, readJson } from "@/lib/http";

const schema = z.object({ body: z.string().trim().min(1).max(4000) });
type Ctx = { params: Promise<{ id: string }> };

export async function POST(req: Request, { params }: Ctx) {
  if (!(await getSession())) return fail(401, "Unauthorized");
  const { id } = await params;
  const parsed = schema.safeParse(await readJson(req));
  if (!parsed.success) return fail(400, "Message cannot be empty");

  if (!addDemoEnquiryMessage(id, parsed.data.body) && !id.startsWith("demo-")) {
    return fail(404, "Request not found");
  }
  return ok();
}