import React from "react";
import { STATUS_LABEL, type ApplicationStatus, type LawyerApplication } from "../../lib/lawyerStore";

const STYLE: Record<ApplicationStatus, string> = {
  pending: "bg-[#F6EEDC] text-[#8A6420]",
  more_docs: "bg-[#F0ECE4] text-[#5C564C]",
  approved: "bg-[#E6EFEC] text-[#1F5C50]",
  rejected: "bg-[#F8E9E5] text-[#A33A2C]",
};

export const StatusBadge: React.FC<{ status: ApplicationStatus }> = ({ status }) => (
  <span className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11.5px] font-semibold ${STYLE[status]}`}>
    {STATUS_LABEL[status]}
  </span>
);

export const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");

export const Avatar: React.FC<{ app: Pick<LawyerApplication, "fullName" | "photo">; size?: number }> = ({ app, size = 32 }) =>
  app.photo ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={app.photo} alt="" style={{ width: size, height: size }} className="shrink-0 rounded-full object-cover" />
  ) : (
    <span
      style={{ width: size, height: size }}
      className="flex shrink-0 items-center justify-center rounded-full bg-[#E6EFEC] text-[12px] font-semibold text-[#1F5C50]"
    >
      {initials(app.fullName)}
    </span>
  );