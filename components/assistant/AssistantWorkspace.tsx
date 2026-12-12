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
  const { enabled, setMode, setRoleId } = useAssistant();

  useEffect(() => {
    if (initialMode) setMode(initialMode);
    if (initialRoleId) setRoleId(initialRoleId);
  }, [initialMode, initialRoleId, setMode, setRoleId]);

  return (
    <main id="main-content" className="min-h-screen bg-background px-6 py-12 text-white sm:py-16">
      <div className="site-container">
        <header className="mb-9 max-w-3xl">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-developer-light">Portfolio-grounded assistant</p>
          <h1 className="mt-4 text-4xl font-semibold tracking-[-0.055em] sm:text-5xl">Dual Edge AI</h1>
          <p className="mt-4 text-sm leading-7 text-slate-300 sm:text-base">
            Explore public project evidence, role fit, career directions and résumé profiles. Responses are grounded in the portfolio rather than an unrestricted web search.
          </p>
          {!enabled ? (
            <p className="mt-5 rounded-xl border border-amber-300/25 bg-amber-200/5 p-4 text-sm leading-6 text-amber-100">
              The assistant is currently unavailable. It is disabled by default and needs an owner-configured OpenAI API key for local testing. Production requests remain blocked until shared rate-limit and spending controls are configured.
            </p>
          ) : null}
        </header>

        <section className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]" aria-label="Assistant workspace">
          <div className="min-w-0 rounded-2xl border border-white/10 bg-surface-strong p-4 sm:p-6">
            <AssistantConversation />
            <AssistantComposer />
          </div>
          <aside className="h-fit rounded-2xl border border-white/10 bg-surface-strong p-5">
            <h2 className="text-base font-semibold">Grounded in public evidence</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-slate-300">
              <li>Sources are limited to published projects, campaigns, verified employment and explicitly public career interests.</li>
              <li>Unpublished records, internal verification notes and credentials are excluded.</li>
              <li>Job descriptions are used only for the current comparison and are not saved by this site.</li>
              <li>Answers may be imperfect; use the linked source records for verification.</li>
            </ul>
          </aside>
        </section>
      </div>
    </main>
  );
}
