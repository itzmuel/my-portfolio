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

export const metadata = {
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
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[80] focus:rounded-md focus:bg-white focus:px-4 focus:py-3 focus:font-semibold focus:text-background focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-developer"
        >
          Skip to main content
        </a>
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
