"use client";

import { useEffect, useRef, useState } from "react";

interface TurnstileApi {
  render: (element: HTMLElement, options: Record<string, unknown>) => string;
  remove: (id: string) => void;
}

declare global {
  interface Window { turnstile?: TurnstileApi }
}

let scriptPromise: Promise<void> | null = null;
function loadScript(): Promise<void> {
  if (window.turnstile) return Promise.resolve();
  if (!scriptPromise) {
    scriptPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.async = true;
      script.onload = () => resolve();
      script.onerror = () => { script.remove(); scriptPromise = null; reject(new Error("Verification could not load.")); };
      document.head.appendChild(script);
    });
  }
  return scriptPromise;
}

export function TurnstileWidget({ siteKey, action, onToken, resetKey }: {
  siteKey: string; action: "contact_submission" | "assistant_session"; onToken: (token: string) => void; resetKey: number;
}) {
  const container = useRef<HTMLDivElement>(null);
  const callback = useRef(onToken);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => { callback.current = onToken; }, [onToken]);
  useEffect(() => {
    let active = true;
    let widget: string | undefined;
    callback.current("");
    loadScript().then(() => {
      if (!active || !container.current || !window.turnstile) return;
      setFailed(false);
      widget = window.turnstile.render(container.current, {
        sitekey: siteKey, action,
        callback: (token: string) => callback.current(token),
        "expired-callback": () => callback.current(""),
        "error-callback": () => { callback.current(""); setFailed(true); },
      });
    }).catch(() => { if (active) setFailed(true); });
    return () => { active = false; if (widget) window.turnstile?.remove(widget); };
  }, [siteKey, action, resetKey, attempt]);
  return <div><div ref={container} />{failed && <p role="alert">Verification is unavailable. <button type="button" className="underline" onClick={() => setAttempt((n) => n + 1)}>Retry verification</button></p>}</div>;
}
