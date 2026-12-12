import test from "node:test";
import assert from "node:assert/strict";
import {
  deduplicateEvidenceReferences,
  resolveTypedEvidence,
  resolveTypedEvidenceMany,
} from "./public-evidence-core.ts";

const [
  { publicSoftwareProjectData, selectPublicSoftwareProjects, softwareProjects },
  { marketingCampaigns, publicMarketingCampaigns, selectPublicMarketingCampaigns },
  { professionalExperience, publicProfessionalExperienceData },
  { publicCaseStudyDestinations },
  { aboutProfile, careerInterestCategories },
] = await Promise.all([
  import("../data/projects.ts"),
  import("../data/marketing.ts"),
  import("../data/experience.ts"),
  import("../data/case-studies/public-destinations.ts"),
  import("../data/about.ts"),
]);

const realCollections = {
  projects: publicSoftwareProjectData,
  campaigns: publicMarketingCampaigns,
  experience: publicProfessionalExperienceData,
  caseStudies: publicCaseStudyDestinations,
};

const fixtures = {
  projects: [
    {
      id: "shared-id",
      name: "Public Project",
      summary: "Project summary",
      category: "Web",
      repository: "https://github.com/example/project",
    },
    {
      id: "priority",
      name: "Priority Project",
      summary: "Project summary",
      category: "Web",
      caseStudyUrl: "/developer/fixmycity",
      liveDemoUrl: "https://demo.example.com",
      repository: "https://github.com/example/project",
    },
    {
      id: "demo-fallback",
      name: "Demo Fallback",
      summary: "Project summary",
      category: "Web",
      caseStudyUrl: "/developer/not-published",
      liveDemoUrl: "https://demo.example.com",
      repository: "https://github.com/example/project",
    },
    {
      id: "repository-fallback",
      name: "Repository Fallback",
      summary: "Project summary",
      category: "Web",
      repository: "https://github.com/example/project",
    },
    {
      id: "anchor-fallback",
      name: "Anchor Fallback",
      summary: "Project summary",
      category: "Web",
    },
  ],
  campaigns: [
    {
      id: "shared-id",
      title: "Public Campaign",
      summary: "Campaign summary",
      category: "Brand activation",
    },
    {
      id: "campaign-case-study",
      title: "Published Campaign",
      summary: "Campaign summary",
      category: "Brand activation",
      caseStudyUrl: "/marketing/flying-fish-pool-party",
      externalCampaignUrl: "https://campaign.example.com",
    },
    {
      id: "campaign-external",
      title: "External Campaign",
      summary: "Campaign summary",
      category: "Brand activation",
      externalCampaignUrl: "https://campaign.example.com",
    },
    {
      id: "campaign-anchor",
      title: "Anchor Campaign",
      summary: "Campaign summary",
      category: "Brand activation",
      caseStudyUrl: "/marketing/not-published",
    },
  ],
  experience: [
    {
      id: "experience-valid",
      role: "Developer",
      organization: "Example",
      summary: "Experience summary",
      startDate: "2024",
    },
  ],
  caseStudies: [
    { type: "project", sourceId: "priority", destination: "/developer/fixmycity" },
    { type: "campaign", sourceId: "campaign-case-study", destination: "/marketing/flying-fish-pool-party" },
  ],
};

test("resolves typed project and campaign references with colliding IDs", () => {
  const project = resolveTypedEvidence({ type: "project", id: "shared-id" }, fixtures);
  const campaign = resolveTypedEvidence({ type: "campaign", id: "shared-id" }, fixtures);

  assert.equal(project?.type, "project");
  assert.equal(project?.title, "Public Project");
  assert.equal(campaign?.type, "campaign");
  assert.equal(campaign?.title, "Public Campaign");
});

test("returns null for missing records and unsupported evidence types", () => {
  assert.equal(resolveTypedEvidence({ type: "project", id: "missing" }, fixtures), null);
  assert.equal(resolveTypedEvidence({ type: "campaign", id: "missing" }, fixtures), null);
  assert.equal(resolveTypedEvidence({ type: "experience", id: "missing" }, fixtures), null);
  assert.equal(resolveTypedEvidence({ type: "unsupported", id: "shared-id" }, fixtures), null);
});

