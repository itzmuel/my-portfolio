import { ImageResponse } from "next/og";
import { portfolioProfile } from "@/data/profile";

const cards = {
  portfolio: { label: "Software Developer & Marketing Strategist", accent: "#60a5fa" },
  developer: { label: "Software Development", accent: "#60a5fa" },
  marketing: { label: "Marketing & Brand Strategy", accent: "#a78bfa" },
  recruiter: { label: "Recruiter Profiles & Résumés", accent: "#60a5fa" },
  fixmycity: { label: "FixMyCity Case Study", accent: "#60a5fa" },
  "flying-fish": { label: "Flying Fish Pool Party Case Study", accent: "#a78bfa" },
} as const;

export async function GET(_request: Request, { params }: { params: Promise<{ kind: string }> }) {
  const { kind } = await params;
  if (!Object.hasOwn(cards, kind)) return new Response("Not found", { status: 404 });
  const card = cards[kind as keyof typeof cards];
  return new ImageResponse(
    <div style={{ display: "flex", width: "100%", height: "100%", background: "#06111f", color: "#eef2ff", padding: 80, flexDirection: "column", justifyContent: "space-between" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
        <svg width="84" height="84" viewBox="0 0 64 64">
          <rect x="2" y="2" width="60" height="60" rx="15" fill="#06111f" stroke="#64748b" strokeWidth="1.5" />
          <path d="M28 18 H20 C11 18 11 31 20 31 H21 C31 31 31 44 21 44 H12" stroke="#EEF2FF" strokeWidth="4.5" strokeLinecap="round" fill="none" />
          <rect x="36" y="18" width="16" height="26" rx="8" stroke="#EEF2FF" strokeWidth="4.5" fill="none" />
          <rect x="11" y="50" width="21" height="3" rx="1.5" fill="#60a5fa" />
          <rect x="32" y="50" width="21" height="3" rx="1.5" fill="#a78bfa" />
        </svg>
        <span style={{ fontSize: 32 }}>{portfolioProfile.name}</span>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        <div style={{ fontSize: 64, fontWeight: 700, lineHeight: 1.15 }}>{card.label}</div>
        <div style={{ width: 160, height: 6, background: card.accent }} />
      </div>
      <div style={{ color: "#cbd5e1", fontSize: 25 }}>{portfolioProfile.publicLocation.displayLabel}</div>
    </div>,
    { width: 1200, height: 630, headers: { "Cache-Control": "public, max-age=0, s-maxage=86400" } },
  );
}
