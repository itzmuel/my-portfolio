import "server-only";

import { lstatSync, realpathSync, statSync } from "node:fs";
import { join } from "node:path";
import { staticResumeVariants } from "@/data/resumes";
import { resolveEligibleResumeVariants } from "@/lib/resume-variant-core";

export function getEligibleStaticResumeVariants(roleId: string) {
  return resolveEligibleResumeVariants(
    staticResumeVariants,
    roleId,
    join(process.cwd(), "public"),
    (filePath) => {
      try {
        const publicDirectory = join(process.cwd(), "public");
        const resumeDirectory = join(publicDirectory, "resumes");
        if (lstatSync(resumeDirectory).isSymbolicLink()) return null;
        const canonicalPublicRoot = realpathSync(publicDirectory);
        const canonicalRoot = realpathSync(resumeDirectory);
        const canonicalFile = realpathSync(filePath);
        return {
          canonicalPublicRoot,
          canonicalRoot,
          canonicalFile,
          isRegularFile: statSync(canonicalFile).isFile(),
        };
      } catch (error) {
        if (
          error &&
          typeof error === "object" &&
          "code" in error &&
          (error.code === "ENOENT" || error.code === "ENOTDIR")
        ) {
          return null;
        }
        throw error;
      }
    },
  );
}
