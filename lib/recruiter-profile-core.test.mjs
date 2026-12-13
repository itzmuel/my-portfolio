import test from "node:test";
import assert from "node:assert/strict";
import {
  matchRecruiterRequirements,
  resetDiscoverySelection,
  resolveRecruiterProfileCore,
  resolveRecruiterProfileOrGeneralCore,
} from "./recruiter-profile-core.ts";
import { resolveTypedEvidenceMany } from "./public-evidence-core.ts";
import { PDFArray, PDFDocument, PDFRawStream, decodePDFRawStream } from "pdf-lib";
import { buildResumeDocument } from "./resume-document-core.ts";
import { renderResumePdf } from "./resume-pdf.ts";
import { discoveryDisciplines, recruiterCapabilities, recruiterRequirements, recruiterRoleProfiles } from "../data/recruiter.ts";
import { publicSoftwareProjectData } from "../data/projects.ts";
import { publicMarketingCampaigns } from "../data/marketing.ts";
import {
  professionalExperience,
  publicExperienceTimelineIds,
  publicProfessionalExperienceData,
  selectPublicProfessionalExperience,
} from "../data/experience.ts";
import { resolveEligibleResumeVariants } from "./resume-variant-core.ts";
import { formatEmploymentPeriod } from "./employment-dates-core.ts";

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
  discoveryDisciplines,
  capabilities: recruiterCapabilities,
  requirements: recruiterRequirements,
  collections: publicCollections,
  experience: publicProfessionalExperienceData,
  education: [],
  recognition: [],
  certifications: [],
};

function extractTextByPage(parsedPdf) {
  return parsedPdf.getPages().map((page) => {
    const contents = page.node.Contents();
    const streams = contents instanceof PDFArray
      ? contents.asArray()
      : contents ? [contents] : [];
    return streams.flatMap((object) => {
      const stream = object instanceof PDFRawStream
        ? object
        : object instanceof PDFArray ? undefined : parsedPdf.context.lookupMaybe(object, PDFRawStream);
      return stream ? [new TextDecoder().decode(decodePDFRawStream(stream).decode())] : [];
    });
  }).map((streams) => [...streams.join("\n").matchAll(/<([0-9A-F]+)> Tj/g)]
    .map(([, hex]) => new TextDecoder("windows-1252").decode(
      new Uint8Array(hex.match(/.{2}/g).map((byte) => Number.parseInt(byte, 16))),
    ))
    .join(" "));
}

function extractTextFromPdf(parsedPdf) {
  return extractTextByPage(parsedPdf).join(" ");
}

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

test("employment periods only show Present for explicitly current roles", () => {
  assert.equal(
    formatEmploymentPeriod({ employmentStatus: "completed", startDate: "2020" }),
    "2020",
  );
  assert.equal(
    formatEmploymentPeriod({ employmentStatus: "current", startDate: "2020" }),
    "2020 – Present",
  );
  assert.equal(
    formatEmploymentPeriod({ employmentStatus: "unknown", startDate: "2020" }),
    "2020",
  );
});

