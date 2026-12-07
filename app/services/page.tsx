import type { Metadata } from "next";
import { HomePage } from "../../components/pages/HomePage";

export const metadata: Metadata = {
  title: "Services | CASE SUNO",
  description: "Notices, police matters, property, bank and loan, vehicle, family and more. Find the help you need.",
  alternates: { canonical: "/services" },
};

export default function Page() {
  return <HomePage initialSection="services" />;
}