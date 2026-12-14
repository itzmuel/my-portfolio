import { portfolioProfile } from "@/data/profile";
import { siteOrigin } from "@/lib/site-metadata";

export function ProfileStructuredData() {
  const origin = siteOrigin();
  if (!origin) return null;
  const person = {
    "@type": "Person",
    "@id": `${origin}/#person`,
    name: portfolioProfile.name,
    jobTitle: portfolioProfile.role,
    address: {
      "@type": "PostalAddress",
      addressLocality: portfolioProfile.publicLocation.city,
      addressRegion: portfolioProfile.publicLocation.province,
      addressCountry: portfolioProfile.publicLocation.country,
    },
    sameAs: [portfolioProfile.links.github, portfolioProfile.links.linkedin],
  };
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      person,
      { "@type": "WebSite", "@id": `${origin}/#website`, url: origin, name: `${portfolioProfile.name} | Portfolio`, author: { "@id": person["@id"] } },
      { "@type": "ProfilePage", "@id": `${origin}/#profile`, url: origin, mainEntity: { "@id": person["@id"] } },
    ],
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

export function BreadcrumbStructuredData({ parent, current }: {
  parent: { name: string; path: string };
  current: { name: string; path: string };
}) {
  const origin = siteOrigin();
  if (!origin) return null;
  const data = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: origin },
      { "@type": "ListItem", position: 2, name: parent.name, item: new URL(parent.path, origin).href },
      { "@type": "ListItem", position: 3, name: current.name, item: new URL(current.path, origin).href },
    ],
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

export function CreativeWorkStructuredData({ name, description, path }: {
  name: string;
  description: string;
  path: string;
}) {
  const origin = siteOrigin();
  if (!origin) return null;
  const data = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name,
    description,
    url: new URL(path, origin).href,
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
