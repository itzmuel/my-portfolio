import { isAbsolute, relative, resolve, sep } from "node:path";

export interface ResumeVariantCandidate {
  id: string;
  relevantRoleIds: readonly string[];
  filePath: string;
  format: "pdf";
  publicationPermission: "confirmed" | "unconfirmed" | "not-permitted";
  publicVisibility: boolean;
}

export interface ResumeFileInspection {
  canonicalPublicRoot: string;
  canonicalRoot: string;
  canonicalFile: string;
  isRegularFile: boolean;
}

function isWithinDirectory(root: string, file: string): boolean {
  const path = relative(root, file);
  return path === "" || (path !== ".." && !path.startsWith(`..${sep}`) && !isAbsolute(path));
}

export function resolveEligibleResumeVariants<T extends ResumeVariantCandidate>(
  variants: readonly T[],
  roleId: string,
  publicDirectory: string,
  inspectFile: (path: string) => ResumeFileInspection | null,
): T[] {
  const publicRoot = resolve(publicDirectory);
  const resumeRoot = resolve(publicRoot, "resumes");
  return variants
    .map((variant, index) => ({ variant, index }))
    .filter(({ variant }) => {
      if (
        !variant.publicVisibility ||
        variant.publicationPermission !== "confirmed" ||
        variant.format !== "pdf" ||
        !/^\/resumes\/[A-Za-z0-9_-]+\.pdf$/i.test(variant.filePath)
      ) {
        return false;
      }

      const file = resolve(publicRoot, `.${variant.filePath}`);
      if (!isWithinDirectory(resumeRoot, file)) return false;
      const inspection = inspectFile(file);
      return Boolean(
        inspection &&
          inspection.isRegularFile &&
          isWithinDirectory(inspection.canonicalPublicRoot, inspection.canonicalRoot) &&
          isWithinDirectory(inspection.canonicalRoot, inspection.canonicalFile),
      );
    })
    .sort((left, right) => {
      const leftRelevant = left.variant.relevantRoleIds.includes(roleId);
      const rightRelevant = right.variant.relevantRoleIds.includes(roleId);
      return Number(rightRelevant) - Number(leftRelevant) || left.index - right.index;
    })
    .map(({ variant }) => variant);
}
