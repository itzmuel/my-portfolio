import test from "node:test";
import assert from "node:assert/strict";
import {
  matchRecruiterRequirements,
  resetDiscoverySelection,
  resolveRecruiterProfileCore,
} from "./recruiter-profile-core.ts";
import { PDFDocument } from "pdf-lib";
import { buildResumeDocument } from "./resume-document-core.ts";
import { renderResumePdf } from "./resume-pdf.ts";
import { recruiterCapabilities, recruiterRequirements, recruiterRoleProfiles } from "../data/recruiter.ts";
import { publicSoftwareProjectData } from "../data/projects.ts";
import { publicMarketingCampaigns } from "../data/marketing.ts";
import { publicProfessionalExperienceData } from "../data/experience.ts";

const publicCollections = {
  projects: publicSoftwareProjectData,
  campaigns: publicMarketingCampaigns,
  experience: publicProfessionalExperienceData,
  caseStudies: [],
};

const profileData = {
  identity: {
    name: "Samuel Onyenwe",
    professionalTitle: "Software Developer & Marketing Strategist",
    location: "Edmonton, Alberta, Canada",
    email: "samuel@example.com",
    linkedin: "https://www.linkedin.com/in/example",
    github: "https://github.com/example",
  },
  roles: recruiterRoleProfiles,
  capabilities: recruiterCapabilities,
  requirements: recruiterRequirements,
  collections: publicCollections,
  experience: publicProfessionalExperienceData,
  education: [],
  recognition: [],
  certifications: [],
};

test("resolves all nine public target profiles and the general overview", () => {
  const targetRoles = recruiterRoleProfiles.filter((role) => role.id !== "general");
  assert.equal(targetRoles.length, 9);
  assert.equal(resolveRecruiterProfileCore("general", profileData)?.role.id, "general");
  for (const role of targetRoles) {
    const profile = resolveRecruiterProfileCore(role.id, profileData);
    assert.equal(profile?.role.id, role.id);
    assert.ok(profile?.professionalSummary);
    assert.ok(profile?.capabilities.length > 0);
  }
});

test("returns null for unsupported or unpublished role profiles", () => {
  assert.equal(resolveRecruiterProfileCore("unknown-role", profileData), null);
  const hiddenRoleData = {
    ...profileData,
    roles: recruiterRoleProfiles.map((role) =>
      role.id === "brand-strategist" ? { ...role, publicVisibility: false } : role),
  };
  assert.equal(resolveRecruiterProfileCore("brand-strategist", hiddenRoleData), null);
});

test("resolves profile capabilities and evidence from sanitized public collections", () => {
  const profile = resolveRecruiterProfileCore("software-engineer", profileData);
  assert.ok(profile);
  assert.ok(profile.evidence.some((item) => item.type === "project" && item.id === "fixmycity"));
  assert.ok(profile.capabilities.every((capability) => capability.evidence.length > 0));
  assert.ok(profile.experience.every((item) => item.evidence.type === "experience"));
  const serializedProfile = JSON.stringify(profile);
  assert.doesNotMatch(serializedProfile, /verificationNotes|publicationPermission|visibility/);
});

test("matches selected requirements using available public evidence and stable order", () => {
  const availableCapabilities = recruiterCapabilities.map((capability) => ({
    id: capability.id,
    hasSupportingEvidence: capability.evidenceReferences.some((reference) => {
      const source = publicCollections[
        reference.type === "project" ? "projects" :
          reference.type === "campaign" ? "campaigns" : "experience"
      ];
      return source.some((record) => record.id === reference.id);
    }),
  }));
  const engineeringRequirement = recruiterRequirements.find(
    (requirement) => requirement.discipline === "Engineering",
  );
  assert.ok(engineeringRequirement);
  const results = matchRecruiterRequirements(
    recruiterRoleProfiles,
    availableCapabilities,
    recruiterRequirements,
    [engineeringRequirement.id, "not-a-requirement"],
  );
  assert.ok(results.length > 0);
  for (let index = 1; index < results.length; index += 1) {
    const previous = results[index - 1];
    const current = results[index];
    assert.ok(previous.supportingCount >= current.supportingCount);
    if (previous.supportingCount === current.supportingCount) {
      assert.ok(previous.relatedCount >= current.relatedCount);
      if (previous.relatedCount === current.relatedCount) {
        assert.ok(previous.role.displayOrder <= current.role.displayOrder);
      }
    }
  }
  assert.ok(results.every((item) => item.requirements.length === 1));
  assert.ok(results.some((item) => item.supportingCount > 0));
});

test("discovery reset clears both selected discipline and requirements", () => {
  assert.deepEqual(resetDiscoverySelection(), { discipline: null, requirementIds: [] });
});

test("HTML preview model uses the same resolved public profile content", () => {
  const profile = resolveRecruiterProfileCore("general", profileData);
  assert.ok(profile);
  const document = buildResumeDocument(profile);
  assert.equal(document.identity, profile.name);
  assert.equal(document.targetRole, profile.role.title);
  assert.equal(document.professionalSummary, profile.professionalSummary);
  assert.deepEqual(
    document.projectSections.map((item) => item.title),
    profile.evidence.filter((item) => item.type === "project").map((item) => item.title),
  );
  assert.deepEqual(
    document.campaignSections.map((item) => item.title),
    profile.evidence.filter((item) => item.type === "campaign").map((item) => item.title),
  );
  assert.doesNotMatch(JSON.stringify(document), /verificationNotes|publicationPermission/);
});

test("PDF renderer produces a valid selectable-text PDF for a real public profile", async () => {
  const profile = resolveRecruiterProfileCore("software-engineer", profileData);
  assert.ok(profile);
  const bytes = await renderResumePdf(buildResumeDocument(profile));
  assert.equal(new TextDecoder().decode(bytes.slice(0, 5)), "%PDF-");
  assert.ok(bytes.length > 1500);
  const parsedPdf = await PDFDocument.load(bytes);
  assert.ok(parsedPdf.getPageCount() >= 1);
  assert.equal(parsedPdf.getTitle(), `Software Engineer Resume | ${profile.name}`);
});
