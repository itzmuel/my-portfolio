import { pageMetadata } from "@/lib/site-metadata";
import { AssistantWorkspace } from "@/components/assistant/AssistantWorkspace";
import { isAssistantMode } from "@/lib/assistant/core";
import { RecruiterNavigation } from "@/components/recruiter/RecruiterNavigation";
import { SiteFooter } from "@/components/site-footer";
import { resolveRecruiterRoleOptions } from "@/lib/recruiter-profile";

export const metadata = pageMetadata({
  title: "Dual Edge AI | Samuel Onyenwe",
  description:
    "Explore Samuel Onyenwe's public portfolio evidence, career directions and résumé profiles with Dual Edge AI.",
  path: "/assistant",
});

interface AssistantPageProps {
  searchParams: Promise<{ mode?: string | string[]; role?: string | string[] }>;
}

export default async function AssistantPage({ searchParams }: AssistantPageProps) {
  const query = await searchParams;
  const requestedMode = Array.isArray(query.mode) ? query.mode[0] : query.mode;
  const requestedRole = Array.isArray(query.role) ? query.role[0] : query.role;
  const initialMode = requestedMode && isAssistantMode(requestedMode) ? requestedMode : undefined;
  const initialRoleId =
    requestedRole &&
    requestedRole.length <= 80 &&
    resolveRecruiterRoleOptions().some((role) => role.id === requestedRole)
      ? requestedRole
      : undefined;

  return (
    <>
      <RecruiterNavigation />
      <AssistantWorkspace initialMode={initialMode} initialRoleId={initialRoleId} />
      <footer className="bg-background px-6 text-foreground">
        <div className="site-container">
          <SiteFooter
            label="Dual Edge AI"
            tone="developer"
            links={[
              { label: "Home", href: "/" },
              { label: "About", href: "/about" },
              { label: "Engineering", href: "/developer" },
              { label: "Marketing", href: "/marketing" },
              { label: "Recruiter profiles", href: "/recruiter" },
            ]}
          />
        </div>
      </footer>
    </>
  );
}
