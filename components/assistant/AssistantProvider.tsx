"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import type {
  AssistantAction,
  AssistantCitation,
  AssistantMessage,
  AssistantMode,
} from "@/types/assistant";
import type { RecruiterRoleOption } from "@/types/recruiter";
import { isAssistantMode } from "@/lib/assistant/core";

interface AssistantTurn extends AssistantMessage {
  citations: readonly AssistantCitation[];
  actions: readonly AssistantAction[];
}

interface AssistantContextValue {
  enabled: boolean;
  mode: AssistantMode;
  roleId: string;
  jobDescription: string;
  turns: readonly AssistantTurn[];
  pending: boolean;
  setMode: (mode: AssistantMode) => void;
  setRoleId: (roleId: string) => void;
  setJobDescription: (text: string) => void;
  send: (text: string) => Promise<void>;
}

const AssistantContext = createContext<AssistantContextValue | null>(null);

function isInternalHref(href: unknown): href is string {
  return typeof href === "string" && href.startsWith("/") && !href.startsWith("//");
}

function readReply(value: unknown): Pick<AssistantTurn, "content" | "citations" | "actions"> {
  if (!isRecord(value)) {
    throw new Error("The assistant returned an invalid response.");
  }
  if (
    typeof value.answer !== "string" ||
    !Array.isArray(value.citations) ||
    !Array.isArray(value.actions)
  ) {
    throw new Error("The assistant returned an invalid response.");
  }
  const citations = value.citations.filter(
    (item): item is AssistantCitation =>
      Boolean(item) &&
      typeof item === "object" &&
      "id" in item &&
      typeof item.id === "string" &&
      "type" in item &&
      (item.type === "project" || item.type === "campaign" || item.type === "experience") &&
      "title" in item &&
      typeof item.title === "string" &&
      "href" in item &&
      typeof item.href === "string" &&
      (/^https?:\/\//i.test(item.href) || isInternalHref(item.href)),
  );
  const actions = value.actions.filter(
    (item): item is AssistantAction =>
      Boolean(item) &&
      typeof item === "object" &&
      "id" in item &&
      typeof item.id === "string" &&
      "label" in item &&
      typeof item.label === "string" &&
      "href" in item &&
      isInternalHref(item.href),
  );
  if (citations.length !== value.citations.length || actions.length !== value.actions.length) {
    throw new Error("The assistant returned an invalid reference.");
  }
  return { content: value.answer, citations, actions };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function useAssistant() {
  const context = useContext(AssistantContext);
  if (!context) throw new Error("Assistant components must be used within AssistantProvider.");
  return context;
}

function AssistantLinks({ turn }: { turn: AssistantTurn }) {
  return (
    <>
      {turn.citations.length ? (
        <div className="mt-3 flex flex-wrap gap-2" aria-label="Public portfolio sources">
          {turn.citations.map((citation) => (
            <a
              key={citation.id}
              href={citation.href}
              target={/^https?:\/\//i.test(citation.href) ? "_blank" : undefined}
              rel={/^https?:\/\//i.test(citation.href) ? "noopener noreferrer" : undefined}
              className="rounded-full border border-white/15 px-3 py-1.5 text-xs text-developer-light underline underline-offset-2 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-developer"
            >
              {citation.title}
            </a>
          ))}
        </div>
      ) : null}
      {turn.actions.length ? (
        <div className="mt-3 flex flex-wrap gap-2">
          {turn.actions.map((action) => (
            <Link
              key={action.id}
              href={action.href}
              className="rounded-full bg-white/10 px-3 py-2 text-xs font-semibold text-white hover:bg-white/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-developer"
            >
              {action.label}
            </Link>
          ))}
        </div>
      ) : null}
    </>
  );
}

export function AssistantConversation({ compact = false }: { compact?: boolean }) {
  const { turns, pending } = useAssistant();
  return (
    <ol
      className={`space-y-4 overflow-y-auto ${compact ? "max-h-[min(50vh,24rem)]" : "min-h-64 max-h-[58vh]"}`}
      aria-live="polite"
      aria-relevant="additions text"
      aria-label="Conversation"
    >
      {turns.length === 0 ? (
        <li className="rounded-xl border border-white/10 bg-white/[0.03] p-4 text-sm leading-6 text-slate-300">
          Ask about Samuel&apos;s public projects, marketing work, career directions, or how a role aligns with his demonstrated evidence.
        </li>
      ) : null}
      {turns.map((turn, index) => (
        <li
          key={`${turn.role}-${index}`}
          className={`rounded-xl border p-4 text-sm leading-6 ${
            turn.role === "user"
              ? "ml-4 border-developer/30 bg-developer/10 text-white sm:ml-12"
              : "mr-4 border-white/10 bg-white/[0.04] text-slate-200 sm:mr-12"
          }`}
        >
          <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">
            {turn.role === "assistant" ? "Dual Edge AI" : "You"}
          </p>
          <p className="whitespace-pre-wrap break-words">{turn.content}</p>
          {turn.role === "assistant" ? <AssistantLinks turn={turn} /> : null}
        </li>
      ))}
      {pending ? (
        <li className="mr-4 rounded-xl border border-white/10 bg-white/[0.04] p-4 text-sm text-slate-300 sm:mr-12">
          <span className="sr-only">Assistant is thinking</span>
          <span aria-hidden="true">Checking the public portfolio evidence…</span>
        </li>
      ) : null}
    </ol>
  );
}

export function AssistantComposer({
  compact = false,
  autoFocus = false,
}: {
  compact?: boolean;
  autoFocus?: boolean;
}) {
  const {
    enabled,
    mode,
    roleId,
    jobDescription,
    pending,
    setMode,
    setRoleId,
    setJobDescription,
    send,
  } = useAssistant();
  const roles = useAssistantRoles();
  const [message, setMessage] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = message.trim();
    if (!text || pending || !enabled) return;
    setMessage("");
    void send(text);
  }

  return (
    <form onSubmit={handleSubmit} className="mt-4 space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block text-xs font-medium text-slate-300">
          Explore
          <select
            value={mode}
            onChange={(event) => {
              if (isAssistantMode(event.target.value)) setMode(event.target.value);
            }}
            disabled={!enabled || pending}
            className="mt-1.5 min-h-11 w-full rounded-lg border border-white/15 bg-background px-3 text-sm text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-developer disabled:opacity-50"
          >
            <option value="conversation">Portfolio question</option>
            <option value="role-exploration">Explore a role</option>
            <option value="job-description">Compare a job description</option>
            <option value="resume-recommendation">Résumé recommendation</option>
          </select>
        </label>
        <label className="block text-xs font-medium text-slate-300">
          Role profile
          <select
            value={roleId}
            onChange={(event) => setRoleId(event.target.value)}
            disabled={!enabled || pending}
            className="mt-1.5 min-h-11 w-full rounded-lg border border-white/15 bg-background px-3 text-sm text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-developer disabled:opacity-50"
          >
            {roles.map((role) => <option key={role.id} value={role.id}>{role.title}</option>)}
          </select>
        </label>
      </div>
      {mode === "job-description" ? (
        <label className="block text-xs font-medium text-slate-300">
          Job description (up to 2,500 characters; not stored)
          <textarea
            value={jobDescription}
            onChange={(event) => setJobDescription(event.target.value.slice(0, 2_500))}
            maxLength={2_500}
            rows={4}
            disabled={!enabled || pending}
            className="mt-1.5 w-full resize-y rounded-lg border border-white/15 bg-background px-3 py-2 text-sm text-white placeholder:text-slate-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-developer disabled:opacity-50"
            placeholder="Paste the role requirements you want to compare."
          />
        </label>
      ) : null}
      <label className="block text-xs font-medium text-slate-300">
        Message
        <textarea
          value={message}
          onChange={(event) => setMessage(event.target.value.slice(0, 2_000))}
          maxLength={2_000}
          rows={compact ? 2 : 3}
          autoFocus={autoFocus}
          disabled={!enabled || pending}
          className="mt-1.5 w-full resize-y rounded-lg border border-white/15 bg-background px-3 py-2 text-sm text-white placeholder:text-slate-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-developer disabled:opacity-50"
          placeholder="Ask a portfolio-grounded question…"
        />
      </label>
      {!enabled ? (
        <p className="text-sm leading-6 text-amber-200">
          Dual Edge AI is not configured for this environment. No message has been sent.
        </p>
      ) : null}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-xl text-xs leading-5 text-slate-400">
          Answers use selected public portfolio evidence. Messages are not saved by this site.
        </p>
        <button
          type="submit"
          disabled={!enabled || pending || !message.trim()}
          className="min-h-11 rounded-full bg-developer px-5 py-2 text-sm font-semibold text-white hover:bg-developer/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-developer disabled:cursor-not-allowed disabled:opacity-50"
        >
          {pending ? "Checking…" : "Send message"}
        </button>
      </div>
    </form>
  );
}

const AssistantRolesContext = createContext<readonly RecruiterRoleOption[]>([]);

function useAssistantRoles() {
  return useContext(AssistantRolesContext);
}

export function AssistantProvider({
  enabled,
  roles,
  children,
}: {
  enabled: boolean;
  roles: readonly RecruiterRoleOption[];
  children: ReactNode;
}) {
  const pathname = usePathname();
  const [mode, setMode] = useState<AssistantMode>("conversation");
  const [roleId, setRoleId] = useState<string>("general");
  const [jobDescription, setJobDescription] = useState("");
  const [turns, setTurns] = useState<AssistantTurn[]>([]);
  const [pending, setPending] = useState(false);
  const pendingRequestRef = useRef(false);

  const send = useCallback(async (text: string) => {
    if (!enabled || pendingRequestRef.current || !text.trim()) return;
    pendingRequestRef.current = true;
    const userTurn: AssistantTurn = { role: "user", content: text.trim(), citations: [], actions: [] };
    const updated = [...turns, userTurn].slice(-8);
    setTurns((current) => [...current, userTurn].slice(-16));
    setPending(true);
    try {
      const response = await fetch("/api/assistant/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode, roleId, jobDescription, messages: updated }),
      });
      const result: unknown = await response.json();
      if (!response.ok) {
        const detail = result && typeof result === "object" && "error" in result && typeof result.error === "string"
          ? result.error
          : "The assistant could not complete this request.";
        throw new Error(detail);
      }
      const reply = readReply(result);
      const assistantTurn: AssistantTurn = { role: "assistant", ...reply };
      setTurns((current) => [...current, assistantTurn].slice(-16));
    } catch (error) {
      const assistantTurn: AssistantTurn = {
        role: "assistant",
        content: error instanceof Error ? error.message : "The assistant could not complete this request.",
        citations: [],
        actions: [],
      };
      setTurns((current) => [
        ...current,
        assistantTurn,
      ].slice(-16));
    } finally {
      pendingRequestRef.current = false;
      setPending(false);
    }
  }, [enabled, jobDescription, mode, roleId, turns]);

  const value = useMemo<AssistantContextValue>(() => ({
    enabled,
    mode,
    roleId,
    jobDescription,
    turns,
    pending,
    setMode,
    setRoleId,
    setJobDescription,
    send,
  }), [enabled, mode, roleId, jobDescription, turns, pending, send]);

  return (
    <AssistantRolesContext.Provider value={roles}>
      <AssistantContext.Provider value={value}>
        {children}
        {enabled && pathname !== "/assistant" ? <FloatingAssistant /> : null}
      </AssistantContext.Provider>
    </AssistantRolesContext.Provider>
  );
}

function FloatingAssistant() {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && open) {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  return (
    <div className="fixed bottom-4 right-4 z-[70] flex flex-col items-end gap-3 sm:bottom-6 sm:right-6">
      <div id="dual-edge-assistant-panel" hidden={!open}>
        {open ? (
          <section
            aria-label="Dual Edge AI assistant"
            className="flex max-h-[min(82vh,42rem)] w-[min(92vw,26rem)] flex-col overflow-y-auto rounded-2xl border border-white/15 bg-background/98 p-4 text-white shadow-2xl shadow-black/50 backdrop-blur-xl sm:p-5"
          >
          <header className="mb-4 flex items-start justify-between gap-3">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-developer-light">Portfolio-grounded assistant</p>
              <h2 className="mt-1 text-lg font-semibold">Dual Edge AI</h2>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-full border border-white/15 text-lg text-slate-300 hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-developer"
              aria-label="Close assistant"
            >
              ×
            </button>
          </header>
          <AssistantConversation compact />
          <AssistantComposer compact autoFocus />
          <Link href="/assistant" className="mt-3 self-start text-xs font-medium text-developer-light underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-developer">
            Open full assistant workspace
          </Link>
          </section>
        ) : null}
      </div>
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-controls="dual-edge-assistant-panel"
        onClick={() => setOpen((value) => !value)}
        className="group inline-flex min-h-12 items-center gap-2 rounded-full border border-white/15 bg-background/95 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-black/30 transition hover:border-developer-light/50 hover:bg-surface-strong focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-developer"
      >
        <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-gradient-to-br from-developer-light to-marketing-light" />
        <span>{open ? "Close Dual Edge AI" : "Ask Dual Edge AI"}</span>
      </button>
    </div>
  );
}
