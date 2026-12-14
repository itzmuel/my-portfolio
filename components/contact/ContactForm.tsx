"use client";

import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { TurnstileWidget } from "@/components/security/TurnstileWidget";
import { validateContactSubmission, type ContactField } from "@/lib/contact/schema";
import type { RecruiterRoleOption } from "@/types/recruiter";

const labels = { employment: "Employment opportunities", freelance: "Freelance opportunities", collaboration: "Project collaboration", networking: "Professional networking", general: "General enquiries" };

export function ContactForm({ siteKey, enabled, roles, initialType, initialRole }: {
  siteKey: string; enabled: boolean; roles: readonly RecruiterRoleOption[]; initialType: string; initialRole: string;
}) {
  const [fields, setFields] = useState({ name: "", email: "", type: initialType, message: "", company: "", opportunity: "", role: initialRole });
  const [token, setToken] = useState("");
  const [reset, setReset] = useState(0);
  const [pending, setPending] = useState(false);
  const [status, setStatus] = useState("");
  const [errors, setErrors] = useState<Partial<Record<ContactField, string>>>({});
  const [uncertain, setUncertain] = useState(false);
  const id = useRef("");
  const statusRef = useRef<HTMLParagraphElement>(null);
  const style = "mt-2 w-full min-w-0 rounded-lg border border-white/20 bg-white/5 px-4 py-3 text-white focus:outline focus:outline-2 focus:outline-developer";
  function update(name: keyof typeof fields, value: string) {
    setFields((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  }
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (pending || uncertain) return;
    if (!id.current) id.current = crypto.randomUUID();
    const parsed = validateContactSubmission({ ...fields, token, submissionId: id.current }, (role) => roles.some((item) => item.id === role));
    if (!parsed.valid) { setErrors(parsed.errors); setStatus("Please check the highlighted fields."); return; }
    setPending(true); setStatus(""); setErrors({});
    try {
      const response = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(parsed.value) });
      const result = await response.json();
      if (response.ok) {
        setStatus("Your message has been accepted for delivery. Thank you for reaching out.");
        setFields({ name: "", email: "", type: "general", message: "", company: "", opportunity: "", role: "" });
        id.current = "";
      } else {
        if (result.fields && typeof result.fields === "object") setErrors(result.fields);
        setUncertain(result.uncertain === true);
        setStatus(typeof result.error === "string" ? result.error : "Submission is unavailable. Please use email.");
      }
    } catch {
      setUncertain(true);
      setStatus("The delivery outcome is uncertain. Please use email rather than retrying.");
    } finally {
      setToken(""); setReset((n) => n + 1); setPending(false);
      requestAnimationFrame(() => statusRef.current?.focus());
    }
  }
  return <form onSubmit={submit} noValidate className="space-y-5 rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:p-8">
    <fieldset disabled={pending} className="space-y-5">
    {(["name", "email", "company", "opportunity"] as const).map((field) => <label key={field} className="block text-sm font-medium text-slate-200">
      {{ name: "Full name", email: "Email address", company: "Company (optional)", opportunity: "Opportunity title (optional)" }[field]}
      <input className={style} value={fields[field]} onChange={(e) => update(field, e.target.value)} type={field === "email" ? "email" : "text"} maxLength={{ name: 100, email: 254, company: 120, opportunity: 150 }[field]} aria-invalid={Boolean(errors[field])} aria-describedby={errors[field] ? `${field}-error` : undefined} />
      {errors[field] && <span id={`${field}-error`} className="text-rose-300">{errors[field]}</span>}
    </label>)}
    <label className="block text-sm text-slate-200">Enquiry type<select className={style} value={fields.type} onChange={(e) => update("type", e.target.value)}>{Object.entries(labels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
    <label className="block text-sm text-slate-200">Relevant role (optional)<select className={style} value={fields.role} onChange={(e) => update("role", e.target.value)}><option value="">None</option>{roles.map((role) => <option key={role.id} value={role.id}>{role.title}</option>)}</select></label>
    <label className="block text-sm text-slate-200">Message<textarea className={style} rows={7} maxLength={3000} value={fields.message} onChange={(e) => update("message", e.target.value)} aria-invalid={Boolean(errors.message)} aria-describedby={errors.message ? "message-error" : undefined} />{errors.message && <span id="message-error" className="text-rose-300">{errors.message}</span>}</label>
    <p className="text-sm text-slate-400">{enabled ? "Your details are sent for email delivery and verification. Do not include confidential information." : "This form is unavailable. Please use the email link instead."} <Link className="underline" href="/privacy">Privacy information</Link>.</p>
    </fieldset>
    {enabled && siteKey && <TurnstileWidget siteKey={siteKey} action="contact_submission" onToken={setToken} resetKey={reset} />}
    {errors.token && <p className="text-rose-300">{errors.token}</p>}
    <p tabIndex={-1} ref={statusRef} role="status" aria-live="polite" className="text-sm text-slate-200">{status || (!enabled ? "Online submission is unavailable; please use email." : "")}</p>
    <button disabled={!enabled || pending || uncertain} className="rounded-full bg-developer px-6 py-3 font-semibold text-white disabled:opacity-40">{pending ? "Submitting…" : "Send message"}</button>
  </form>;
}
