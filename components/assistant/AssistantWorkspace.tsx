"use client";

import { useEffect } from "react";
import type { AssistantMode } from "@/types/assistant";
import { AssistantComposer, AssistantConversation, useAssistant } from "./AssistantProvider";

export function AssistantWorkspace({
  initialMode,
  initialRoleId,
}: {
  initialMode?: AssistantMode;
  initialRoleId?: string;
}) {
  const { enabled, setMode, setRoleId, turns, pending, error } = useAssistant();

  useEffect(() => {
    if (initialMode) setMode(initialMode);
    if (initialRoleId) setRoleId(initialRoleId);
  }, [initialMode, initialRoleId, setMode, setRoleId]);

  const latestTurn = [...turns].reverse().find((turn) => turn.role === "assistant");
  const latestEvidence = [...new Map([
    ...(latestTurn?.citations ?? []),
    ...(latestTurn?.jobAnalysis?.requirements.flatMap((requirement) => requirement.evidence) ?? []),
  ].map((citation) => [citation.id, citation])).values()];

  return (
    <main id="main-content" tabIndex={-1} className="min-h-screen bg-background px-6 py-12 text-white sm:py-16">
      <div className="site-container">
        <header className="mb-9 max-w-3xl">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-developer-light">Portfolio-grounded assistant</p>
          <h1 className="mt-4 text-4xl font-semibold tracking-[-0.055em] sm:text-5xl">Dual Edge AI</h1>
          <p className="mt-4 text-sm leading-7 text-slate-300 sm:text-base">
            Explore public project evidence, career directions and résumé profiles. Responses are grounded in the portfolio rather than an unrestricted web search.
          </p>
          {!enabled ? (
            <p className="mt-5 rounded-xl border border-amber-300/25 bg-amber-200/5 p-4 text-sm leading-6 text-amber-100">
              Local portfolio answers are disabled in this environment. No external inference has been enabled.
            </p>
          ) : null}
          <p className="mt-4 rounded-xl border border-developer-light/20 bg-developer-light/5 p-4 text-sm leading-6 text-slate-200" role="status">
            Portfolio questions and job comparisons use deterministic local retrieval and matching by default. This is not equivalent to generative AI reasoning; source wording may remain in English. External inference is currently unverified and disabled.
          </p>
        </header>

        <section className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]" aria-label="Assistant workspace">
          <div className="min-w-0 rounded-2xl border border-white/10 bg-surface-strong p-4 sm:p-6">
            {pending ? (
              <p className="mb-4 rounded-lg border border-developer-light/20 bg-developer-light/5 p-3 text-sm text-slate-200" role="status">
                Checking the public portfolio evidence…
              </p>
            ) : null}
            {error ? (
              <p className="mb-4 rounded-lg border border-rose-300/25 bg-rose-300/5 p-3 text-sm leading-6 text-rose-100" role="status">
                {error} Use the retry control below to try the same question again.
              </p>
            ) : null}
            <AssistantConversation />
            <AssistantComposer />
          </div>
          <aside className="h-fit rounded-2xl border border-white/10 bg-surface-strong p-5">
            <h2 className="text-base font-semibold">Grounded in public evidence</h2>
            {latestEvidence.length ? (
              <section className="mt-5" aria-label="Latest evidence sources">
                <h3 className="text-sm font-semibold text-developer-light">Latest cited sources</h3>
                <ul className="mt-3 space-y-3">
                  {latestEvidence.map((citation) => (
                    <li key={citation.id} className="rounded-lg border border-white/10 bg-white/[0.03] p-3">
                      <p className="text-[10px] uppercase tracking-[0.14em] text-slate-400">
                        {citation.type.replaceAll("-", " ")}
                      </p>
                      <a
                        href={citation.href}
                        target={/^https?:\/\//i.test(citation.href) ? "_blank" : undefined}
                        rel={/^https?:\/\//i.test(citation.href) ? "noopener noreferrer" : undefined}
                        className="mt-1 inline-block text-sm font-medium text-white underline decoration-white/30 underline-offset-4 hover:decoration-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-developer"
                      >
                        {citation.title}
                      </a>
                      {citation.summary ? <p className="mt-2 text-xs leading-5 text-slate-300">{citation.summary}</p> : null}
                      {citation.projectType || citation.lifecycleStatus ? (
                        <p className="mt-2 text-xs text-slate-400">{[citation.projectType, citation.lifecycleStatus].filter(Boolean).join(" · ")}</p>
                      ) : null}
                      {citation.technologies?.length ? <p className="mt-2 text-xs text-slate-400">{citation.technologies.join(" · ")}</p> : null}
                    </li>
                  ))}
                </ul>
              </section>
            ) : (
              <p className="mt-3 text-sm leading-6 text-slate-400">
                {latestTurn ? "The latest answer did not cite public evidence." : "Sources cited in the latest answer will appear here."}
              </p>
            )}
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-slate-300">
              <li>Sources are limited to published projects, campaigns, verified employment, education and other explicitly public portfolio records.</li>
              <li>Unpublished records, internal verification notes and credentials are excluded.</li>
              <li>Job descriptions are processed by this application for the current local comparison; they are not sent to generative providers or stored in Redis.</li>
              <li>Do not enter confidential, sensitive, or personal information. See the privacy page for processing details.</li>
              <li>Answers may be imperfect; use the linked source records for verification.</li>
            </ul>
          </aside>
        </section>
      </div>
    </main>
  );
}
