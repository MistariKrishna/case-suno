"use client";

import React, { createContext, useCallback, useContext, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import { EnquiryModal } from "../components/EnquiryModal";
import { LegalModal } from "../components/LegalModal";
import { WhatsAppDrawer } from "../components/WhatsAppDrawer";
import { ChatAssistant } from "../components/ChatAssistant";
import type { LegalType } from "../lib/legal";
import { LAWYER_LOGIN_HREF } from "../lib/routes";

interface SiteActions {
  /** Opens the enquiry form; optional service id pre-selects the category */
  openEnquiry: (category?: string) => void;
  /** Opens the WhatsApp drawer */
  openWhatsAppDrawer: () => void;
}

const SiteActionsContext = createContext<SiteActions | undefined>(undefined);

/**
 * Global UI available on every page:
 * enquiry form, WhatsApp drawer, chat assistant and the legal popup used by the form.
 */
export const SiteActionsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const pathname = usePathname() ?? "/";
  // Keep the sign-in screen, Lawyer Panel (all /lawyer routes), and Admin Panel (all /admin routes) free of the public AI chatbot widget
  const hideChat =
    pathname === LAWYER_LOGIN_HREF ||
    pathname.startsWith(`${LAWYER_LOGIN_HREF}/`) ||
    pathname === "/admin" ||
    pathname.startsWith("/admin/") ||
    pathname === "/lawyer" ||
    pathname.startsWith("/lawyer/");

  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [enquiryCategory, setEnquiryCategory] = useState("");
  const [whatsAppOpen, setWhatsAppOpen] = useState(false);
  const [legalType, setLegalType] = useState<LegalType | null>(null);

  /** Always resets the category so an old selection never "sticks". */
  const openEnquiry = useCallback((category: string = "") => {
    setEnquiryCategory(category);
    setEnquiryOpen(true);
  }, []);

  /** Clicking any WhatsApp CTA opens the Enquiry Form first (compulsory before sending to WhatsApp). */
  const openWhatsAppDrawer = useCallback(() => {
    setEnquiryCategory("");
    setEnquiryOpen(true);
  }, []);

  const value = useMemo(() => ({ openEnquiry, openWhatsAppDrawer }), [openEnquiry, openWhatsAppDrawer]);

  return (
    <SiteActionsContext.Provider value={value}>
      {children}

      {/* Floating chat button (hidden on the lawyer login page, Lawyer Panel, and Admin Panel) */}
      {!hideChat && <ChatAssistant onStartEnquiry={openEnquiry} onOpenWhatsApp={openWhatsAppDrawer} />}

      <EnquiryModal
        isOpen={enquiryOpen}
        onClose={() => setEnquiryOpen(false)}
        initialCategory={enquiryCategory}
        onOpenLegal={setLegalType}
      />

      <WhatsAppDrawer isOpen={whatsAppOpen} onClose={() => setWhatsAppOpen(false)} />

      {/* Rendered last + z-[60] so it sits above the Enquiry modal */}
      <LegalModal type={legalType} onClose={() => setLegalType(null)} />
    </SiteActionsContext.Provider>
  );
};

export const useSiteActions = (): SiteActions => {
  const ctx = useContext(SiteActionsContext);
  if (!ctx) throw new Error("useSiteActions must be used within a SiteActionsProvider");
  return ctx;
};