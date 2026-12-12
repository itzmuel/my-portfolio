import Link from "next/link";
import { ActionLink } from "@/components/action-link";
import { PersonalMonogram } from "@/components/brand/PersonalMonogram";
import { portfolioProfile } from "@/data/profile";
import type { RecruiterRoleOption } from "@/types/recruiter";
import { RoleSelector } from "./RoleSelector";

export function RecruiterHero({
  roles,
  selectedRoleId,
}: {
  roles: readonly RecruiterRoleOption[];
  selectedRoleId: string;
}) {
  return (
    <section className="relative overflow-hidden border-b border-white/10 px-6 py-14 sm:py-20 lg:py-24">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_75%_5%,rgba(96,165,250,0.12),transparent_38%),radial-gradient(ellipse_at_95%_45%,rgba(167,139,250,0.09),transparent_32%)]" />
      <div className="site-container relative grid min-w-0 gap-10 lg:grid-cols-[1fr_auto] lg:items-end">
        <div className="min-w-0">
          <div className="mb-8 inline-flex items-center gap-3">
            <PersonalMonogram size={44} />
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-developer-light">
              Built for hiring professionals
            </p>
          </div>
          <h1 className="max-w-4xl break-words text-5xl font-semibold leading-[0.98] tracking-[-0.065em] text-white sm:text-6xl lg:text-7xl">
            Your next hire. <span className="text-slate-300">Two perspectives.</span>
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-7 text-slate-300 sm:text-lg sm:leading-8">
            Explore my technical capabilities, strategic experience and professional background through a profile tailored to the role you&apos;re hiring for.
          </p>
          <p className="mt-4 text-sm text-slate-400">
            {portfolioProfile.name} · {portfolioProfile.role} · {portfolioProfile.publicLocation?.displayLabel}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ActionLink href="#role-profile" variant="primary">Explore role-specific profile</ActionLink>
            <ActionLink
              href={selectedRoleId === "general" ? "/recruiter/resumes" : `/recruiter/resumes?role=${encodeURIComponent(selectedRoleId)}`}
              variant="secondary"
            >
              View résumé collection
            </ActionLink>
          </div>
        </div>
        <div className="w-full min-w-0 lg:w-[22rem]">
          <RoleSelector roles={roles} selectedRoleId={selectedRoleId} />
          <Link
            href="#guided-discovery"
            className="mt-4 inline-flex min-h-11 items-center text-sm font-medium text-marketing-light underline decoration-white/20 underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-marketing-light"
          >
            Start guided discovery
          </Link>
        </div>
      </div>
    </section>
  );
}
