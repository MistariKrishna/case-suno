import type { Metadata } from "next";
import { LoginPage } from "../../components/pages/LoginPage";

export const metadata: Metadata = {
  title: "Lawyer Sign in | CASE SUNO",
  description: "Sign in to your CASE SUNO lawyer panel.",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <LoginPage />;
}