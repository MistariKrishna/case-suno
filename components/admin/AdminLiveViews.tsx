"use client";

import Link from "next/link";
import React, { useMemo } from "react";
import {
  ArrowRight,
  BellRing,
  CircleDollarSign,
  Clock3,
  Inbox,
  MessageCircle,
  Percent,
  Search,
  Sparkles,
} from "lucide-react";
import { useAdminDemoState, type SerializedDemoEnquiry } from "@/lib/adminClientStore";
import { STATUSES, STATUS_META, formatINR, type Status } from "@/lib/status";
import { PendingLawyerRequestsCard } from "./PendingLawyerRequestsCard";
import { Card, PriorityBadge, StatCard, StatusBadge, formatDate } from "./ui";

const dayKey = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });

export interface DashboardInitialProps {
  total: number;
  statusCounts: Record<Status, number>;
  byCategory: { category: string; count: number }[];
  revenueAmount: number;
  recent: {
    id: string;
    reference: string;
    fullName: string;
    category: string;
    createdAt: string;
    priority: string;
    status: string;
  }[];
  days: { key: string; label: string; count: number }[];
  unread: number;
  paidCount: number;
  requestedCount: number;
}

export function AdminDashboardClient({ initial }: { initial: DashboardInitialProps }) {
  const { enquiries, unreadCount } = useAdminDemoState();

  const data = useMemo(() => {
    if (!enquiries) return initial;

    const since = new Date(Date.now() - 13 * 86_400_000);
    since.setHours(0, 0, 0, 0);

    const statusCounts = Object.fromEntries(STATUSES.map((s) => [s, 0])) as Record<Status, number>;
    const catMap = new Map<string, number>();

    for (const e of enquiries) {
      statusCounts[e.status] = (statusCounts[e.status] ?? 0) + 1;
      catMap.set(e.category, (catMap.get(e.category) ?? 0) + 1);
    }

    const byCategory = Array.from(catMap.entries())
      .map(([category, count]) => ({ category, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);

    const revenueAmount = enquiries
      .flatMap((e) => e.payments)
      .filter((p) => p.status === "PAID")
      .reduce((sum, p) => sum + p.amount, 0);

    const recent = [...enquiries]
      .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))
      .slice(0, 6);

    const days = Array.from({ length: 14 }, (_, i) => {
      const d = new Date(since.getTime() + i * 86_400_000);
      return {
        key: dayKey(d),
        label: d.toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" }),
        count: 0,
      };
    });
    for (const e of enquiries) {
      const created = new Date(e.createdAt);
      if (created >= since) {
        const k = dayKey(created);
        const day = days.find((d) => d.key === k);
        if (day) day.count++;
      }
    }

    return {
      total: enquiries.length,
      statusCounts,
      byCategory,
      revenueAmount,
      recent,
      days,
      unread: unreadCount ?? initial.unread,
      paidCount: enquiries.filter((e) => e.payments.some((p) => p.status === "PAID")).length,
      requestedCount: enquiries.filter((e) => e.feeAmount !== null).length,
    };
  }, [enquiries, unreadCount, initial]);

  const statusCount = (s: Status) => data.statusCounts[s] ?? 0;
  const conversion = data.requestedCount ? Math.round((data.paidCount / data.requestedCount) * 100) : 0;
  const maxDay = Math.max(1, ...data.days.map((d) => d.count));
  const maxCat = Math.max(1, ...data.byCategory.map((c) => c.count));

  return (
    <div className="mx-auto max-w-[1300px] space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-serif text-3xl font-medium tracking-tight">Dashboard</h1>
          <p className="mt-1 text-[13px] text-[#6B655B]">Overview of client requests, fees and referrals.</p>
        </div>
        <Link
          href="/admin/enquiries?status=NEW"
          className="inline-flex items-center gap-2 rounded-full bg-[#1F1E1B] px-4 py-2 text-[13px] font-medium text-white transition-all hover:bg-[#1F5C50]"
        >
          Review new requests <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        <StatCard label="Total requests" value={data.total} icon={<Inbox className="h-4 w-4" />} />
        <StatCard label="New" value={statusCount("NEW")} hint="Needs review" icon={<Sparkles className="h-4 w-4" />} />
        <StatCard label="Awaiting payment" value={statusCount("AWAITING_PAYMENT")} icon={<Clock3 className="h-4 w-4" />} />
        <StatCard label="Unread replies" value={data.unread} hint="From clients" icon={<BellRing className="h-4 w-4" />} />
        <StatCard label="Fee conversion" value={`${conversion}%`} hint={`${data.paidCount} of ${data.requestedCount} paid`} icon={<Percent className="h-4 w-4" />} />
        <StatCard accent label="Platform revenue" value={formatINR(data.revenueAmount)} hint="All time" icon={<CircleDollarSign className="h-4 w-4" />} />
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <Card title="Requests — last 14 days" className="xl:col-span-2">
          <div className="flex h-44 items-end gap-1.5">
            {data.days.map((d) => (
              <div key={d.key} className="group flex flex-1 flex-col items-center gap-1.5">
                <span className="text-[10px] font-semibold text-[#1F5C50] opacity-0 transition-opacity group-hover:opacity-100">{d.count}</span>
                <div
                  className="w-full rounded-t-md bg-gradient-to-t from-[#1F5C50] to-[#3E8B76] transition-all duration-500 group-hover:from-[#C9A45C] group-hover:to-[#E3C88A]"
                  style={{ height: `${Math.max(4, (d.count / maxDay) * 140)}px` }}
                />
              </div>
            ))}
          </div>
          <div className="mt-2 flex gap-1.5">
            {data.days.map((d, i) => (
              <span key={d.key} className="flex-1 text-center text-[9.5px] text-[#9C9588]">
                {i % 2 === 0 ? d.label : ""}
              </span>
            ))}
          </div>
        </Card>

        <Card title="By status">
          <ul className="space-y-2">
            {STATUSES.map((s) => (
              <li key={s}>
                <Link href={`/admin/enquiries?status=${s}`} className="flex items-center justify-between rounded-lg px-2 py-1.5 transition-colors hover:bg-[#FAF9F6]">
                  <StatusBadge status={s} />
                  <span className="text-[13px] font-semibold tabular-nums">{statusCount(s)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <Card title="Top categories">
          <ul className="space-y-3">
            {data.byCategory.map((c) => (
              <li key={c.category}>
                <div className="flex items-center justify-between text-[12.5px]">
                  <span className="truncate pr-2">{c.category}</span>
                  <span className="font-semibold tabular-nums">{c.count}</span>
                </div>
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-[#F0ECE4]">
                  <div className="h-full rounded-full bg-[#1F5C50]" style={{ width: `${(c.count / maxCat) * 100}%` }} />
                </div>
              </li>
            ))}
            {data.byCategory.length === 0 && <li className="text-[12.5px] text-[#8C8479]">No data yet.</li>}
          </ul>
        </Card>

        <Card
          title="Latest requests"
          className="xl:col-span-2"
          bodyClassName="p-0"
          action={
            <Link href="/admin/enquiries" className="text-[12px] font-semibold text-[#1F5C50] hover:underline">
              View all
            </Link>
          }
        >
          <ul className="divide-y divide-[#F0ECE4]">
            {data.recent.map((e) => (
              <li key={e.id}>
                <Link href={`/admin/enquiries/${e.id}`} className="flex items-center gap-4 px-5 py-3.5 transition-colors hover:bg-[#FAF9F6]">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13.5px] font-semibold">
                      {e.fullName} <span className="font-mono text-[11.5px] font-normal text-[#8C8479]">{e.reference}</span>
                    </p>
                    <p className="truncate text-[12px] text-[#6B655B]">
                      {e.category} · {formatDate(e.createdAt)}
                    </p>
                  </div>
                  <PriorityBadge priority={e.priority} />
                  <StatusBadge status={e.status} />
                </Link>
              </li>
            ))}
            {data.recent.length === 0 && <li className="px-5 py-10 text-center text-[13px] text-[#8C8479]">No requests yet.</li>}
          </ul>
        </Card>
      </div>

      <PendingLawyerRequestsCard />

      <p className="text-[11px] text-[#9C9588]">Status labels: {Object.values(STATUS_META).map((m) => m.label).join(" · ")}</p>
    </div>
  );
}

export interface EnquiryListRow {
  id: string;
  reference: string;
  fullName: string;
  phone: string;
  category: string;
  description: string;
  priority: string;
  status: string;
  createdAt: string;
  unreadCount: number;
}

export interface EnquiriesInitialProps {
  items: EnquiryListRow[];
  count: number;
  statusCounts: Record<Status, number>;
  totalAll: number;
  status?: Status;
  q: string;
  page: number;
  pageSize: number;
}

export function AdminEnquiriesClient({ initial }: { initial: EnquiriesInitialProps }) {
  const { enquiries } = useAdminDemoState();

  const view = useMemo(() => {
    if (!enquiries) return initial;

    const query = initial.q.trim().toLowerCase();
    const searchFiltered = enquiries.filter((e: SerializedDemoEnquiry) => {
      if (!query) return true;
      return (
        e.reference.toLowerCase().includes(query) ||
        e.fullName.toLowerCase().includes(query) ||
        e.phone.toLowerCase().includes(query) ||
        e.category.toLowerCase().includes(query) ||
        e.description.toLowerCase().includes(query)
      );
    });

    const statusCounts = Object.fromEntries(STATUSES.map((s) => [s, 0])) as Record<Status, number>;
    for (const e of searchFiltered) {
      statusCounts[e.status] = (statusCounts[e.status] ?? 0) + 1;
    }

    const filtered = (initial.status ? searchFiltered.filter((e) => e.status === initial.status) : searchFiltered).sort(
      (a, b) => +new Date(b.createdAt) - +new Date(a.createdAt),
    );

    const items: EnquiryListRow[] = filtered
      .slice((initial.page - 1) * initial.pageSize, initial.page * initial.pageSize)
      .map((e) => ({
        id: e.id,
        reference: e.reference,
        fullName: e.fullName,
        phone: e.phone,
        category: e.category,
        description: e.description,
        priority: e.priority,
        status: e.status,
        createdAt: e.createdAt,
        unreadCount: e.messages.filter((m) => m.sender === "CLIENT" && !m.readByAdmin).length,
      }));

    return {
      ...initial,
      items,
      count: filtered.length,
      statusCounts,
      totalAll: searchFiltered.length,
    };
  }, [enquiries, initial]);

  const pages = Math.max(1, Math.ceil(view.count / view.pageSize));
  const href = (params: Record<string, string | undefined>) => {
    const u = new URLSearchParams();
    const merged = { status: view.status, q: view.q || undefined, ...params };
    Object.entries(merged).forEach(([k, v]) => v && u.set(k, v));
    const s = u.toString();
    return `/admin/enquiries${s ? `?${s}` : ""}`;
  };

  return (
    <div className="mx-auto max-w-[1300px] space-y-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="font-serif text-3xl font-medium tracking-tight">Client requests</h1>
          <p className="mt-1 text-[13px] text-[#6B655B]">{view.count} result{view.count === 1 ? "" : "s"}</p>
        </div>
        <form className="relative w-full lg:w-[380px]" action="/admin/enquiries">
          {view.status && <input type="hidden" name="status" value={view.status} />}
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C8479]" />
          <input
            name="q"
            defaultValue={view.q}
            placeholder="Search name, phone, reference, category…"
            className="w-full rounded-full border border-[#DCD6C9] bg-white py-2.5 pl-10 pr-4 text-[13.5px] outline-none transition-all focus:border-[#1F5C50]/50 focus:ring-4 focus:ring-[#1F5C50]/10"
          />
        </form>
      </div>

      <div className="flex flex-wrap gap-1.5 py-0.5">
        <Link
          href={href({ status: undefined, page: undefined })}
          className={`shrink-0 rounded-full border px-3.5 py-1.5 text-[12.5px] font-medium transition-all ${
            !view.status
              ? "border-[#1F1E1B] bg-[#1F1E1B] text-white"
              : "border-[#E8E4DB] bg-white text-[#4A4742] hover:border-[#1F5C50]"
          }`}
        >
          All <span className="ml-1 opacity-70">{view.totalAll}</span>
        </Link>
        {STATUSES.map((s) => {
          const c = view.statusCounts[s] ?? 0;
          return (
            <Link
              key={s}
              href={href({ status: s, page: undefined })}
              className={`shrink-0 rounded-full border px-3.5 py-1.5 text-[12.5px] font-medium transition-all ${
                view.status === s
                  ? "border-[#1F5C50] bg-[#1F5C50] text-white"
                  : "border-[#E8E4DB] bg-white text-[#4A4742] hover:border-[#1F5C50]"
              }`}
            >
              {STATUS_META[s].label} <span className="ml-1 opacity-70">{c}</span>
            </Link>
          );
        })}
      </div>

      <Card bodyClassName="p-0">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-[13px]">
            <thead className="bg-[#FAF9F6] text-[11px] uppercase tracking-wider text-[#8C8479]">
              <tr>
                <th className="px-5 py-3 font-semibold">Reference</th>
                <th className="px-5 py-3 font-semibold">Client</th>
                <th className="px-5 py-3 font-semibold">Category</th>
                <th className="px-5 py-3 font-semibold">Priority</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 font-semibold">Received</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0ECE4]">
              {view.items.map((e) => (
                <tr key={e.id} className="group transition-colors hover:bg-[#FAF9F6]">
                  <td className="px-5 py-3.5">
                    <Link href={`/admin/enquiries/${e.id}`} className="font-mono text-[12.5px] font-semibold text-[#1F5C50] group-hover:underline">
                      {e.reference}
                    </Link>
                  </td>
                  <td className="px-5 py-3.5">
                    <Link href={`/admin/enquiries/${e.id}`} className="block">
                      <p className="flex items-center gap-1.5 font-semibold">
                        {e.fullName}
                        {e.unreadCount > 0 && (
                          <span className="inline-flex items-center gap-0.5 rounded-full bg-[#F05A22] px-1.5 py-0.5 text-[10px] font-bold text-white">
                            <MessageCircle className="h-3 w-3" /> {e.unreadCount}
                          </span>
                        )}
                      </p>
                      <p className="text-[11.5px] text-[#8C8479]">{e.phone}</p>
                    </Link>
                  </td>
                  <td className="max-w-[260px] lg:max-w-[340px] px-5 py-3.5">
                    <p className="truncate">{e.category}</p>
                    <p className="truncate text-[11.5px] text-[#8C8479]">{e.description}</p>
                  </td>
                  <td className="px-5 py-3.5">
                    <PriorityBadge priority={e.priority} />
                  </td>
                  <td className="px-5 py-3.5">
                    <StatusBadge status={e.status} />
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5 text-[12px] text-[#6B655B]">{formatDate(e.createdAt)}</td>
                </tr>
              ))}
              {view.items.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-14 text-center text-[13px] text-[#8C8479]">
                    No requests match this filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {pages > 1 && (
        <div className="flex items-center justify-center gap-2">
          {view.page > 1 && (
            <Link href={href({ page: String(view.page - 1) })} className="rounded-full bg-white px-4 py-1.5 text-[12.5px] ring-1 ring-[#E8E4DB] hover:ring-[#1F5C50]">
              ← Previous
            </Link>
          )}
          <span className="text-[12.5px] text-[#6B655B]">
            Page {view.page} of {pages}
          </span>
          {view.page < pages && (
            <Link href={href({ page: String(view.page + 1) })} className="rounded-full bg-white px-4 py-1.5 text-[12.5px] ring-1 ring-[#E8E4DB] hover:ring-[#1F5C50]">
              Next →
            </Link>
          )}
        </div>
      )}
    </div>
  );
}

export interface PaymentListRow {
  id: string;
  amount: number;
  status: string;
  razorpayOrderId: string;
  razorpayPaymentId: string | null;
  createdAt: string;
  paidAt: string | null;
  enquiry: { id: string; reference: string; fullName: string };
}

export function AdminPaymentsClient({
  initial,
}: {
  initial: { payments: PaymentListRow[]; paidCount: number; paidAmount: number };
}) {
  const { enquiries } = useAdminDemoState();

  const view = useMemo(() => {
    if (!enquiries) return initial;
    const payments: PaymentListRow[] = enquiries
      .flatMap((e) =>
        e.payments.map((p) => ({
          id: p.id,
          amount: p.amount,
          status: p.status,
          razorpayOrderId: p.razorpayOrderId,
          razorpayPaymentId: p.razorpayPaymentId,
          createdAt: p.createdAt,
          paidAt: p.paidAt,
          enquiry: { id: e.id, reference: e.reference, fullName: e.fullName },
        })),
      )
      .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));

    const paid = payments.filter((p) => p.status === "PAID");
    return {
      payments,
      paidCount: paid.length,
      paidAmount: paid.reduce((sum, p) => sum + p.amount, 0),
    };
  }, [enquiries, initial]);

  return (
    <div className="mx-auto max-w-[1300px] space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-serif text-3xl font-medium tracking-tight">Payments</h1>
          <p className="mt-1 text-[13px] text-[#6B655B]">CASE SUNO platform fees (lawyer fees are not collected here).</p>
        </div>
        <div className="rounded-2xl bg-gradient-to-br from-[#1F5C50] to-[#174A41] px-5 py-3 text-white">
          <p className="text-[11.5px] text-white/75">{view.paidCount} paid</p>
          <p className="text-xl font-semibold tabular-nums">{formatINR(view.paidAmount)}</p>
        </div>
      </div>

      <Card bodyClassName="p-0">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-[13px]">
            <thead className="bg-[#FAF9F6] text-[11px] uppercase tracking-wider text-[#8C8479]">
              <tr>
                <th className="px-5 py-3 font-semibold">Request</th>
                <th className="px-5 py-3 font-semibold">Amount</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 font-semibold">Razorpay IDs</th>
                <th className="px-5 py-3 font-semibold">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0ECE4]">
              {view.payments.map((p) => (
                <tr key={p.id} className="hover:bg-[#FAF9F6]">
                  <td className="px-5 py-3">
                    <Link href={`/admin/enquiries/${p.enquiry.id}`} className="font-mono text-[12.5px] font-semibold text-[#1F5C50] hover:underline">
                      {p.enquiry.reference}
                    </Link>
                    <p className="text-[11.5px] text-[#8C8479]">{p.enquiry.fullName}</p>
                  </td>
                  <td className="px-5 py-3 font-semibold tabular-nums">{formatINR(p.amount)}</td>
                  <td className="px-5 py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11.5px] font-semibold ring-1 ring-inset ${
                        p.status === "PAID"
                          ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
                          : p.status === "FAILED"
                            ? "bg-rose-50 text-rose-700 ring-rose-200"
                            : "bg-stone-100 text-stone-600 ring-stone-200"
                      }`}
                    >
                      {p.status === "CREATED" ? "Pending" : p.status === "PAID" ? "Paid" : "Failed"}
                    </span>
                  </td>
                  <td className="px-5 py-3 font-mono text-[11px] text-[#6B655B]">
                    <p>{p.razorpayOrderId}</p>
                    {p.razorpayPaymentId && <p>{p.razorpayPaymentId}</p>}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3 text-[12px] text-[#6B655B]">{formatDate(p.paidAt ?? p.createdAt)}</td>
                </tr>
              ))}
              {view.payments.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-5 py-14 text-center text-[13px] text-[#8C8479]">
                    No payments yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
