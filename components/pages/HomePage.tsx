"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Header } from "../Header";
import { Hero } from "../Hero";
import { ServicesSection, type ServiceItem } from "../ServicesSection";
import { ProcessSection } from "../ProcessSection";
import { WhyChooseSection } from "../WhyChooseSection";
import { BeliefBanner } from "../BeliefBanner";
import { CtaSection } from "../CtaSection";
import { Footer } from "../Footer";
import { ServiceDetailModal } from "../ServiceDetailModal";
import { useSiteActions } from "../../context/SiteActionsContext";
import { scrollToSection } from "../../lib/nav";
import { HOME_SECTIONS } from "../../lib/routes";

export function HomePage({ initialSection }: { initialSection?: string }) {
  const router = useRouter();
  const { openEnquiry, openWhatsAppDrawer } = useSiteActions();
  const [selectedService, setSelectedService] = useState<ServiceItem | null>(null);

  /* Land on /how-it-works → scroll there. Old /#how-it-works links → upgrade to the clean URL. */
  useEffect(() => {
    const hash = window.location.hash.replace("#", "");
    const target = initialSection ?? (HOME_SECTIONS.includes(hash) ? hash : undefined);
    if (!target) return;
    if (hash) window.history.replaceState(null, "", `/${target}`);
    const id = window.setTimeout(() => scrollToSection(target), 150);
    return () => window.clearTimeout(id);
  }, [initialSection]);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#222222] font-sans antialiased">
      <Header />

      <main className="flex-1">
        <Hero onOpenEnquiry={openEnquiry} onOpenLocationInfo={() => router.push("/contact")} />
        <ServicesSection onSelectService={setSelectedService} />
        <ProcessSection onKnowMore={() => router.push("/faq")} onOpenEnquiry={() => openEnquiry()} />
        <WhyChooseSection />
        <BeliefBanner onOurStory={() => router.push("/about")} />
        <CtaSection onStartEnquiry={() => openEnquiry()} onOpenWhatsApp={openWhatsAppDrawer} />
      </main>

      <Footer />

      <ServiceDetailModal
        service={selectedService}
        onClose={() => setSelectedService(null)}
        onStartEnquiry={(serviceId) => {
          setSelectedService(null);
          openEnquiry(serviceId);
        }}
      />
    </div>
  );
}