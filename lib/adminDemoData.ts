/**
 * STATIC DEMO DATA STORE FOR ADMIN PANEL (frontend-only demo, no database required).
 *
 * Replace these functions with real Prisma / backend API queries when a
 * production database is connected.
 */
import {
  PRIORITY_META,
  STATUS_META,
  STATUSES,
  formatINR,
  type Handling,
  type Priority,
  type Status,
} from "./status";

export interface DemoMessage {
  id: string;
  sender: "CLIENT" | "ADMIN";
  body: string;
  readByAdmin: boolean;
  createdAt: Date;
}

export interface DemoNote {
  id: string;
  body: string;
  createdAt: Date;
}

export interface DemoEvent {
  id: string;
  type: string;
  detail: string | null;
  createdAt: Date;
}

export interface DemoPayment {
  id: string;
  enquiryId: string;
  amount: number; // paise
  status: "CREATED" | "PAID" | "FAILED";
  razorpayOrderId: string;
  razorpayPaymentId: string | null;
  createdAt: Date;
  paidAt: Date | null;
}

export interface DemoEnquiry {
  id: string;
  reference: string;
  accessToken: string;
  category: string;
  description: string;
  fullName: string;
  phone: string;
  email: string | null;
  city: string | null;
  language: string;
  status: Status;
  priority: Priority;
  handling: Handling;
  feeAmount: number | null;
  feeNote: string | null;
  lawyerId: string | null;
  shareLawyerWithClient: boolean;
  createdAt: Date;
  messages: DemoMessage[];
  notes: DemoNote[];
  events: DemoEvent[];
  payments: DemoPayment[];
}

export interface DemoLawyer {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  specialization: string;
  city: string | null;
  active: boolean;
}

interface AdminDemoState {
  enquiries: DemoEnquiry[];
  lawyers: DemoLawyer[];
}

const daysAgo = (days: number, hourOffset = 0) =>
  new Date(Date.now() - days * 86_400_000 - hourOffset * 3_600_000);

