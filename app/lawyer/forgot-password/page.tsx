import type { Metadata } from "next";
import { ForgotPasswordPage } from "../../../components/pages/ForgotPasswordPage";

export const metadata: Metadata = {
  title: "Reset password | CASE SUNO",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <ForgotPasswordPage />;
}