test("deduplicates evidence by both type and ID", () => {
  const references = [
    { type: "project", id: "shared-id" },
    { type: "project", id: "shared-id" },
    { type: "campaign", id: "shared-id" },
  ];

  assert.deepEqual(deduplicateEvidenceReferences(references), [
    { type: "project", id: "shared-id" },
    { type: "campaign", id: "shared-id" },
  ]);
  assert.deepEqual(
    resolveTypedEvidenceMany(references, fixtures).map((item) => `${item.type}:${item.id}`),
    ["project:shared-id", "campaign:shared-id"],
  );
});

test("prefers published case studies, verified external destinations, then stable anchors", () => {
  assert.equal(
    resolveTypedEvidence({ type: "project", id: "priority" }, fixtures)?.destination,
    "/developer/fixmycity",
  );
  assert.equal(
    resolveTypedEvidence({ type: "project", id: "demo-fallback" }, fixtures)?.destination,
    "https://demo.example.com",
  );
  assert.equal(
    resolveTypedEvidence({ type: "project", id: "repository-fallback" }, fixtures)?.destination,
    "https://github.com/example/project",
  );
  assert.equal(
    resolveTypedEvidence({ type: "project", id: "anchor-fallback" }, fixtures)?.destination,
    "/developer/projects#project-anchor-fallback",
  );
  assert.equal(
    resolveTypedEvidence({ type: "campaign", id: "campaign-case-study" }, fixtures)?.destination,
    "/marketing/flying-fish-pool-party",
  );
  assert.equal(
    resolveTypedEvidence({ type: "campaign", id: "campaign-external" }, fixtures)?.destination,
    "https://campaign.example.com",
  );
  assert.equal(
    resolveTypedEvidence({ type: "campaign", id: "campaign-anchor" }, fixtures)?.destination,
    "/marketing#campaign-campaign-anchor",
  );
});

test("real public selectors resolve all requested evidence records", () => {
  const references = [
    { type: "project", id: "fixmycity" },
    { type: "project", id: "ow-couture" },
    { type: "campaign", id: "ow-couture" },
    { type: "campaign", id: "flying-fish-pool-party" },
    { type: "campaign", id: "castle-lite-nba-24" },
    { type: "campaign", id: "helgg-e-mobility" },
    { type: "experience", id: "itwize-application-developer" },
    { type: "experience", id: "maxx-connection-brand-strategist" },
  ];

  const resolved = resolveTypedEvidenceMany(references, realCollections);
  assert.deepEqual(
    resolved.map((item) => `${item.type}:${item.id}`),
    references.map((reference) => `${reference.type}:${reference.id}`),
  );

  const projectOwCouture = resolveTypedEvidence(
    { type: "project", id: "ow-couture" },
    realCollections,
  );
  const campaignOwCouture = resolveTypedEvidence(
    { type: "campaign", id: "ow-couture" },
    realCollections,
  );
  assert.equal(projectOwCouture?.type, "project");
  assert.equal(projectOwCouture?.title, "OW Couture");
  assert.equal(campaignOwCouture?.type, "campaign");
  assert.equal(campaignOwCouture?.title, "OW Couture");
  assert.notEqual(projectOwCouture?.summary, campaignOwCouture?.summary);

  assert.deepEqual(
    resolved.map((item) => item.destination),
    [
      "/developer/fixmycity",
      "/developer/projects#project-ow-couture",
      "/marketing#campaign-ow-couture",
      "/marketing/flying-fish-pool-party",
      "/marketing#campaign-castle-lite-nba-24",
      "/marketing#campaign-helgg-e-mobility",
      "/about#experience-itwize-application-developer",
      "/about#experience-maxx-connection-brand-strategist",
    ],
  );
});

