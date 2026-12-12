"use client";

import { useState } from "react";

export function RecruiterShareProfile({ roleId }: { roleId: string }) {
  const [feedback, setFeedback] = useState("");
  const [manualUrl, setManualUrl] = useState("");
  const path = roleId === "general" ? "/recruiter" : `/recruiter?role=${encodeURIComponent(roleId)}`;

  const share = async () => {
    const url = new URL(path, window.location.origin).toString();
    try {
      await navigator.clipboard.writeText(url);
      setManualUrl("");
      setFeedback("Profile link copied.");
    } catch {
      setManualUrl(url);
      setFeedback("Copy was unavailable. Select and copy the profile link below.");
    }
  };

  return (
    <div className="mt-4">
      <button
        type="button"
        onClick={share}
        className="inline-flex min-h-11 w-full items-center justify-center rounded-lg border border-white/15 px-4 py-3 text-sm font-semibold text-white hover:bg-white/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-developer"
      >
        Share this role profile
      </button>
      <p className="sr-only" aria-live="polite">{feedback}</p>
      {manualUrl ? (
        <label className="mt-3 block text-xs text-slate-300">
          Profile URL
          <input
            value={manualUrl}
            readOnly
            onFocus={(event) => event.currentTarget.select()}
            className="mt-1 min-h-11 w-full rounded-md border border-white/15 bg-background px-3 text-xs text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-developer"
          />
        </label>
      ) : feedback ? <p className="mt-2 text-xs text-slate-300" role="status">{feedback}</p> : null}
    </div>
  );
}
