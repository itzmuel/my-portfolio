import { escapeContactHtml, type ContactSubmission } from "./schema.ts";

export type ContactOutcome = "accepted" | "limited" | "duplicate" | "conflict" | "uncertain" | "verification" | "unavailable";
export interface ContactServiceDependencies {
  preliminary: () => Promise<boolean>;
  verify: (token: string) => Promise<"verified" | "rejected" | "replayed" | "unavailable">;
  reserve: (submission: ContactSubmission) => Promise<"reserved" | "accepted" | "conflict" | "pending" | "limited">;
  send: (submission: ContactSubmission, html: string, text: string) => Promise<"accepted" | "uncertain">;
  markAccepted: (submission: ContactSubmission) => Promise<void>;
}

export async function submitContact(submission: ContactSubmission, deps: ContactServiceDependencies): Promise<ContactOutcome> {
  try {
    if (!await deps.preliminary()) return "limited";
    const verification = await deps.verify(submission.token);
    if (verification === "unavailable") return "unavailable";
    if (verification !== "verified") return "verification";
    const reservation = await deps.reserve(submission);
    if (reservation === "accepted") return "duplicate";
    if (reservation === "pending") return "uncertain";
    if (reservation === "conflict") return "conflict";
    if (reservation === "limited") return "limited";
    const fields = [
      ["Name", submission.name], ["Email", submission.email], ["Enquiry", submission.type],
      ["Company", submission.company], ["Opportunity", submission.opportunity], ["Role", submission.role],
      ["Message", submission.message], ["Reference", submission.submissionId],
    ].filter(([, value]) => value);
    const text = fields.map(([label, value]) => `${label}: ${value}`).join("\n\n");
    const html = fields.map(([label, value]) =>
      `<p><strong>${escapeContactHtml(label)}:</strong><br>${escapeContactHtml(value).replace(/\n/g, "<br>")}</p>`).join("");
    const result = await deps.send(submission, html, text);
    if (result !== "accepted") return "uncertain";
    try {
      await deps.markAccepted(submission);
    } catch {
      return "uncertain";
    }
    return "accepted";
  } catch {
    console.error("Contact submission infrastructure unavailable.");
    return "unavailable";
  }
}
