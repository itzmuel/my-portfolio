import type { AssistantMode } from "@/types/assistant";

export type CanonicalExternalIntent =
  | "technical-background"
  | "marketing-background"
  | "mobile-development"
  | "full-stack-development"
  | "power-platform-automation"
  | "product-management"
  | "project-comparison"
  | "role-summary"
  | "public-resume-recommendations"
  | "multilingual-portfolio-answer";

const privateContentPatterns = [
  /\b(?:job description|recruiter notes|confidential|private document|internal notes|my notes|notes about me|uploaded résumé|uploaded resume|my résumé|my resume|my cv|attached document)\b/i,
  /\b(?:description de poste|notes confidentielles|mon cv|mon curriculum vitae|document privé)\b/i,
  /\b(?:descripción del puesto|notas confidenciales|mi currículum|mi cv|documento privado)\b/i,
  /\b(?:stellenbeschreibung|vertrauliche notizen|mein lebenslauf|privates dokument)\b/i,
];

export function containsPrivateRecruiterContent(text: string): boolean {
  return privateContentPatterns.some((pattern) => pattern.test(text));
}

export function classifyExternalIntent(
  mode: AssistantMode,
  latest: string,
): CanonicalExternalIntent | null {
  if (mode === "job-description" || containsPrivateRecruiterContent(latest)) return null;
  const text = latest.toLocaleLowerCase();
  if (mode === "resume-recommendation" ||
      /\b(?:public résumé|public resume|his résumé|his resume|public cv|public curriculum vitae)\b/i.test(text) ||
      /\b(?:cv public|curriculum vitae public|currículum público|öffentlicher lebenslauf)\b/i.test(text)) {
    return "public-resume-recommendations";
  }
  if (mode === "role-exploration") return "role-summary";
  if (/\b(?:compare|comparison|comparez|comparer|compara|comparar|vergleiche|vergleich)\b/i.test(text) &&
      /\b(?:project|projects|campaign|case study|projet|projets|campagne|proyecto|proyectos|campaña|kampagne|projekte)\b/i.test(text)) {
    return "project-comparison";
  }
  if (/\b(?:power platform|power apps|power automate|power bi|automatisation|automatización|automatisierung)\b/i.test(text)) {
    return "power-platform-automation";
  }
  if (/\b(?:mobile development|mobile developer|mobile app|développement mobile|développeur mobile|desarrollo móvil|desarrollador móvil|mobile entwicklung|mobilentwicklung)\b/i.test(text)) {
    return "mobile-development";
  }
  if (/\b(?:full[- ]stack|front[- ]end and back[- ]end|développement full stack|desarrollo full stack|fullstack)\b/i.test(text)) {
    return "full-stack-development";
  }
  if (/\b(?:product management|product manager|gestion de produit|gestion de produits|gestión de producto|produktmanagement|produktmanager)\b/i.test(text)) {
    return "product-management";
  }
  if (/\b(?:marketing background|marketing experience|brand strategy|marketing campaigns|parcours marketing|stratégie de marque|expérience marketing|experiencia de marketing|estrategia de marca|marketing-erfahrung|markenstrategie)\b/i.test(text)) {
    return "marketing-background";
  }
  if (/\b(?:technical background|technical experience|software development|software engineering|compétences techniques|parcours technique|expérience en développement|desarrollo de software|ingeniería de software|experiencia técnica|technischer hintergrund|softwareentwicklung|softwaretechnik)\b/i.test(text)) {
    return "technical-background";
  }
  if (/\b(?:professional summary|role summary|profil professionnel|résumé professionnel|resumen profesional|berufliches profil)\b/i.test(text)) {
    return "role-summary";
  }
  const multilingualPortfolioQuestion =
    (/[¿¡ñáíóúäöüßàâçéèêëîïôûùüÿœ]/i.test(text) ||
      /\b(?:welche|erfahrung|fähigkeiten|projekte|lebenslauf)\b/i.test(text)) &&
    /\b(?:portfolio|experiencia|competencias|proyectos|parcours|compétences|projets|erfahrung|fähigkeiten|projekte|lebenslauf)\b/i.test(text);
  return multilingualPortfolioQuestion ? "multilingual-portfolio-answer" : null;
}
