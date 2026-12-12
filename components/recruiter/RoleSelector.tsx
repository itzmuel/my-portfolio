"use client";

import { useRouter } from "next/navigation";
import type { RecruiterRoleOption } from "@/types/recruiter";

interface RoleSelectorProps {
  roles: readonly RecruiterRoleOption[];
  selectedRoleId: string;
  label?: string;
  basePath?: "/recruiter" | "/recruiter/resumes";
}

export function RoleSelector({
  roles,
  selectedRoleId,
  label = "Select a hiring profile",
  basePath = "/recruiter",
}: RoleSelectorProps) {
  const router = useRouter();

  return (
    <div className="min-w-0">
      <label htmlFor="recruiter-role" className="mb-2 block text-sm font-medium text-slate-200">
        {label}
      </label>
      <select
        id="recruiter-role"
        value={selectedRoleId}
        onChange={(event) => {
          const roleId = event.currentTarget.value;
          const query = roleId === "general" ? "" : `?role=${encodeURIComponent(roleId)}`;
          router.push(`${basePath}${query}`, { scroll: false });
        }}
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
      <p className="mt-2 text-xs leading-5 text-slate-400" aria-live="polite">
        {roles.find((role) => role.id === selectedRoleId)?.discipline ?? "General"} profile. Selection is shareable by URL.
      </p>
    </div>
  );
}
