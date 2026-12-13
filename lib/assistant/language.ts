export type AssistantLanguage = "en" | "fr" | "es" | "de";

export function detectResponseLanguage(text: string): AssistantLanguage {
  if (/[äöüß]/i.test(text) || /\b(?:welche|verwendet|sind|berufserfahrung|erfahrung)\b/i.test(text)) return "de";
  if (/[¿¡ñáíóú]/i.test(text) || /\b(?:qué|cuáles|tecnologías|experiencia|requisitos)\b/i.test(text)) return "es";
  if (/[àâçéèêëîïôûùüÿœ]/i.test(text) || /\b(?:quelles?|comment|expérience|exigences)\b/i.test(text)) return "fr";
  return "en";
}
