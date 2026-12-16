import { listDemoPayments } from "@/lib/adminDemoData";
import { AdminPaymentsClient } from "@/components/admin/AdminLiveViews";

export const dynamic = "force-dynamic";

export default async function PaymentsPage() {
  const { payments, paidCount, paidAmount } = listDemoPayments();

  return (
    <AdminPaymentsClient
      initial={{
        payments: payments.map((p) => ({
          id: p.id,
          amount: p.amount,
          status: p.status,
          razorpayOrderId: p.razorpayOrderId,
          razorpayPaymentId: p.razorpayPaymentId,
          createdAt: p.createdAt.toISOString(),
          paidAt: p.paidAt ? p.paidAt.toISOString() : null,
          enquiry: p.enquiry,
        })),
        paidCount,
        paidAmount,
      }}
    />
  );
}
