import { listDemoEnquiries } from "@/lib/adminDemoData";
import { STATUSES, type Status } from "@/lib/status";
import { AdminEnquiriesClient } from "@/components/admin/AdminLiveViews";

export const dynamic = "force-dynamic";
const PAGE_SIZE = 20;

type SP = Promise<{ status?: string; q?: string; page?: string }>;

export default async function EnquiriesPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const status = STATUSES.includes(sp.status as Status) ? (sp.status as Status) : undefined;
  const q = (sp.q ?? "").trim();
  const page = Math.max(1, Number(sp.page) || 1);

  const { items, count, statusCounts, totalAll } = listDemoEnquiries({
    status,
    q,
    page,
    pageSize: PAGE_SIZE,
  });

  return (
    <AdminEnquiriesClient
      initial={{
        items: items.map((e) => ({
          id: e.id,
          reference: e.reference,
          fullName: e.fullName,
          phone: e.phone,
          category: e.category,
          description: e.description,
          priority: e.priority,
          status: e.status,
          createdAt: e.createdAt.toISOString(),
          unreadCount: e.unreadCount,
        })),
        count,
        statusCounts,
        totalAll,
        status,
        q,
        page,
        pageSize: PAGE_SIZE,
      }}
    />
  );
}
