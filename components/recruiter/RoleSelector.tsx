"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useTransition } from "react";
import type { RecruiterRoleOption } from "@/types/recruiter";

interface RoleSelectorProps {
  roles: readonly RecruiterRoleOption[];
  selectedRoleId: string;
  label?: string;
  basePath?: "/recruiter" | "/recruiter/resumes";
  controlId?: string;
}

export function RoleSelector({
  roles,
  selectedRoleId,
  label = "Select a hiring profile",
  basePath = "/recruiter",
  controlId,
}: RoleSelectorProps) {
  const router = useRouter();
  const generatedId = useId();
  const selectRef = useRef<HTMLSelectElement>(null);
  const shouldRestoreFocus = useRef(false);
  const [isPending, startTransition] = useTransition();
  const id = controlId ?? `recruiter-role-${generatedId}`;

  useEffect(() => {
    if (!isPending && shouldRestoreFocus.current) {
      shouldRestoreFocus.current = false;
      window.requestAnimationFrame(() => selectRef.current?.focus());
    }
  }, [isPending]);

  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-2 block text-sm font-medium text-slate-200">
        {label}
      </label>
      <select
        ref={selectRef}
        id={id}
        value={selectedRoleId}
        onChange={(event) => {
          const roleId = event.currentTarget.value;
          const query = roleId === "general" ? "" : `?role=${encodeURIComponent(roleId)}`;
          shouldRestoreFocus.current = true;
          startTransition(() => router.push(`${basePath}${query}`, { scroll: false }));
        }}
        aria-describedby={`${id}-status`}
        aria-busy={isPending}
        disabled={isPending}
        className="min-h-12 w-full max-w-xl rounded-lg border border-white/15 bg-surface-strong px-4 py-3 text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-developer"
      >
        <option value="general">General overview</option>
        {roles
          .filter((role) => role.id !== "general")
          .sort((a, b) => a.displayOrder - b.displayOrder)
          .map((role) => (
            <option key={role.id} value={role.id}>
              {role.title}
            </option>
          ))}
      </select>
      <p id={`${id}-status`} className="mt-2 min-h-5 text-xs leading-5 text-slate-400" aria-live="polite" aria-atomic="true">
        {isPending
          ? "Updating role profile…"
          : `${roles.find((role) => role.id === selectedRoleId)?.discipline ?? "General"} profile. Selection is shareable by URL.`}
      </p>
    </div>
  );
}
