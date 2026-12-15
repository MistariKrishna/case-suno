import type { Metadata } from "next";
import { LawyerHomePage } from "../../components/pages/LawyerHomePage";

export const metadata: Metadata = { title: "Lawyer panel | CASE SUNO", robots: { index: false, follow: false } };

export default function Page() {
  return <LawyerHomePage />;
}