import type { PublicCampaignOutcome } from "@/types/portfolio";

export function formatCampaignMetric(outcome: PublicCampaignOutcome): string | undefined {
  if (typeof outcome.numericValue === "number") {
    const prefix = outcome.displayPrefix ?? "";
    const suffix = outcome.displaySuffix ?? "";
    return `${prefix}${outcome.numericValue.toLocaleString("en-CA")}${suffix}`;
  }

  return outcome.qualitativeDescription;
}

export function formatCampaignMetricWithLabel(outcome: PublicCampaignOutcome): string | undefined {
  const value = formatCampaignMetric(outcome);
  if (!value) return undefined;
  return outcome.displayLabel ? `${value} · ${outcome.displayLabel}` : value;
}
