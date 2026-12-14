"use client";

import { useState } from "react";
import { CONTACT_TYPES, CONTACT_TYPE_LABELS, type ContactType } from "@/lib/contact/schema";

const subjects: Record<ContactType, string> = {
  employment: "Employment opportunity",
  freelance: "Freelance opportunity",
  collaboration: "Project collaboration",
  networking: "Professional networking",
  general: "Portfolio enquiry",
};

export function ContactPanel({ email, initialType, roleTitle }: {
  email: string;
  initialType: ContactType;
  roleTitle?: string;
}) {
  const [type, setType] = useState(initialType);
  const [status, setStatus] = useState("");
  const subject = roleTitle ? `${subjects[type]} - ${roleTitle}` : subjects[type];

  async function copyEmail() {
    if (!navigator.clipboard?.writeText) {
      setStatus("Copy is unavailable. Please select the email address above and copy it manually.");
      return;
    }
    try {
      await navigator.clipboard.writeText(email);
      setStatus("Email address copied.");
    } catch {
      setStatus("Could not copy the email address. Please select it above and copy it manually.");
    }
  }

  return <section aria-labelledby="direct-contact-heading" className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:p-8">
    <p className="font-mono text-xs uppercase tracking-[0.2em] text-developer-light">Direct contact</p>
    <h2 id="direct-contact-heading" className="mt-4 text-2xl font-semibold text-white sm:text-3xl">Let&apos;s connect by email.</h2>
    <p className="mt-4 leading-7 text-slate-300">Choose a topic and start a message in your email app. You can review it before sending.</p>
    <label htmlFor="contact-enquiry-type" className="mt-7 block text-sm font-medium text-slate-200">Enquiry type</label>
    <select
      id="contact-enquiry-type"
      value={type}
      onChange={(event) => {
        const selected = CONTACT_TYPES.find((value) => value === event.target.value);
        if (selected) setType(selected);
      }}
      className="mt-2 w-full min-w-0 rounded-lg border border-white/20 bg-slate-900 px-4 py-3 text-white focus:outline focus:outline-2 focus:outline-developer"
    >
      {CONTACT_TYPES.map((value) => <option key={value} value={value}>{CONTACT_TYPE_LABELS[value]}</option>)}
    </select>
    {roleTitle && <p className="mt-4 text-sm text-slate-300">Regarding: {roleTitle}</p>}
    <p className="mt-6 break-all text-slate-200">{email}</p>
    <div className="mt-5 flex flex-wrap gap-3">
      <a href={`mailto:${email}?subject=${encodeURIComponent(subject)}`} className="site-button min-h-12 bg-developer px-6 text-white hover:bg-developer/90 focus-visible:outline-developer">
        Email Me
      </a>
      <button type="button" onClick={copyEmail} className="site-button min-h-12 border border-white/20 bg-white/5 px-6 text-white hover:bg-white/10 focus-visible:outline-developer">
        Copy Email Address
      </button>
    </div>
    <p role="status" aria-live="polite" className="mt-4 text-sm text-slate-300">{status}</p>
  </section>;
}
