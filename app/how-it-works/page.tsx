import type { Metadata } from "next";
import { HomePage } from "../../components/pages/HomePage";

export const metadata: Metadata = {
  title: "How It Works | CASE SUNO",
  description: "Five simple steps from your first enquiry to clear next steps, with CASE SUNO.",
  alternates: { canonical: "/how-it-works" },
};

export default function Page() {
  return <HomePage initialSection="how-it-works" />;
}