export function createInitialDemoState(): AdminDemoState {
  const lawyers: DemoLawyer[] = [
    {
      id: "demo-lawyer-1",
      name: "Adv. Meera Joshi",
      phone: "9810000001",
      email: "meera.joshi@example.in",
      specialization: "Civil, Labour & Service",
      city: "Ahmedabad",
      active: true,
    },
    {
      id: "demo-lawyer-2",
      name: "Adv. Rajeev V. Joshi",
      phone: "9442716243",
      email: "rajeev@gmail.com",
      specialization: "Criminal & High Court",
      city: "Ahmedabad",
      active: true,
    },
    {
      id: "demo-lawyer-3",
      name: "Adv. Snehal Desai",
      phone: "9825011223",
      email: "snehal.desai@example.in",
      specialization: "Property & RERA",
      city: "Surat",
      active: true,
    },
    {
      id: "demo-lawyer-4",
      name: "Adv. Harshad Patel",
      phone: "9898122334",
      email: "harshad.patel@example.in",
      specialization: "Family & Consumer",
      city: "Vadodara",
      active: false,
    },
  ];

  const enquiries: DemoEnquiry[] = [
    {
      id: "demo-enq-1",
      reference: "CS-2026-E860D6",
      accessToken: "demo-token-e860d6",
      category: "Property & Land",
      description: "Need guidance on ancestral agricultural land mutation (7/12 extract) and family partition deed in Surat district.",
      fullName: "Krishna Mistari",
      phone: "9275636790",
      email: "krishna.mistari@example.in",
      city: "Surat",
      language: "gu",
      status: "PAID",
      priority: "NORMAL",
      handling: "LAWYER",
      feeAmount: 49900,
      feeNote: "Initial consultation & 7/12 document review",
      lawyerId: "demo-lawyer-3",
      shareLawyerWithClient: true,
      createdAt: daysAgo(1, 3),
      messages: [
        {
          id: "demo-msg-1",
          sender: "ADMIN",
          body: "Namaste! We have reviewed your request and assigned Adv. Snehal Desai for your Surat property consultation.",
          readByAdmin: true,
          createdAt: daysAgo(1, 2),
        },
        {
          id: "demo-msg-2",
          sender: "CLIENT",
          body: "Thank you, I have uploaded the latest 7/12 extract copy. When can we schedule the call?",
          readByAdmin: false,
          createdAt: daysAgo(0, 4),
        },
      ],
      notes: [
        {
          id: "demo-note-1",
          body: "Client speaks Gujarati; prefers afternoon call between 3–5 PM.",
          createdAt: daysAgo(1, 2),
        },
      ],
      events: [
        { id: "demo-ev-1", type: "CREATED", detail: null, createdAt: daysAgo(1, 3) },
        { id: "demo-ev-2", type: "PAYMENT_REQUESTED", detail: "₹499", createdAt: daysAgo(1, 2) },
        { id: "demo-ev-3", type: "PAYMENT_RECEIVED", detail: "₹499", createdAt: daysAgo(1, 1) },
        { id: "demo-ev-4", type: "LAWYER_ASSIGNED", detail: "Adv. Snehal Desai (Property & RERA)", createdAt: daysAgo(0, 12) },
      ],
      payments: [
        {
          id: "demo-pay-1",
          enquiryId: "demo-enq-1",
          amount: 49900,
          status: "PAID",
          razorpayOrderId: "order_DemoSurat860D6",
          razorpayPaymentId: "pay_DemoSurat860D6",
          createdAt: daysAgo(1, 2),
          paidAt: daysAgo(1, 1),
        },
      ],
    },
    {
      id: "demo-enq-2",
      reference: "CS-2026-CBA578",
      accessToken: "demo-token-cba578",
      category: "Bank, Loan, Money & Recovery",
      description: "Cheque bounce notice under Section 138 NI Act received for business invoice dispute in Ahmedabad.",
      fullName: "SKAD Group",
      phone: "9427162414",
      email: "legal@skadgroup.example.in",
      city: "Ahmedabad",
      language: "en",
      status: "PAID",
      priority: "HIGH",
      handling: "IN_HOUSE",
      feeAmount: 99900,
      feeNote: "Notice drafting & Section 138 reply review",
      lawyerId: "demo-lawyer-1",
      shareLawyerWithClient: false,
      createdAt: daysAgo(2, 5),
      messages: [
        {
          id: "demo-msg-3",
          sender: "CLIENT",
          body: "Please confirm the deadline to reply to the statutory notice.",
          readByAdmin: false,
          createdAt: daysAgo(0, 6),
        },
      ],
      notes: [
        {
          id: "demo-note-2",
          body: "15-day statutory window closes next Tuesday. Prioritize reply draft.",
          createdAt: daysAgo(2, 3),
        },
      ],
      events: [
        { id: "demo-ev-5", type: "CREATED", detail: null, createdAt: daysAgo(2, 5) },
        { id: "demo-ev-6", type: "PAYMENT_RECEIVED", detail: "₹999", createdAt: daysAgo(2, 2) },
      ],
      payments: [
        {
          id: "demo-pay-2",
          enquiryId: "demo-enq-2",
          amount: 99900,
          status: "PAID",
          razorpayOrderId: "order_DemoAhdCBA578",
          razorpayPaymentId: "pay_DemoAhdCBA578",
          createdAt: daysAgo(2, 4),
          paidAt: daysAgo(2, 2),
        },
      ],
    },
    {
      id: "demo-enq-3",
      reference: "CS-2026-A19F02",
      accessToken: "demo-token-a19f02",
      category: "Family Matters",
      description: "Mutual consent divorce procedure and child custody agreement query in Vadodara Family Court.",
      fullName: "Nidhi Shah",
      phone: "9879012345",
      email: null,
      city: "Vadodara",
      language: "en",
      status: "NEW",
      priority: "NORMAL",
      handling: "UNDECIDED",
      feeAmount: null,
      feeNote: null,
      lawyerId: null,
      shareLawyerWithClient: false,
      createdAt: daysAgo(0, 5),
      messages: [],
      notes: [],
      events: [{ id: "demo-ev-7", type: "CREATED", detail: null, createdAt: daysAgo(0, 5) }],
      payments: [],
    },
    {
      id: "demo-enq-4",
      reference: "CS-2026-F441B9",
      accessToken: "demo-token-f441b9",
      category: "Police, FIR & Criminal",
      description: "Urgent anticipatory bail consultation regarding commercial partnership FIR in Rajkot.",
      fullName: "Pravinbhai Jadeja",
      phone: "9824255667",
      email: "pravin.jadeja@example.in",
      city: "Rajkot",
      language: "gu",
      status: "AWAITING_PAYMENT",
      priority: "URGENT",
      handling: "LAWYER",
      feeAmount: 149900,
      feeNote: "Urgent High Court / Sessions bail consultation",
      lawyerId: "demo-lawyer-2",
      shareLawyerWithClient: true,
      createdAt: daysAgo(3, 1),
      messages: [
        {
          id: "demo-msg-4",
          sender: "ADMIN",
          body: "We have assigned your urgent query for review. Please complete the ₹1,499 platform fee to unlock the call.",
          readByAdmin: true,
          createdAt: daysAgo(3, 0),
        },
      ],
      notes: [],
      events: [
        { id: "demo-ev-8", type: "CREATED", detail: null, createdAt: daysAgo(3, 1) },
        { id: "demo-ev-9", type: "PAYMENT_REQUESTED", detail: "₹1,499", createdAt: daysAgo(3, 0) },
      ],
      payments: [
        {
          id: "demo-pay-3",
          enquiryId: "demo-enq-4",
          amount: 149900,
          status: "CREATED",
          razorpayOrderId: "order_DemoRajkotF441",
          razorpayPaymentId: null,
          createdAt: daysAgo(3, 0),
          paidAt: null,
        },
      ],
    },
    {
      id: "demo-enq-5",
      reference: "CS-2026-D72C11",
      accessToken: "demo-token-d72c11",
      category: "Consumer & Insurance",
      description: "Health insurance claim rejected citing pre-existing condition despite 4-year continuous policy in Gandhinagar.",
      fullName: "Bhavesh Solanki",
      phone: "9725088991",
      email: "bhavesh.s@example.in",
      city: "Gandhinagar",
      language: "hi",
      status: "IN_REVIEW",
      priority: "NORMAL",
      handling: "IN_HOUSE",
      feeAmount: null,
      feeNote: null,
      lawyerId: null,
      shareLawyerWithClient: false,
      createdAt: daysAgo(5, 2),
      messages: [],
      notes: [],
      events: [{ id: "demo-ev-10", type: "CREATED", detail: null, createdAt: daysAgo(5, 2) }],
      payments: [],
    },
    {
      id: "demo-enq-6",
      reference: "CS-2026-903E44",
      accessToken: "demo-token-903e44",
      category: "Business & Commercial Matters",
      description: "Vendor supply agreement vetting and arbitration clause review for Bhavnagar manufacturing unit.",
      fullName: "Kiranbhai Mehta",
      phone: "9909911445",
      email: "kiran@mehtaind.example.in",
      city: "Bhavnagar",
      language: "en",
      status: "FORWARDED",
      priority: "NORMAL",
      handling: "LAWYER",
      feeAmount: 79900,
      feeNote: "Contract review platform fee",
      lawyerId: "demo-lawyer-1",
      shareLawyerWithClient: true,
      createdAt: daysAgo(7, 4),
      messages: [],
      notes: [],
      events: [
        { id: "demo-ev-11", type: "CREATED", detail: null, createdAt: daysAgo(7, 4) },
        { id: "demo-ev-12", type: "PAYMENT_RECEIVED", detail: "₹799", createdAt: daysAgo(7, 2) },
        { id: "demo-ev-13", type: "LAWYER_ASSIGNED", detail: "Adv. Meera Joshi (Civil, Labour & Service)", createdAt: daysAgo(6, 5) },
      ],
      payments: [
        {
          id: "demo-pay-4",
          enquiryId: "demo-enq-6",
          amount: 79900,
          status: "PAID",
          razorpayOrderId: "order_DemoBhav903E44",
          razorpayPaymentId: "pay_DemoBhav903E44",
          createdAt: daysAgo(7, 3),
          paidAt: daysAgo(7, 2),
        },
      ],
    },
    {
      id: "demo-enq-7",
      reference: "CS-2026-71B820",
      accessToken: "demo-token-71b820",
      category: "Documents & Government Services",
      description: "Guidance on correcting name mismatch across Aadhaar, PAN, and Gujarat property index-2.",
      fullName: "Rameshbhai Patel",
      phone: "9825577880",
      email: null,
      city: "Anand",
      language: "gu",
      status: "RESOLVED",
      priority: "LOW",
      handling: "IN_HOUSE",
      feeAmount: 29900,
      feeNote: "Affidavit & gazette checklist",
      lawyerId: null,
      shareLawyerWithClient: false,
      createdAt: daysAgo(10, 6),
      messages: [],
      notes: [],
      events: [
        { id: "demo-ev-14", type: "CREATED", detail: null, createdAt: daysAgo(10, 6) },
        { id: "demo-ev-15", type: "PAYMENT_RECEIVED", detail: "₹299", createdAt: daysAgo(10, 3) },
      ],
      payments: [
        {
          id: "demo-pay-5",
          enquiryId: "demo-enq-7",
          amount: 29900,
          status: "PAID",
          razorpayOrderId: "order_DemoAnand71B820",
          razorpayPaymentId: "pay_DemoAnand71B820",
          createdAt: daysAgo(10, 4),
          paidAt: daysAgo(10, 3),
        },
      ],
    },
  ];

  return { enquiries, lawyers };
}

