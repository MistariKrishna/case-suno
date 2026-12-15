import type { Metadata } from "next";
import { requireAdminPage } from "@/lib/auth";
import { VerificationReview } from "@/components/admin/VerificationReview";

export const metadata: Metadata = {
  title: "Review lawyer request | CASE SUNO Admin",
  robots: { index: false, follow: false },
};

export default async function AdminVerificationReviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const [{ id }, session] = await Promise.all([params, requireAdminPage()]);
  return <VerificationReview id={id} reviewer={session.email} />;
}
