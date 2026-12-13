import type { Metadata } from "next";
import { IBM_Plex_Mono, Space_Grotesk } from "next/font/google";
import { portfolioProfile } from "@/data/profile";
import { AssistantProvider } from "@/components/assistant/AssistantProvider";
import { getAssistantConfiguration } from "@/lib/assistant/config";
import { resolveRecruiterRoleOptions } from "@/lib/recruiter-profile";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-display",
  subsets: ["latin"],
});

const ibmPlexMono = IBM_Plex_Mono({
  variable: "--font-mono-brand",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: `${portfolioProfile.name} | Portfolio`,
  description:
    "Interactive portfolio for Samuel Onyenwe spanning software development and marketing strategy.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const assistantEnabled = getAssistantConfiguration().enabled;
  const recruiterRoles = resolveRecruiterRoleOptions();
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${ibmPlexMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <AssistantProvider
          enabled={assistantEnabled}
          requiresSession={getAssistantConfiguration().requiresSession}
          turnstileSiteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? ""}
          roles={recruiterRoles}
        >
          {children}
        </AssistantProvider>
      </body>
    </html>
  );
}
