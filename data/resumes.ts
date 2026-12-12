export interface StaticResumeVariant {
  id: string;
  title: string;
  description: string;
  relevantRoleIds: readonly string[];
  filePath: string;
  format: "pdf";
  lastUpdated?: string;
  publicationPermission: "confirmed" | "unconfirmed" | "not-permitted";
  publicVisibility: boolean;
}

export const staticResumeVariants: readonly StaticResumeVariant[] = [];
