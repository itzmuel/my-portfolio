export function deduplicateEvidenceReferences(references) {
  const seen = new Set();
  return references.filter((reference) => {
    if (!reference || !reference.type || !reference.id) return false;
    const key = `${reference.type}:${reference.id}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function resolveTypedEvidence(reference, collections) {
  if (!reference?.type || !reference?.id) return null;

  if (reference.type === "project") {
    const project = (collections.projects ?? []).find((item) =>
      item.id === reference.id
      && item.visibility === "public"
      && item.verificationStatus === "verified",
    );
    if (!project) return null;
    return {
      id: project.id,
      type: "project",
      title: project.name,
      summary: project.summary ?? project.category,
      destination: project.caseStudyUrl ?? project.liveDemoUrl ?? project.repository ?? `/developer/projects#project-${project.id}`,
      technologies: project.technologies,
    };
  }

  if (reference.type === "campaign") {
    const campaign = (collections.campaigns ?? []).find((item) =>
      item.id === reference.id
      && item.visibility === "public"
      && item.publicationPermission === "confirmed"
      && item.verificationStatus === "verified",
    );
    if (!campaign) return null;
    return {
      id: campaign.id,
      type: "campaign",
      title: campaign.title,
      summary: campaign.summary,
      destination: campaign.externalCampaignUrl ?? campaign.caseStudyUrl ?? `/marketing#campaign-${campaign.id}`,
    };
  }

  const experience = (collections.experience ?? []).find((item) =>
    item.id === reference.id
    && item.publicVisibility === true
    && item.verificationStatus === "verified",
  );
  if (!experience) return null;
  return {
    id: experience.id,
    type: "experience",
    title: `${experience.role} · ${experience.organization}`,
    summary: experience.summary ?? `${experience.startDate ?? ""}${experience.endDate ? ` – ${experience.endDate}` : ""}`.trim(),
    destination: `/about#experience-${experience.id}`,
    technologies: experience.technologies,
  };
}

export function resolveTypedEvidenceMany(references, collections) {
  return deduplicateEvidenceReferences(references)
    .map((reference) => resolveTypedEvidence(reference, collections))
    .filter(Boolean);
}
