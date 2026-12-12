export type CaseStudyDiscipline = "Engineering" | "Marketing" | "Multidisciplinary";
export type CaseStudyVisibility = "public" | "unpublished";

interface CaseStudySectionBase {
  id: string;
  heading: string;
  eyebrow?: string;
}

export type CaseStudySection =
  | (CaseStudySectionBase & { type: "narrative"; paragraphs: readonly string[] })
  | (CaseStudySectionBase & { type: "feature-grid"; items: readonly { title: string; description: string }[] })
  | (CaseStudySectionBase & { type: "workflow"; steps: readonly { title: string; description: string }[] })
  | (CaseStudySectionBase & { type: "architecture"; diagram?: "fixmycity-architecture"; groups: readonly { title: string; items: readonly string[] }[]; textAlternative: string })
  | (CaseStudySectionBase & { type: "gallery"; mode?: "engineering" | "marketing"; items: readonly { src: string; alt: string; title: string; description?: string; ratio?: "portrait" | "landscape" | "natural" }[] })
  | (CaseStudySectionBase & { type: "metrics"; description: string; outcomeIds: readonly string[] })
  | (CaseStudySectionBase & { type: "contribution"; role: string; description: string; outcomes: readonly string[] })
  | (CaseStudySectionBase & { type: "recognition"; title: string; description: string })
  | (CaseStudySectionBase & { type: "reflection"; items: readonly string[] });

export interface CaseStudyRecord {
  id: string;
  slug: string;
  discipline: CaseStudyDiscipline;
  sourceId: string;
  publicationStatus: "published";
  visibility: CaseStudyVisibility;
  title: string;
  subtitle: string;
  overview: string;
  seoDescription: string;
  heroMedia?: { src: string; alt: string };
  relatedIds: readonly string[];
  sections: readonly CaseStudySection[];
}

export interface PublicCaseStudyRecord {
  id: string;
  slug: string;
  discipline: CaseStudyDiscipline;
  sourceId: string;
  title: string;
  subtitle: string;
  overview: string;
  seoDescription: string;
  heroMedia?: { src: string; alt: string };
  relatedIds: readonly string[];
  sections: readonly CaseStudySection[];
}