test("résumé keywords use only the employment records actually selected for the résumé", () => {
  const experience = publicProfessionalExperienceData.map((item) =>
    item.id === "fidelity-bank-production-sales-intern"
      ? { ...item, technologies: ["Later employment keyword"] }
      : item,
  );
  const profile = resolveRecruiterProfileCore("general", {
    ...profileData,
    experience,
    collections: { ...publicCollections, experience },
  });
  assert.ok(profile);
  assert.equal(profile.experience.length, 3);
  assert.ok(!profile.skillKeywords.flatMap((group) => group.items).includes("Later employment keyword"));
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

test("unsupported role requests safely fall back to the public general profile", () => {
  assert.equal(resolveRecruiterProfileOrGeneralCore("unknown-role", profileData)?.role.id, "general");
  assert.equal(resolveRecruiterProfileOrGeneralCore(undefined, profileData)?.role.id, "general");
});

test("public experience eligibility is separate from chronology configuration", () => {
  const newlyAuthorized = {
    id: "newly-authorized-experience",
    role: "Application Developer",
    organization: "New organization",
    publicVisibility: true,
    employmentStatus: "completed",
    verificationSources: [{ kind: "owner", status: "verified", label: "Owner-confirmed" }],
    verificationStatus: "verified",
    verificationNotes: [],
  };
  const records = [...professionalExperience, newlyAuthorized];
  const selected = selectPublicProfessionalExperience(records, publicExperienceTimelineIds);
  assert.ok(selected.some((record) => record.id === newlyAuthorized.id));
  assert.equal(selected.at(-1)?.id, newlyAuthorized.id);
  assert.ok(!selected.some((record) => record.id === "supremelink-technician"));
});

test("resolves separate featured and supporting evidence from sanitized public collections", () => {
  const profile = resolveRecruiterProfileCore("software-engineer", profileData);
  assert.ok(profile);
  const allPortfolioEvidence = [...profile.featuredEvidence, ...profile.supportingEvidence];
  assert.ok(profile.featuredEvidence.some((item) => item.type === "project" && item.id === "fixmycity"));
  assert.ok(profile.supportingEvidence.every((item) => item.type !== "experience"));
  assert.ok(profile.capabilities.every((capability) => capability.evidence.length > 0));
  assert.ok(profile.experience.every((item) => item.evidence.type === "experience"));
  const serializedProfile = JSON.stringify(profile);
  assert.doesNotMatch(serializedProfile, /verificationNotes|publicationPermission|visibility/);
  assert.equal(
    allPortfolioEvidence.filter((item) => item.type === "project" && item.id === "ow-couture").length,
    1,
  );
  assert.ok(profile.skillKeywords.every((group) => group.items.length > 0));
  assert.ok(profile.capabilities.every((capability) => capability.evidence.length > 0));
});

test("matches selected requirements using available public evidence and stable order", () => {
  const availableCapabilities = recruiterCapabilities.map((capability) => ({
    id: capability.id,
    evidence: resolveTypedEvidenceMany(capability.evidenceReferences, publicCollections),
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
  assert.ok(results.some((item) => item.requirements.some((requirement) => requirement.evidence.length > 0)));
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
    profile.resumeEvidence.filter((item) => item.type === "project").map((item) => item.title),
  );
  assert.deepEqual(
    document.campaignSections.map((item) => item.title),
    profile.resumeEvidence.filter((item) => item.type === "campaign").map((item) => item.title),
  );
  assert.deepEqual(document.skillGroups.map((group) => group.title), profile.skillKeywords.map((group) => group.title));
  assert.doesNotMatch(JSON.stringify(document), /verificationNotes|publicationPermission/);
  assert.ok(document.employmentSections.every((item) => !item.period.endsWith(" – ")));
});

test("résumé campaign outcomes retain metric labels and campaign-level attribution", () => {
  const profile = resolveRecruiterProfileCore("brand-strategist", profileData);
  assert.ok(profile);
  const document = buildResumeDocument(profile);
  const helgg = document.campaignSections.find((item) => item.title === "Helgg e-mobility");
  assert.match(helgg?.campaignOutcome ?? "", /Pre-launch sign-ups/i);
  assert.match(helgg?.campaignOutcome ?? "", /campaign-level outcome/i);
  assert.match(helgg?.campaignOutcome ?? "", /not attributed solely to Samuel/i);
});

test("static résumé variants require confirmed, public, regular files inside the résumé directory", () => {
  const candidates = [
    { id: "valid", relevantRoleIds: ["software-engineer"], filePath: "/resumes/software.pdf", format: "pdf", publicationPermission: "confirmed", publicVisibility: true },
    { id: "eligible-other-role", relevantRoleIds: [], filePath: "/resumes/general.pdf", format: "pdf", publicationPermission: "confirmed", publicVisibility: true },
    { id: "unpublished", relevantRoleIds: ["software-engineer"], filePath: "/resumes/hidden.pdf", format: "pdf", publicationPermission: "unconfirmed", publicVisibility: true },
    { id: "hidden", relevantRoleIds: ["software-engineer"], filePath: "/resumes/private.pdf", format: "pdf", publicationPermission: "confirmed", publicVisibility: false },
    { id: "wrong-role", relevantRoleIds: ["brand-strategist"], filePath: "/resumes/other-role.pdf", format: "pdf", publicationPermission: "confirmed", publicVisibility: true },
    { id: "remote", relevantRoleIds: ["software-engineer"], filePath: "https://example.com/resume.pdf", format: "pdf", publicationPermission: "confirmed", publicVisibility: true },
    { id: "traversal", relevantRoleIds: ["software-engineer"], filePath: "/resumes/../secret.pdf", format: "pdf", publicationPermission: "confirmed", publicVisibility: true },
    { id: "nested", relevantRoleIds: ["software-engineer"], filePath: "/resumes/subdir/private.pdf", format: "pdf", publicationPermission: "confirmed", publicVisibility: true },
    { id: "missing", relevantRoleIds: ["software-engineer"], filePath: "/resumes/missing.pdf", format: "pdf", publicationPermission: "confirmed", publicVisibility: true },
  ];
  const eligible = resolveEligibleResumeVariants(
    candidates,
    "software-engineer",
    "C:\\public",
    (path) => path.endsWith("software.pdf") || path.endsWith("general.pdf")
      ? {
          canonicalPublicRoot: "C:\\public",
          canonicalRoot: "C:\\public\\resumes",
          canonicalFile: path,
          isRegularFile: true,
        }
      : null,
  );
  assert.deepEqual(eligible.map((item) => item.id), ["valid", "eligible-other-role"]);

  const outsideDirectory = resolveEligibleResumeVariants(
    candidates.slice(0, 1),
    "software-engineer",
    "C:\\public",
    () => ({
      canonicalPublicRoot: "C:\\public",
      canonicalRoot: "C:\\public\\resumes",
      canonicalFile: "C:\\private\\software.pdf",
      isRegularFile: true,
    }),
  );
  assert.deepEqual(outsideDirectory, []);

  const directoryInsteadOfFile = resolveEligibleResumeVariants(
    candidates.slice(0, 1),
    "software-engineer",
    "C:\\public",
    (path) => ({
      canonicalPublicRoot: "C:\\public",
      canonicalRoot: "C:\\public\\resumes",
      canonicalFile: path,
      isRegularFile: false,
    }),
  );
  assert.deepEqual(directoryInsteadOfFile, []);

  const unsafeResumeDirectory = resolveEligibleResumeVariants(
    candidates.slice(0, 1),
    "software-engineer",
    "C:\\public",
    () => ({
      canonicalPublicRoot: "C:\\public",
      canonicalRoot: "C:\\private\\resumes",
      canonicalFile: "C:\\private\\resumes\\software.pdf",
      isRegularFile: true,
    }),
  );
  assert.deepEqual(unsafeResumeDirectory, []);
});

test("all ten generated profile PDFs use Letter pages, readable content and clickable contacts", async () => {
  for (const role of recruiterRoleProfiles) {
    const profile = resolveRecruiterProfileCore(role.id, profileData);
    assert.ok(profile);
    const document = buildResumeDocument(profile);
    const bytes = await renderResumePdf(document);
    assert.equal(new TextDecoder().decode(bytes.slice(0, 5)), "%PDF-");
    const parsedPdf = await PDFDocument.load(bytes);
    assert.ok(parsedPdf.getPageCount() >= 1);
    assert.equal(parsedPdf.getTitle(), `${role.title} Resume | ${profile.name}`);
    const extractedText = extractTextFromPdf(parsedPdf);
    assert.ok(extractedText.includes(profile.name));
    assert.ok(extractedText.includes(role.title));
    for (const page of parsedPdf.getPages()) {
      assert.deepEqual(page.getSize(), { width: 612, height: 792 });
    }
    assert.equal(parsedPdf.getPages()[0].node.Annots()?.size(), 3);
    assert.ok(bytes.length > 1500);
  }
});

test("PDF renderer supports explicitly requested A4 pages", async () => {
  const profile = resolveRecruiterProfileCore("software-engineer", profileData);
  assert.ok(profile);
  const bytes = await renderResumePdf(buildResumeDocument(profile), "a4");
  const parsedPdf = await PDFDocument.load(bytes);
  assert.deepEqual(parsedPdf.getPages()[0].getSize(), { width: 595.28, height: 841.89 });
});

test("PDF output preserves readable resume text and wraps long tokens", async () => {
  const profile = resolveRecruiterProfileCore("software-engineer", profileData);
  assert.ok(profile);
  const document = buildResumeDocument(profile);
  document.projectSections = [{
    title: "Long token",
    category: "Software",
    summary: "Readable résumé text with café, smart quotes, and aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
    technologies: [],
  }];
  const bytes = await renderResumePdf(document);
  const parsedPdf = await PDFDocument.load(bytes);
  const extractedText = extractTextFromPdf(parsedPdf);
  assert.match(extractedText, /Readable resume text with cafe/);
});

test("PDF output makes unsupported Unicode code points explicit", async () => {
  const profile = resolveRecruiterProfileCore("software-engineer", profileData);
  assert.ok(profile);
  const document = buildResumeDocument(profile);
  document.identity = "Samuel 李";
  const bytes = await renderResumePdf(document);
  const parsedPdf = await PDFDocument.load(bytes);
  assert.match(extractTextFromPdf(parsedPdf), /Samuel \[U\+674E\]/);
});

test("PDF section headings stay with the first entry and meaningful content line", async () => {
  const profile = resolveRecruiterProfileCore("software-engineer", profileData);
  assert.ok(profile);
  const document = buildResumeDocument(profile);
  document.skillGroups = [{
    title: "Long lead-in",
    items: Array.from({ length: 420 }, (_, index) => `Capability${index}`),
  }];
  const bytes = await renderResumePdf(document);
  const parsedPdf = await PDFDocument.load(bytes);
  const experiencePage = extractTextByPage(parsedPdf).find((text) => text.includes("PROFESSIONAL EXPERIENCE"));
  assert.ok(experiencePage);
  assert.match(experiencePage, /Application Developer/);
  assert.match(experiencePage, /business applications and workflow solutions/);
});
