import { z } from "zod";
import { createDemoLawyer } from "@/lib/adminDemoData";
import { getSession } from "@/lib/auth";
import { fail, ok, readJson } from "@/lib/http";

const schema = z.object({
  name: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(8).max(20),
  email: z.string().trim().max(160).optional().or(z.literal("")),
  specialization: z.string().trim().min(2).max(160),
  city: z.string().trim().max(120).optional().or(z.literal("")),
});

export async function POST(req: Request) {
  if (!(await getSession())) return fail(401, "Unauthorized");
  const parsed = schema.safeParse(await readJson(req));
  if (!parsed.success) return fail(400, "Please fill name, phone and specialization");
  const id = createDemoLawyer(parsed.data);
  return ok({ id });
}