test("the public projections exclude unpublished and unauthorized records", () => {
  const publicProjectIds = new Set(publicSoftwareProjectData.map((item) => item.id));
  assert.deepEqual(
    selectPublicSoftwareProjects(softwareProjects).map((item) => item.id),
    [...publicProjectIds],
  );
  const unpublishedProject = {
    ...softwareProjects[0],
    id: "unpublished-test-project",
    visibility: "unconfirmed",
  };
  assert.equal(selectPublicSoftwareProjects([unpublishedProject]).length, 0);
  assert.equal(
    resolveTypedEvidence(
      { type: "project", id: unpublishedProject.id },
      realCollections,
    ),
    null,
  );

  const publicCampaignIds = new Set(publicMarketingCampaigns.map((item) => item.id));
  assert.deepEqual(
    selectPublicMarketingCampaigns(marketingCampaigns).map((item) => item.id),
    [...publicCampaignIds],
  );
  const unauthorizedCampaign = {
    ...marketingCampaigns[0],
    id: "unauthorized-test-campaign",
    publicationPermission: "not-permitted",
  };
  assert.equal(selectPublicMarketingCampaigns([unauthorizedCampaign]).length, 0);
  assert.equal(
    resolveTypedEvidence(
      { type: "campaign", id: unauthorizedCampaign.id },
      realCollections,
    ),
    null,
  );

  const publicExperienceIds = new Set(
    publicProfessionalExperienceData.map((item) => item.id),
  );
  const unpublishedExperience = professionalExperience.filter(
    (item) =>
      item.publicVisibility !== true ||
      item.verificationStatus !== "verified",
  );
  assert.ok(unpublishedExperience.length > 0);
  for (const experience of unpublishedExperience) {
    assert.equal(publicExperienceIds.has(experience.id), false);
    assert.equal(
      resolveTypedEvidence({ type: "experience", id: experience.id }, realCollections),
      null,
    );
  }
});

test("sanitized campaign projections resolve without rechecking removed fields", () => {
  const campaign = publicMarketingCampaigns.find(
    (item) => item.id === "flying-fish-pool-party",
  );
  assert.ok(campaign);
  assert.equal("visibility" in campaign, false);
  assert.equal("publicationPermission" in campaign, false);
  assert.equal("verificationStatus" in campaign, false);
  assert.ok(
    resolveTypedEvidence(
      { type: "campaign", id: "flying-fish-pool-party" },
      realCollections,
    ),
  );
});

test("resolved project, campaign and experience evidence omits internal details", () => {
  const resolved = [
    resolveTypedEvidence({ type: "project", id: "fixmycity" }, realCollections),
    resolveTypedEvidence({ type: "campaign", id: "ow-couture" }, realCollections),
    resolveTypedEvidence(
      { type: "experience", id: "itwize-application-developer" },
      realCollections,
    ),
  ];

  for (const evidence of resolved) {
    assert.ok(evidence);
    assert.equal("verificationNotes" in evidence, false);
    assert.equal("verificationSources" in evidence, false);
    assert.equal("publicVisibility" in evidence, false);
  }
  assert.equal(
    JSON.stringify(resolved).includes("Employment type and location remain unspecified"),
    false,
  );
});

test("centralized About featured work resolves all three approved records", () => {
  const work = aboutProfile.featuredWorkPresentations.map((presentation) => ({
    presentation,
    evidence: resolveTypedEvidence(presentation.evidence, realCollections),
  }));
  assert.deepEqual(
    work.map((item) => item.evidence?.title),
    ["FixMyCity", "Flying Fish Pool Party", "OW Couture"],
  );
});

test("all nine public career interests remain visible with optional evidence", () => {
  const publicInterests = careerInterestCategories.flatMap((category) =>
    category.interests.filter((interest) => interest.publicVisibility),
  );
  assert.equal(publicInterests.length, 9);

  const interestsWithEvidence = publicInterests.map((interest) => ({
    interest,
    evidence: resolveTypedEvidenceMany(interest.evidence ?? [], realCollections),
  }));
  assert.equal(interestsWithEvidence.length, 9);
  assert.ok(interestsWithEvidence.every(({ interest }) => interest.publicVisibility));
});
