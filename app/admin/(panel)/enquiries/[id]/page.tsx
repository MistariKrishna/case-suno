import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { getDemoEnquiry, listDemoLawyers, markDemoEnquiryRead } from "@/lib/adminDemoData";
import { EnquiryWorkspace } from "@/components/admin/EnquiryWorkspace";

export const dynamic = "force-dynamic";

export default async function EnquiryDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const e = getDemoEnquiry(id);
  if (!e) notFound();

  // Opening a request marks client replies as read
  markDemoEnquiryRead(id);

  const lawyers = listDemoLawyers({ activeOrId: e.lawyerId });

  const h = await headers();
  const origin =
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
    `${h.get("x-forwarded-proto") ?? "http"}://${h.get("host") ?? "localhost:3000"}`;

  const iso = (d: Date) => d.toISOString();

  return (
    <EnquiryWorkspace
      data={{
        id: e.id,
        reference: e.reference,
        category: e.category,
        description: e.description,
        fullName: e.fullName,
        phone: e.phone,
        email: e.email,
        city: e.city,
        language: e.language,
        status: e.status,
        priority: e.priority,
        handling: e.handling,
        feeAmount: e.feeAmount,
        feeNote: e.feeNote,
        lawyerId: e.lawyerId,
        shareLawyerWithClient: e.shareLawyerWithClient,
        createdAt: iso(e.createdAt),
        trackUrl: `${origin}/track/${e.accessToken}`,
        messages: e.messages.map((m) => ({ id: m.id, sender: m.sender, body: m.body, createdAt: iso(m.createdAt) })),
        notes: e.notes.map((n) => ({ id: n.id, body: n.body, createdAt: iso(n.createdAt) })),
        events: e.events.map((ev) => ({ id: ev.id, type: ev.type, detail: ev.detail, createdAt: iso(ev.createdAt) })),
        payments: e.payments.map((p) => ({
          id: p.id,
          amount: p.amount,
          status: p.status,
          razorpayOrderId: p.razorpayOrderId,
          razorpayPaymentId: p.razorpayPaymentId,
          createdAt: iso(p.createdAt),
          paidAt: p.paidAt ? iso(p.paidAt) : null,
        })),
      }}
      lawyers={lawyers.map((l) => ({
        id: l.id,
        name: l.name,
        phone: l.phone,
        email: l.email,
        specialization: l.specialization,
        city: l.city,
        active: l.active,
      }))}
    />
  );
}