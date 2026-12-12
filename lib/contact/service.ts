import { escapeContactHtml, type ContactSubmission } from "./schema.ts";

export type ContactOutcome = "accepted" | "limited" | "duplicate" | "conflict" | "uncertain" | "failed" | "verification" | "unavailable";
type StoredStatus = "accepted" | "conflict" | "pending" | "failed";
export interface ContactServiceDependencies {
  preliminary: () => Promise<boolean>;
  status: (submission: ContactSubmission) => Promise<StoredStatus | null>;
  verify: (token: string) => Promise<"verified" | "rejected" | "replayed" | "unavailable">;
  reserve: (submission: ContactSubmission) => Promise<"reserved" | StoredStatus | "limited">;
  send: (submission: ContactSubmission, html: string, text: string) => Promise<"accepted" | "failed" | "uncertain">;
  markResult: (submission: ContactSubmission, result: "accepted" | "failed") => Promise<void>;
}

function storedOutcome(status: StoredStatus): ContactOutcome {
  if (status === "pending") return "uncertain";
  if (status === "accepted") return "duplicate";
  return status;
}

export async function submitContact(submission: ContactSubmission, deps: ContactServiceDependencies): Promise<ContactOutcome> {
  try {
    if (!await deps.preliminary()) return "limited";
    const status = await deps.status(submission);
    if (status) return storedOutcome(status);
    const verification = await deps.verify(submission.token);
    if (verification === "unavailable") return "unavailable";
    if (verification !== "verified") return "verification";
    const reservation = await deps.reserve(submission);
    if (reservation === "limited") return "limited";
    if (reservation !== "reserved") return storedOutcome(reservation);
    const fields = [
      ["Name", submission.name], ["Email", submission.email], ["Enquiry", submission.type],
      ["Company", submission.company], ["Opportunity", submission.opportunity], ["Role", submission.role],
      ["Message", submission.message], ["Reference", submission.submissionId],
    ].filter(([, value]) => value);
    const text = fields.map(([label, value]) => `${label}: ${value}`).join("\n\n");
    const html = fields.map(([label, value]) =>
      `<p><strong>${escapeContactHtml(label)}:</strong><br>${escapeContactHtml(value).replace(/\n/g, "<br>")}</p>`).join("");
    const result = await deps.send(submission, html, text);
    if (result === "uncertain") return "uncertain";
    try {
      await deps.markResult(submission, result);
    } catch {
      return result === "accepted" ? "uncertain" : "failed";
    }
    return result;
  } catch {
    console.error("Contact submission infrastructure unavailable.");
    return "unavailable";
  }
}
