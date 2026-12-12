"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  matchRecruiterRequirements,
  resetDiscoverySelection,
} from "@/lib/recruiter-profile-core";
import type {
  RecruiterDiscoveryDiscipline,
  RecruiterRequirement,
  RecruiterRoleOption,
} from "@/types/recruiter";
import type { PublicEvidenceRecord } from "@/types/portfolio";

interface DiscoveryRole {
  id: RecruiterRoleOption["id"];
  title: string;
  discipline: RecruiterRoleOption["discipline"];
  displayOrder: number;
  capabilityIds: readonly string[];
  publicVisibility: boolean;
}

interface DiscoveryCapability {
  id: string;
  evidence: readonly PublicEvidenceRecord[];
}

type ResolvedDiscoveryDiscipline = Omit<RecruiterDiscoveryDiscipline, "requirementIds"> & {
  requirements: readonly RecruiterRequirement[];
};

export function GuidedDiscovery({
  roles,
  capabilities,
  requirements,
  disciplines,
}: {
  roles: readonly DiscoveryRole[];
  capabilities: readonly DiscoveryCapability[];
  requirements: readonly RecruiterRequirement[];
  disciplines: readonly ResolvedDiscoveryDiscipline[];
}) {
  const [discipline, setDiscipline] = useState<RecruiterDiscoveryDiscipline["id"] | "">("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const selectedDiscipline = disciplines.find((item) => item.id === discipline);
  const availableRequirements = selectedDiscipline?.requirements ?? [];
  const matches = useMemo(
    () => matchRecruiterRequirements(roles, capabilities, requirements, selectedIds),
    [roles, capabilities, requirements, selectedIds],
  );

  const toggleRequirement = (id: string) => {
    setSubmitted(false);
    setSelectedIds((current) => current.includes(id)
      ? current.filter((selectedId) => selectedId !== id)
      : [...current, id]);
  };

  const reset = () => {
    const selection = resetDiscoverySelection();
    setDiscipline(selection.discipline ?? "");
    setSelectedIds(selection.requirementIds);
    setSubmitted(false);
  };

  return (
    <section
      id="guided-discovery"
      tabIndex={-1}
      className="scroll-mt-24 border-b border-white/10 px-6 py-14 sm:py-18"
      aria-labelledby="guided-discovery-heading"
    >
      <div className="site-container">
        <div className="max-w-3xl">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-marketing-light">Guided discovery</p>
          <h2 id="guided-discovery-heading" className="mt-4 text-3xl font-semibold tracking-[-0.05em] text-white sm:text-4xl">
            What does your opening need?
          </h2>
          <p className="mt-3 text-sm leading-6 text-slate-300">
            Suggestions are based on public portfolio evidence, not predictions of hiring suitability. Choose a discipline and select the needs that matter to explore relevant profiles.
          </p>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          <div className="min-w-0 space-y-6">
            <div>
              <label htmlFor="discovery-discipline" className="mb-2 block text-sm font-semibold text-white">
                1. Select a discipline
              </label>
              <select
                id="discovery-discipline"
                value={discipline}
                onChange={(event) => {
                  const nextDiscipline = disciplines.find(
                    (item) => item.id === event.currentTarget.value,
                  );
                  setDiscipline(nextDiscipline?.id ?? "");
                  setSelectedIds([]);
                  setSubmitted(false);
                }}
                className="min-h-12 w-full rounded-lg border border-white/15 bg-surface-strong px-4 py-3 text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-developer"
              >
                <option value="">Choose one</option>
                {disciplines.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
              </select>
            </div>

            {discipline ? (
              <fieldset className="min-w-0">
                <legend className="mb-3 text-sm font-semibold text-white">2. Select requirements (one or more)</legend>
                <div className="space-y-2">
                  {availableRequirements.map((requirement) => (
                    <label key={requirement.id} className="flex min-h-12 min-w-0 cursor-pointer items-start gap-3 rounded-lg border border-white/10 bg-surface-strong px-4 py-3 text-sm text-slate-200 hover:border-white/25">
                      <input
                        type="checkbox"
                        id={`discovery-requirement-${requirement.id}`}
                        checked={selectedIds.includes(requirement.id)}
                        onChange={() => toggleRequirement(requirement.id)}
                        className="mt-0.5 h-4 w-4 shrink-0 accent-developer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-developer"
                      />
                      <span className="min-w-0 break-words">{requirement.label}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            ) : null}
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => {
                  setSubmitted(true);
                  document.getElementById("discovery-results")?.focus();
                }}
                disabled={!discipline || selectedIds.length === 0}
                className="inline-flex min-h-11 items-center justify-center rounded-full bg-developer px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-developer/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-developer disabled:cursor-not-allowed disabled:opacity-45"
              >
                Show role suggestions
              </button>
              <button
                type="button"
                onClick={reset}
                className="inline-flex min-h-11 items-center justify-center rounded-full border border-white/15 px-5 py-3 text-sm font-semibold text-slate-200 hover:bg-white/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-developer"
              >
                Reset
              </button>
            </div>
          </div>

          <div
            id="discovery-results"
            tabIndex={-1}
            className="min-w-0 scroll-mt-8 rounded-xl border border-white/10 bg-surface-strong p-5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-developer sm:p-6"
            aria-live="polite"
          >
            <h3 className="text-xl font-semibold text-white">Potential role matches</h3>
            {!discipline || selectedIds.length === 0 || !submitted ? (
              <p className="mt-3 text-sm leading-6 text-slate-400">Choose a discipline and at least one requirement to see relevant role suggestions.</p>
            ) : matches.length ? (
              <ol className="mt-4 space-y-4">
                {matches.map((match, index) => (
                  <li key={match.role.id} className="min-w-0 border-t border-white/10 pt-4 first:border-0 first:pt-0">
                    <div className="flex min-w-0 flex-wrap items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-xs text-slate-400">Suggestion {index + 1} · {match.supportingCount} directly supported, {match.relatedCount} related</p>
                        <h4 className="mt-1 break-words font-semibold text-white">{match.role.title}</h4>
                      </div>
                      <Link
                        href={`/recruiter?role=${encodeURIComponent(match.role.id)}`}
                        className="inline-flex min-h-11 shrink-0 items-center rounded-full border border-developer-light/40 px-4 py-2 text-sm font-semibold text-developer-light hover:bg-developer/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-developer"
                      >
                        View profile
                      </Link>
                    </div>
                    <ul className="mt-3 space-y-1.5 text-xs leading-5 text-slate-300">
                      {match.requirements.map((item) => (
                        <li key={item.requirementId} className="min-w-0 border-t border-white/8 pt-2 first:border-0 first:pt-0">
                          <div className="flex min-w-0 justify-between gap-3">
                            <span className="min-w-0 break-words">{item.label}</span>
                            <span className={`shrink-0 ${item.status === "supporting" ? "text-emerald-300" : item.status === "related" ? "text-amber-200" : "text-slate-500"}`}>
                              {item.status === "supporting" ? "Direct evidence" : item.status === "related" ? "Related evidence" : "Not demonstrated"}
                            </span>
                          </div>
                          {item.evidence.length ? (
                            <ul className="mt-1 flex min-w-0 flex-wrap gap-x-3 gap-y-1">
                              {item.evidence.slice(0, 3).map((evidence) => (
                                <li key={`${evidence.type}:${evidence.id}`}>
                                  <EvidenceLink evidence={evidence} />
                                </li>
                              ))}
                            </ul>
                          ) : null}
                        </li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="mt-3 text-sm leading-6 text-slate-400">No selected role currently shows projects or experience that match those requirements. You can still browse all role profiles above.</p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function EvidenceLink({ evidence }: { evidence: PublicEvidenceRecord }) {
  const label = `View ${evidence.title} (${evidence.type})`;
  const className = "break-words text-xs font-medium text-developer-light underline decoration-white/20 underline-offset-2 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-developer";
  return /^https?:\/\//i.test(evidence.destination) ? (
    <a href={evidence.destination} target="_blank" rel="noopener noreferrer" className={className}>
      {label}<span className="sr-only"> (opens in a new tab)</span>
    </a>
  ) : (
    <Link href={evidence.destination} className={className}>{label}</Link>
  );
}
