import { getDemoDashboardData } from "@/lib/adminDemoData";
import { STATUSES, type Status } from "@/lib/status";
import { AdminDashboardClient } from "@/components/admin/AdminLiveViews";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const d = getDemoDashboardData();
  const statusCounts = Object.fromEntries(STATUSES.map((s) => [s, d.statusCount(s)])) as Record<Status, number>;

  return (
    <AdminDashboardClient
      initial={{
        total: d.total,
        statusCounts,
        byCategory: d.byCategory,
        revenueAmount: d.revenueAmount,
        recent: d.recent.map((e) => ({
          id: e.id,
          reference: e.reference,
          fullName: e.fullName,
          category: e.category,
          createdAt: e.createdAt.toISOString(),
          priority: e.priority,
          status: e.status,
        })),
        days: d.days,
        unread: d.unread,
        paidCount: d.paidCount,
        requestedCount: d.requestedCount,
      }}
    />
  );
}
