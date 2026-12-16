"use client";

import { useEffect, useState } from "react";
import {
  createInitialDemoState,
  type DemoEnquiry,
  type DemoLawyer,
} from "./adminDemoData";
import {
  PRIORITY_META,
  STATUS_META,
  formatINR,
  type Handling,
  type Priority,
  type Status,
} from "./status";

export interface SerializedDemoMessage {
  id: string;
  sender: "CLIENT" | "ADMIN";
  body: string;
  readByAdmin: boolean;
  createdAt: string;
}

export interface SerializedDemoNote {
  id: string;
  body: string;
  createdAt: string;
}

export interface SerializedDemoEvent {
  id: string;
  type: string;
  detail: string | null;
  createdAt: string;
}

export interface SerializedDemoPayment {
  id: string;
  enquiryId: string;
  amount: number;
  status: "CREATED" | "PAID" | "FAILED";
  razorpayOrderId: string;
  razorpayPaymentId: string | null;
  createdAt: string;
  paidAt: string | null;
}

export interface SerializedDemoEnquiry {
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
  createdAt: string;
  messages: SerializedDemoMessage[];
  notes: SerializedDemoNote[];
  events: SerializedDemoEvent[];
  payments: SerializedDemoPayment[];
}

export interface AdminDemoSnapshot {
  enquiries: SerializedDemoEnquiry[];
  lawyers: DemoLawyer[];
}

export const ADMIN_DEMO_STORAGE_KEY = "cs_admin_demo_v1";
const EVENT = "cs-admin-demo-changed";

const isBrowser = () => typeof window !== "undefined";

function serializeEnquiry(e: DemoEnquiry): SerializedDemoEnquiry {
  return {
    ...e,
    createdAt: e.createdAt.toISOString(),
    messages: e.messages.map((m) => ({ ...m, createdAt: m.createdAt.toISOString() })),
    notes: e.notes.map((n) => ({ ...n, createdAt: n.createdAt.toISOString() })),
    events: e.events.map((ev) => ({ ...ev, createdAt: ev.createdAt.toISOString() })),
    payments: e.payments.map((p) => ({
      ...p,
      createdAt: p.createdAt.toISOString(),
      paidAt: p.paidAt ? p.paidAt.toISOString() : null,
    })),
  };
}

function getSeedSnapshot(): AdminDemoSnapshot {
  const init = createInitialDemoState();
  return {
    enquiries: init.enquiries.map(serializeEnquiry),
    lawyers: init.lawyers,
  };
}

