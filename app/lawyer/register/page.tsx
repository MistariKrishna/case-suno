import type { Metadata } from "next";
import { LawyerRegisterPage } from "../../../components/pages/LawyerRegisterPage";

export const metadata: Metadata = {
  title: "Register as an advocate | CASE SUNO",
  description: "Apply for a CASE SUNO lawyer account. Our team verifies your Sanad and Bar Council ID.",
};

export default function Page() {
  return <LawyerRegisterPage />;
}
