import "server-only";
import { getContactConfig } from "@/lib/integrations/config";
import { readLimitedBody } from "@/lib/security/request-body";
import { requestIdentity } from "@/lib/security/request-identity";
import { validateContactSubmission } from "@/lib/contact/schema";
import { submitContact } from "@/lib/contact/service";
import { createContactDependencies } from "@/lib/contact/server";
import { isPublicRecruiterRole } from "@/lib/recruiter-profile";

export const runtime = "nodejs";
export const maxDuration = 30;

function response(body: unknown, status: number, retryAfter?: number): Response {
  const headers: Record<string, string> = { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" };
  if (retryAfter) headers["Retry-After"] = String(retryAfter);
  return Response.json(body, { status, headers });
}

export async function POST(request: Request) {
  const config = getContactConfig();
  if (!config) return response({ error: "Contact submission is unavailable. Please use the email alternative." }, 503);
  const origin = request.headers.get("origin");
  if (!origin || !config.origins.includes(origin)) return response({ error: "Request origin is not allowed." }, 403);
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    return response({ error: "Send a JSON request." }, 415);
  }
  if (Number(request.headers.get("content-length") ?? 0) > 16_384) return response({ error: "Request is too large." }, 413);
  let input: unknown;
  try {
    const body = await readLimitedBody(request, 16_384);
    if ("tooLarge" in body) return response({ error: "Request is too large." }, 413);
    input = JSON.parse(body.text);
  } catch {
    return response({ error: "Invalid request body." }, 400);
  }
  const parsed = validateContactSubmission(input, isPublicRecruiterRole);
  if (!parsed.valid) return response({ error: "Please check your details.", fields: parsed.errors }, 400);
  const outcome = await submitContact(parsed.value, createContactDependencies(config, requestIdentity(request, config.identitySecret)));
  switch (outcome) {
    case "accepted":
    case "duplicate": return response({ message: "Your message has been accepted for delivery. Thank you for reaching out." }, 200);
    case "verification": return response({ error: "Verification expired or failed. Please try a new challenge." }, 403);
    case "limited": return response({ error: "Too many requests. Please try again later or use email." }, 429, 60);
    case "conflict": return response({ error: "This submission identifier is already in use." }, 409);
    case "uncertain": return response({ error: "The delivery outcome is uncertain. Please use email rather than retrying this submission.", uncertain: true }, 503);
    case "failed": return response({ error: "The message could not be accepted for delivery. Please use email." }, 503);
    default: return response({ error: "Contact submission is temporarily unavailable. Please use email." }, 503);
  }
}