const g = globalThis as unknown as { __csAdminDemoState?: AdminDemoState };
function getState(): AdminDemoState {
  if (!g.__csAdminDemoState) g.__csAdminDemoState = createInitialDemoState();
  return g.__csAdminDemoState;
}

const dayKey = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });

export function getDemoUnreadCount(): number {
  return getState().enquiries.reduce(
    (sum, e) => sum + e.messages.filter((m) => m.sender === "CLIENT" && !m.readByAdmin).length,
    0,
  );
}

export function getDemoDashboardData() {
  const { enquiries } = getState();
  const since = new Date(Date.now() - 13 * 86_400_000);
  since.setHours(0, 0, 0, 0);

  const byStatusMap = new Map<Status, number>();
  for (const s of STATUSES) byStatusMap.set(s, 0);
  for (const e of enquiries) {
    byStatusMap.set(e.status, (byStatusMap.get(e.status) ?? 0) + 1);
  }

  const byCategoryMap = new Map<string, number>();
  for (const e of enquiries) {
    byCategoryMap.set(e.category, (byCategoryMap.get(e.category) ?? 0) + 1);
  }
  const byCategory = Array.from(byCategoryMap.entries())
    .map(([category, count]) => ({ category, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  const revenueAmount = enquiries
    .flatMap((e) => e.payments)
    .filter((p) => p.status === "PAID")
    .reduce((sum, p) => sum + p.amount, 0);

  const recent = [...enquiries].sort((a, b) => +b.createdAt - +a.createdAt).slice(0, 6);

  const days = Array.from({ length: 14 }, (_, i) => {
    const d = new Date(since.getTime() + i * 86_400_000);
    return {
      key: dayKey(d),
      label: d.toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" }),
      count: 0,
    };
  });
  for (const e of enquiries) {
    if (e.createdAt >= since) {
      const k = dayKey(e.createdAt);
      const day = days.find((d) => d.key === k);
      if (day) day.count++;
    }
  }

  const paidCount = enquiries.filter((e) => e.payments.some((p) => p.status === "PAID")).length;
  const requestedCount = enquiries.filter((e) => e.feeAmount !== null).length;

  return {
    total: enquiries.length,
    statusCount: (s: Status) => byStatusMap.get(s) ?? 0,
    byCategory,
    revenueAmount,
    recent,
    days,
    unread: getDemoUnreadCount(),
    paidCount,
    requestedCount,
  };
}

export function listDemoEnquiries(opts: { status?: Status; q?: string; page?: number; pageSize?: number }) {
  const { status, q = "", page = 1, pageSize = 20 } = opts;
  const query = q.trim().toLowerCase();

  const searchFiltered = getState().enquiries.filter((e) => {
    if (!query) return true;
    return (
      e.reference.toLowerCase().includes(query) ||
      e.fullName.toLowerCase().includes(query) ||
      e.phone.toLowerCase().includes(query) ||
      e.category.toLowerCase().includes(query) ||
      e.description.toLowerCase().includes(query)
    );
  });

  const statusCounts: Record<Status, number> = Object.fromEntries(STATUSES.map((s) => [s, 0])) as Record<Status, number>;
  for (const e of searchFiltered) {
    statusCounts[e.status] = (statusCounts[e.status] ?? 0) + 1;
  }

  const filtered = (status ? searchFiltered.filter((e) => e.status === status) : searchFiltered).sort(
    (a, b) => +b.createdAt - +a.createdAt,
  );

  const count = filtered.length;
  const items = filtered.slice((page - 1) * pageSize, page * pageSize).map((e) => ({
    ...e,
    unreadCount: e.messages.filter((m) => m.sender === "CLIENT" && !m.readByAdmin).length,
  }));

  return {
    items,
    count,
    statusCounts,
    totalAll: searchFiltered.length,
  };
}

export function getDemoEnquiry(id: string): DemoEnquiry | null {
  return getState().enquiries.find((e) => e.id === id) ?? null;
}

export function markDemoEnquiryRead(id: string) {
  const e = getDemoEnquiry(id);
  if (!e) return;
  for (const m of e.messages) {
    if (m.sender === "CLIENT" && !m.readByAdmin) m.readByAdmin = true;
  }
}

export function listDemoLawyers(opts?: { activeOrId?: string | null }) {
  const { enquiries, lawyers } = getState();
  const filtered = opts?.activeOrId
    ? lawyers.filter((l) => l.active || l.id === opts.activeOrId)
    : opts
      ? lawyers.filter((l) => l.active)
      : lawyers;

  return [...filtered]
    .sort((a, b) => Number(b.active) - Number(a.active) || a.name.localeCompare(b.name))
    .map((l) => ({
      ...l,
      cases: enquiries.filter((e) => e.lawyerId === l.id).length,
    }));
}

export function listDemoPayments() {
  const { enquiries } = getState();
  const payments = enquiries
    .flatMap((e) =>
      e.payments.map((p) => ({
        ...p,
        enquiry: { id: e.id, reference: e.reference, fullName: e.fullName },
      })),
    )
    .sort((a, b) => +b.createdAt - +a.createdAt);

  const paid = payments.filter((p) => p.status === "PAID");
  return {
    payments,
    paidCount: paid.length,
    paidAmount: paid.reduce((sum, p) => sum + p.amount, 0),
  };
}

/* ---------------- Demo API mutations ---------------- */
export function updateDemoEnquiry(
  id: string,
  d: {
    status?: Status;
    priority?: Priority;
    handling?: Handling;
    lawyerId?: string | null;
    shareLawyerWithClient?: boolean;
  },
): { ok: true } | { ok: false; status: number; error: string } {
  const e = getDemoEnquiry(id);
  if (!e) return { ok: false, status: 404, error: "Request not found" };

  const sLabel = (s: string) => STATUS_META[s as Status]?.label ?? s;
  const pLabel = (p: string) => PRIORITY_META[p as Priority]?.label ?? p;
  const hLabel = (h: string) => (h === "IN_HOUSE" ? "Managed in-house" : h === "LAWYER" ? "Forward to lawyer" : "Undecided");
  const now = new Date();

  if (d.status && d.status !== e.status) {
    e.events.unshift({ id: `demo-ev-${Date.now()}-1`, type: "STATUS_CHANGED", detail: `${sLabel(e.status)} → ${sLabel(d.status)}`, createdAt: now });
    e.status = d.status;
  }
  if (d.priority && d.priority !== e.priority) {
    e.events.unshift({ id: `demo-ev-${Date.now()}-2`, type: "PRIORITY_CHANGED", detail: `${pLabel(e.priority)} → ${pLabel(d.priority)}`, createdAt: now });
    e.priority = d.priority;
  }
  if (d.handling && d.handling !== e.handling) {
    e.events.unshift({ id: `demo-ev-${Date.now()}-3`, type: "HANDLING_CHANGED", detail: hLabel(d.handling), createdAt: now });
    e.handling = d.handling;
  }
  if (d.lawyerId !== undefined && d.lawyerId !== e.lawyerId) {
    if (d.lawyerId) {
      const lawyer = getState().lawyers.find((l) => l.id === d.lawyerId);
      if (!lawyer) return { ok: false, status: 400, error: "Lawyer not found" };
      e.lawyerId = lawyer.id;
      e.events.unshift({ id: `demo-ev-${Date.now()}-4`, type: "LAWYER_ASSIGNED", detail: `${lawyer.name} (${lawyer.specialization})`, createdAt: now });
    } else {
      e.lawyerId = null;
      e.events.unshift({ id: `demo-ev-${Date.now()}-4`, type: "LAWYER_REMOVED", detail: null, createdAt: now });
    }
  }
  if (d.shareLawyerWithClient !== undefined && d.shareLawyerWithClient !== e.shareLawyerWithClient) {
    e.shareLawyerWithClient = d.shareLawyerWithClient;
    e.events.unshift({
      id: `demo-ev-${Date.now()}-5`,
      type: "SHARE_CHANGED",
      detail: d.shareLawyerWithClient ? "Visible to client" : "Hidden from client",
      createdAt: now,
    });
  }
  return { ok: true };
}

export function addDemoEnquiryMessage(id: string, body: string): boolean {
  const e = getDemoEnquiry(id);
  if (!e) return false;
  const now = new Date();
  e.messages.push({ id: `demo-msg-${Date.now()}`, sender: "ADMIN", body, readByAdmin: true, createdAt: now });
  e.events.unshift({ id: `demo-ev-${Date.now()}-m`, type: "ADMIN_REPLY", detail: null, createdAt: now });
  if (e.status === "NEW") {
    e.status = "IN_REVIEW";
    e.events.unshift({ id: `demo-ev-${Date.now()}-s`, type: "STATUS_CHANGED", detail: "New → In review", createdAt: now });
  }
  return true;
}

export function addDemoEnquiryNote(id: string, body: string): boolean {
  const e = getDemoEnquiry(id);
  if (!e) return false;
  const now = new Date();
  e.notes.unshift({ id: `demo-note-${Date.now()}`, body, createdAt: now });
  e.events.unshift({ id: `demo-ev-${Date.now()}-n`, type: "NOTE_ADDED", detail: null, createdAt: now });
  return true;
}

export function requestDemoPayment(
  id: string,
  input: { amountRupees: number; note?: string; message: string },
): { ok: true } | { ok: false; status: number; error: string } {
  const e = getDemoEnquiry(id);
  if (!e) return { ok: false, status: 404, error: "Request not found" };
  if (e.payments.some((p) => p.status === "PAID")) {
    return { ok: false, status: 409, error: "The platform fee has already been paid for this request." };
  }
  const amount = Math.round(input.amountRupees * 100);
  const now = new Date();
  e.feeAmount = amount;
  e.feeNote = input.note || null;
  e.status = "AWAITING_PAYMENT";
  e.messages.push({ id: `demo-msg-${Date.now()}`, sender: "ADMIN", body: input.message, readByAdmin: true, createdAt: now });
  e.events.unshift({ id: `demo-ev-${Date.now()}-p`, type: "PAYMENT_REQUESTED", detail: formatINR(amount), createdAt: now });
  return { ok: true };
}

export function createDemoLawyer(data: {
  name: string;
  phone: string;
  email?: string;
  specialization: string;
  city?: string;
}): string {
  const id = `demo-lawyer-${Date.now()}`;
  getState().lawyers.push({
    id,
    name: data.name,
    phone: data.phone,
    email: data.email || null,
    specialization: data.specialization,
    city: data.city || null,
    active: true,
  });
  return id;
}

export function updateDemoLawyer(
  id: string,
  patch: Partial<{ active: boolean; name: string; phone: string; email: string | null; specialization: string; city: string | null }>,
): boolean {
  const lawyer = getState().lawyers.find((l) => l.id === id);
  if (!lawyer) return false;
  Object.assign(lawyer, patch);
  return true;
}

export function deleteDemoLawyer(id: string): boolean {
  const state = getState();
  const idx = state.lawyers.findIndex((l) => l.id === id);
  if (idx === -1) return false;
  state.lawyers.splice(idx, 1);
  for (const e of state.enquiries) {
    if (e.lawyerId === id) e.lawyerId = null;
  }
  return true;
}
