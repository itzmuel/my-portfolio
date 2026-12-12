import "server-only";

import { existsSync } from "node:fs";
import { join } from "node:path";
import { staticResumeVariants } from "@/data/resumes";
import { resolveEligibleResumeVariants } from "@/lib/resume-variant-core";

export function getEligibleStaticResumeVariants(roleId: string) {
  return resolveEligibleResumeVariants(
    staticResumeVariants,
    roleId,
    join(process.cwd(), "public"),
    existsSync,
  );
}
