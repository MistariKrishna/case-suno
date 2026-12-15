import type { Metadata } from "next";
import { requireAdminPage } from "@/lib/auth";
import { VerificationQueue } from "@/components/admin/VerificationQueue";

export const metadata: Metadata = {
  title: "Lawyer requests | CASE SUNO Admin",
  robots: { index: false, follow: false },
};

export default async function AdminVerificationPage() {
  const session = await requireAdminPage();
  return <VerificationQueue reviewer={session.email} />;
}
