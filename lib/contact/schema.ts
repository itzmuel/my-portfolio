export const CONTACT_TYPES = ["employment", "freelance", "collaboration", "networking", "general"] as const;
export type ContactType = (typeof CONTACT_TYPES)[number];
export const CONTACT_TYPE_LABELS: Record<ContactType, string> = {
  employment: "Employment opportunities",
  freelance: "Freelance opportunities",
  collaboration: "Project collaboration",
  networking: "Professional networking",
  general: "General enquiries",
};

export interface ContactSubmission {
  name: string;
  email: string;
  type: ContactType;
  message: string;
  company: string;
  opportunity: string;
  role: string;
  token: string;
  submissionId: string;
}

export type ContactField = keyof ContactSubmission | "request";
export type ContactValidation =
  | { valid: true; value: ContactSubmission }
  | { valid: false; errors: Partial<Record<ContactField, string>> };

export function validateContactSubmission(
  input: unknown,
  isPublicRole: (role: string) => boolean,
): ContactValidation {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return { valid: false, errors: { request: "Invalid request." } };
  }
  const object = input as Record<string, unknown>;
  const allowed = new Set(["name", "email", "type", "message", "company", "opportunity", "role", "token", "submissionId"]);
  if (Object.keys(object).some((key) => !allowed.has(key))) {
    return { valid: false, errors: { request: "Unexpected request field." } };
  }
  const errors: Partial<Record<ContactField, string>> = {};
  function field(key: ContactField, required: boolean, maximum: number, multiline = false): string {
    const raw = object[key];
    if (raw === undefined && !required) return "";
    if (typeof raw !== "string") {
      errors[key] = "Enter a valid value.";
      return "";
    }
    if ((multiline ? /[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/ : /[\x00-\x1f\x7f]/).test(raw)) {
      errors[key] = "Control characters are not allowed.";
    }
    const value = raw.trim();
    if ((required && !value) || value.length > maximum) errors[key] = "Enter a value within the allowed length.";
    return value;
  }
  const name = field("name", true, 100);
  if (name.length < 2) errors.name = "Enter at least 2 characters.";
  const email = field("email", true, 254);
  const [local, domain, extra] = email.split("@");
  const labels = domain?.split(".") ?? [];
  if (extra !== undefined || !local || local.length > 64 ||
      !/^[a-zA-Z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-zA-Z0-9!#$%&'*+/=?^_`{|}~-]+)*$/.test(local) ||
      labels.length < 2 || labels.some((label) => label.length > 63 ||
        !/^[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?$/.test(label)) ||
      !/^[a-zA-Z]{2,}$/.test(labels.at(-1) ?? "")) errors.email = "Enter a valid email address.";
  const type = field("type", true, 32);
  const validType = CONTACT_TYPES.find((item) => item === type);
  if (!validType) errors.type = "Choose a valid enquiry type.";
  const message = field("message", true, 3_000, true);
  if (message.length < 20) errors.message = "Enter at least 20 characters.";
  const company = field("company", false, 120);
  const opportunity = field("opportunity", false, 150);
  const role = field("role", false, 80);
  if (role && !isPublicRole(role)) errors.role = "Choose a public role.";
  const token = field("token", true, 2_048);
  const submissionId = field("submissionId", true, 36).toLowerCase();
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(submissionId)) {
    errors.submissionId = "Invalid submission identifier.";
  }
  if (Object.keys(errors).length || !validType) return { valid: false, errors };
  return {
    valid: true,
    value: { name, email, type: validType, message, company, opportunity, role, token, submissionId },
  };
}

export function escapeContactHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character]!);
}
