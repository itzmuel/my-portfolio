import { isAbsolute, resolve, sep } from "node:path";

export interface ResumeVariantCandidate {
  id: string;
  relevantRoleIds: readonly string[];
  filePath: string;
  format: "pdf";
  publicationPermission: "confirmed" | "unconfirmed" | "not-permitted";
  publicVisibility: boolean;
}

export function resolveEligibleResumeVariants<T extends ResumeVariantCandidate>(
  variants: readonly T[],
  roleId: string,
  publicDirectory: string,
  fileExists: (path: string) => boolean,
): T[] {
  const root = resolve(publicDirectory);
  return variants.filter((variant) => {
    if (
      !variant.publicVisibility ||
      variant.publicationPermission !== "confirmed" ||
      variant.format !== "pdf" ||
      !variant.relevantRoleIds.includes(roleId) ||
      !/^\/resumes\/[A-Za-z0-9._/-]+\.pdf$/i.test(variant.filePath)
    ) {
      return false;
    }

    const segments = variant.filePath.slice(1).split("/");
    if (segments.some((segment) => !segment || segment === "." || segment === "..")) {
      return false;
    }
    const file = resolve(root, ...segments);
    if (isAbsolute(file) && !file.startsWith(`${root}${sep}`)) return false;
    return fileExists(file);
  });
}
