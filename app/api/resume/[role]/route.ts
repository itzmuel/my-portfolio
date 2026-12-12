import { resolveRecruiterProfile } from "@/lib/recruiter-profile";
import { buildResumeDocument } from "@/lib/resume-document-core";
import { renderResumePdf } from "@/lib/resume-pdf";

export const runtime = "nodejs";

function filenameFor(role: string): string {
  const safeRole = role
    .normalize("NFKD")
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .toLowerCase();
  return `Samuel-Onyenwe-${safeRole}-Resume.pdf`;
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ role: string }> },
) {
  const { role } = await params;
  const profile = resolveRecruiterProfile(role);
  if (!profile) {
    return new Response("Unsupported résumé profile.", {
      status: 404,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "X-Robots-Tag": "noindex, nofollow",
        "Cache-Control": "no-store",
      },
    });
  }

  const document = buildResumeDocument(profile);
  const pdfBytes = await renderResumePdf(document);
  const responseBody = new Uint8Array(pdfBytes.byteLength);
  responseBody.set(pdfBytes);
  return new Response(responseBody.buffer, {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${filenameFor(role)}"`,
      "X-Robots-Tag": "noindex, nofollow",
      "Cache-Control": "public, max-age=300, stale-while-revalidate=3600",
    },
  });
}