export function readAdminDemoSnapshot(): AdminDemoSnapshot {
  if (!isBrowser()) return getSeedSnapshot();
  try {
    const raw = localStorage.getItem(ADMIN_DEMO_STORAGE_KEY);
    if (!raw) {
      const seed = getSeedSnapshot();
      localStorage.setItem(ADMIN_DEMO_STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw) as Partial<AdminDemoSnapshot>;
    if (!Array.isArray(parsed.enquiries) || !Array.isArray(parsed.lawyers)) {
      const seed = getSeedSnapshot();
      localStorage.setItem(ADMIN_DEMO_STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    return { enquiries: parsed.enquiries, lawyers: parsed.lawyers };
  } catch {
    return getSeedSnapshot();
  }
}

function writeAdminDemoSnapshot(next: AdminDemoSnapshot) {
  if (!isBrowser()) return;
  try {
    localStorage.setItem(ADMIN_DEMO_STORAGE_KEY, JSON.stringify(next));
  } catch {
    /* ignore quota errors */
  }
  window.dispatchEvent(new Event(EVENT));
}

export function subscribeAdminDemo(cb: () => void): () => void {
  if (!isBrowser()) return () => {};
  const onStorage = (e: StorageEvent) => {
    if (e.key === ADMIN_DEMO_STORAGE_KEY || e.key === null) cb();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(EVENT, cb);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(EVENT, cb);
  };
}

export function useAdminDemoState() {
  const [snapshot, setSnapshot] = useState<AdminDemoSnapshot | null>(null);

  useEffect(() => {
    const load = () => setSnapshot(readAdminDemoSnapshot());
    load();
    return subscribeAdminDemo(load);
  }, []);

  const unreadCount = snapshot
    ? snapshot.enquiries.reduce(
        (sum, e) => sum + e.messages.filter((m) => m.sender === "CLIENT" && !m.readByAdmin).length,
        0,
      )
    : null;

  return {
    snapshot,
    enquiries: snapshot?.enquiries ?? null,
    lawyers: snapshot?.lawyers ?? null,
    unreadCount,
    ready: snapshot !== null,
  };
}

/* ---------------- Client-side persistent mutations ---------------- */
export function clientCreateLawyer(input: {
  id: string;
  name: string;
  phone: string;
  email?: string;
  specialization: string;
  city?: string;
}) {
  const s = readAdminDemoSnapshot();
  const nextLawyer: DemoLawyer = {
    id: input.id,
    name: input.name.trim(),
    phone: input.phone.trim(),
    email: input.email?.trim() || null,
    specialization: input.specialization.trim(),
    city: input.city?.trim() || null,
    active: true,
  };
  writeAdminDemoSnapshot({
    ...s,
    lawyers: [...s.lawyers, nextLawyer],
  });
}

export function clientUpdateLawyer(
  id: string,
  patch: Partial<{
    active: boolean;
    name: string;
    phone: string;
    email: string | null;
    specialization: string;
    city: string | null;
  }>,
) {
  const s = readAdminDemoSnapshot();
  const lawyers = s.lawyers.map((l) => (l.id === id ? { ...l, ...patch } : l));
  writeAdminDemoSnapshot({ ...s, lawyers });
}

export function clientDeleteLawyer(id: string) {
  const s = readAdminDemoSnapshot();
  const lawyers = s.lawyers.filter((l) => l.id !== id);
  const enquiries = s.enquiries.map((e) => (e.lawyerId === id ? { ...e, lawyerId: null } : e));
  writeAdminDemoSnapshot({ enquiries, lawyers });
}

export function clientMarkEnquiryRead(id: string) {
  const s = readAdminDemoSnapshot();
  let changed = false;
  const enquiries = s.enquiries.map((e) => {
    if (e.id !== id) return e;
    const hasUnread = e.messages.some((m) => m.sender === "CLIENT" && !m.readByAdmin);
    if (!hasUnread) return e;
    changed = true;
    return {
      ...e,
      messages: e.messages.map((m) => (m.sender === "CLIENT" ? { ...m, readByAdmin: true } : m)),
    };
  });
  if (changed) writeAdminDemoSnapshot({ ...s, enquiries });
}

export function clientUpdateEnquiry(
  id: string,
  d: {
    status?: Status;
    priority?: Priority;
    handling?: Handling;
    lawyerId?: string | null;
    shareLawyerWithClient?: boolean;
  },
) {
  const s = readAdminDemoSnapshot();
  const sLabel = (st: string) => STATUS_META[st as Status]?.label ?? st;
  const pLabel = (pr: string) => PRIORITY_META[pr as Priority]?.label ?? pr;
  const hLabel = (h: string) => (h === "IN_HOUSE" ? "Managed in-house" : h === "LAWYER" ? "Forward to lawyer" : "Undecided");
  const now = new Date().toISOString();

  const enquiries = s.enquiries.map((e) => {
    if (e.id !== id) return e;
    const next = { ...e, events: [...e.events] };
    if (d.status && d.status !== e.status) {
      next.events.unshift({
        id: `demo-ev-${Date.now()}-1`,
        type: "STATUS_CHANGED",
        detail: `${sLabel(e.status)} → ${sLabel(d.status)}`,
        createdAt: now,
      });
      next.status = d.status;
    }
    if (d.priority && d.priority !== e.priority) {
      next.events.unshift({
        id: `demo-ev-${Date.now()}-2`,
        type: "PRIORITY_CHANGED",
        detail: `${pLabel(e.priority)} → ${pLabel(d.priority)}`,
        createdAt: now,
      });
      next.priority = d.priority;
    }
    if (d.handling && d.handling !== e.handling) {
      next.events.unshift({
        id: `demo-ev-${Date.now()}-3`,
        type: "HANDLING_CHANGED",
        detail: hLabel(d.handling),
        createdAt: now,
      });
      next.handling = d.handling;
    }
    if (d.lawyerId !== undefined && d.lawyerId !== e.lawyerId) {
      if (d.lawyerId) {
        const lawyer = s.lawyers.find((l) => l.id === d.lawyerId);
        next.lawyerId = d.lawyerId;
        next.events.unshift({
          id: `demo-ev-${Date.now()}-4`,
          type: "LAWYER_ASSIGNED",
          detail: lawyer ? `${lawyer.name} (${lawyer.specialization})` : d.lawyerId,
          createdAt: now,
        });
      } else {
        next.lawyerId = null;
        next.events.unshift({ id: `demo-ev-${Date.now()}-4`, type: "LAWYER_REMOVED", detail: null, createdAt: now });
      }
    }
    if (d.shareLawyerWithClient !== undefined && d.shareLawyerWithClient !== e.shareLawyerWithClient) {
      next.shareLawyerWithClient = d.shareLawyerWithClient;
      next.events.unshift({
        id: `demo-ev-${Date.now()}-5`,
        type: "SHARE_CHANGED",
        detail: d.shareLawyerWithClient ? "Visible to client" : "Hidden from client",
        createdAt: now,
      });
    }
    return next;
  });

  writeAdminDemoSnapshot({ ...s, enquiries });
}

export function clientAddEnquiryMessage(id: string, body: string) {
  const s = readAdminDemoSnapshot();
  const now = new Date().toISOString();
  const enquiries = s.enquiries.map((e) => {
    if (e.id !== id) return e;
    const events = [
      { id: `demo-ev-${Date.now()}-m`, type: "ADMIN_REPLY", detail: null, createdAt: now },
      ...e.events,
    ];
    let status = e.status;
    if (e.status === "NEW") {
      status = "IN_REVIEW";
      events.unshift({ id: `demo-ev-${Date.now()}-s`, type: "STATUS_CHANGED", detail: "New → In review", createdAt: now });
    }
    return {
      ...e,
      status,
      messages: [
        ...e.messages,
        { id: `demo-msg-${Date.now()}`, sender: "ADMIN" as const, body, readByAdmin: true, createdAt: now },
      ],
      events,
    };
  });
  writeAdminDemoSnapshot({ ...s, enquiries });
}

export function clientAddEnquiryNote(id: string, body: string) {
  const s = readAdminDemoSnapshot();
  const now = new Date().toISOString();
  const enquiries = s.enquiries.map((e) => {
    if (e.id !== id) return e;
    return {
      ...e,
      notes: [{ id: `demo-note-${Date.now()}`, body, createdAt: now }, ...e.notes],
      events: [{ id: `demo-ev-${Date.now()}-n`, type: "NOTE_ADDED", detail: null, createdAt: now }, ...e.events],
    };
  });
  writeAdminDemoSnapshot({ ...s, enquiries });
}

export function clientRequestPayment(id: string, input: { amountRupees: number; note?: string; message: string }) {
  const s = readAdminDemoSnapshot();
  const now = new Date().toISOString();
  const amount = Math.round(input.amountRupees * 100);
  const enquiries = s.enquiries.map((e) => {
    if (e.id !== id) return e;
    return {
      ...e,
      feeAmount: amount,
      feeNote: input.note || null,
      status: "AWAITING_PAYMENT" as Status,
      messages: [
        ...e.messages,
        { id: `demo-msg-${Date.now()}`, sender: "ADMIN" as const, body: input.message, readByAdmin: true, createdAt: now },
      ],
      events: [
        { id: `demo-ev-${Date.now()}-p`, type: "PAYMENT_REQUESTED", detail: formatINR(amount), createdAt: now },
        ...e.events,
      ],
      payments: [
        {
          id: `demo-pay-${Date.now()}`,
          enquiryId: e.id,
          amount,
          status: "CREATED" as const,
          razorpayOrderId: `order_Demo${Date.now().toString().slice(-6)}`,
          razorpayPaymentId: null,
          createdAt: now,
          paidAt: null,
        },
        ...e.payments,
      ],
    };
  });
  writeAdminDemoSnapshot({ ...s, enquiries });
}

export function clientMarkDemoPaymentPaid(id: string) {
  const s = readAdminDemoSnapshot();
  const now = new Date().toISOString();
  const enquiries = s.enquiries.map((e) => {
    if (e.id !== id) return e;
    const amount = e.feeAmount ?? 49900;
    const hasPending = e.payments.some((p) => p.status === "CREATED");
    const payments = hasPending
      ? e.payments.map((p) =>
          p.status === "CREATED"
            ? {
                ...p,
                status: "PAID" as const,
                razorpayPaymentId: p.razorpayPaymentId ?? `pay_Demo${Date.now().toString().slice(-6)}`,
                paidAt: now,
              }
            : p,
        )
      : [
          {
            id: `demo-pay-${Date.now()}`,
            enquiryId: e.id,
            amount,
            status: "PAID" as const,
            razorpayOrderId: `order_Demo${Date.now().toString().slice(-6)}`,
            razorpayPaymentId: `pay_Demo${Date.now().toString().slice(-6)}`,
            createdAt: now,
            paidAt: now,
          },
          ...e.payments,
        ];
    return {
      ...e,
      feeAmount: amount,
      status: "PAID" as Status,
      payments,
      events: [
        { id: `demo-ev-${Date.now()}-paid`, type: "PAYMENT_RECEIVED", detail: formatINR(amount), createdAt: now },
        ...e.events,
      ],
    };
  });
  writeAdminDemoSnapshot({ ...s, enquiries });
}
