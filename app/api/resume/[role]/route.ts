import { resolveRecruiterProfile } from "@/lib/recruiter-profile";
import { buildResumeDocument } from "@/lib/resume-document-core";
import { renderResumePdf, type ResumePageFormat } from "@/lib/resume-pdf";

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
  request: Request,
  { params }: { params: Promise<{ role: string }> },
) {
  const { role } = await params;
  const requestedFormat = new URL(request.url).searchParams.get("format");
  if (requestedFormat && requestedFormat !== "letter" && requestedFormat !== "a4") {
    return new Response("Unsupported résumé page format.", {
      status: 400,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "X-Robots-Tag": "noindex, nofollow",
        "Cache-Control": "no-store",
      },
    });
  }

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

  try {
    const document = buildResumeDocument(profile);
    const format: ResumePageFormat = requestedFormat === "a4" ? "a4" : "letter";
    const pdfBytes = await renderResumePdf(document, format);
    const responseBody = new Uint8Array(pdfBytes.byteLength);
    responseBody.set(pdfBytes);
    return new Response(responseBody.buffer, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${filenameFor(role)}"`,
        "X-Robots-Tag": "noindex, nofollow",
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error(`Résumé PDF generation failed for role "${role}".`, error);
    return new Response("Résumé PDF generation failed.", {
      status: 500,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "X-Robots-Tag": "noindex, nofollow",
        "Cache-Control": "no-store",
      },
    });
  }
}
