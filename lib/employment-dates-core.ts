import type { PublicProfessionalExperience } from "@/types/portfolio";

type EmploymentDateFields = Pick<
  PublicProfessionalExperience,
  "employmentStatus" | "startDate" | "endDate"
>;

export function formatEmploymentPeriod(record: EmploymentDateFields): string {
  const endDate = record.employmentStatus === "current"
    ? "Present"
    : record.endDate;
  if (!record.startDate) return endDate ?? "";
  if (!endDate) return record.startDate;
  return `${record.startDate} – ${endDate}`;
}
