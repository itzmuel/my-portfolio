import "server-only";

export const runtime = "nodejs";

export function POST() {
  return Response.json(
    { error: "Contact submission is unavailable. Please use the email alternative." },
    { status: 503, headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" } },
  );
}
