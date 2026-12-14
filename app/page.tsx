import { CareerPaths } from "@/components/home/CareerPaths";
import { CredibilityStrip } from "@/components/home/CredibilityStrip";
import { FeaturedWork } from "@/components/home/FeaturedWork";
import { HomeContact } from "@/components/home/HomeContact";
import { HomeNavigation } from "@/components/home/HomeNavigation";
import { PersonalHero } from "@/components/home/PersonalHero";
import { ProfileStructuredData } from "@/components/seo/StructuredData";
import { portfolioProfile } from "@/data/profile";
import { pageMetadata } from "@/lib/site-metadata";

export const metadata = pageMetadata({
  title: `${portfolioProfile.name} | ${portfolioProfile.role}`,
  description:
    "Interactive portfolio for Samuel Onyenwe spanning software development and marketing strategy.",
  path: "/",
});

export default function Home() {
  return (
    <>
      <ProfileStructuredData />
      <HomeNavigation />
      <main id="main-content" tabIndex={-1}>
        <PersonalHero />
        <CareerPaths />
        <CredibilityStrip />
        <FeaturedWork />
      </main>
      <HomeContact />
    </>
  );
}
