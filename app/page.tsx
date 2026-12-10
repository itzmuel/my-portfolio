import { CareerPaths } from "@/components/home/CareerPaths";
import { CredibilityStrip } from "@/components/home/CredibilityStrip";
import { FeaturedWork } from "@/components/home/FeaturedWork";
import { HomeContact } from "@/components/home/HomeContact";
import { HomeNavigation } from "@/components/home/HomeNavigation";
import { PersonalHero } from "@/components/home/PersonalHero";

export default function Home() {
  return (
    <>
      <HomeNavigation />
      <main>
        <PersonalHero />
        <CareerPaths />
        <CredibilityStrip />
        <FeaturedWork />
      </main>
      <HomeContact />
    </>
  );
}
