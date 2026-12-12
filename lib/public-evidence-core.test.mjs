import test from "node:test";
import assert from "node:assert/strict";
import {
  deduplicateEvidenceReferences,
  resolveTypedEvidence,
  resolveTypedEvidenceMany,
} from "./public-evidence-core.mjs";

const collections = {
  projects: [
    { id: "shared-id", name: "Public Project", summary: "Project summary", category: "Web", visibility: "public", verificationStatus: "verified", caseStudyUrl: "/developer/shared-id" },
    { id: "missing", name: "Unpublished Project", summary: "Hidden", category: "Web", visibility: "unconfirmed", verificationStatus: "needs-owner-confirmation" },
  ],
  campaigns: [
    { id: "shared-id", title: "Public Campaign", summary: "Campaign summary", visibility: "public", publicationPermission: "confirmed", verificationStatus: "verified" },
    { id: "campaign-hidden", title: "Unpublished Campaign", summary: "Hidden", visibility: "public", publicationPermission: "not-confirmed", verificationStatus: "verified" },
  ],
  experience: [
    { id: "experience-valid", role: "Developer", organization: "Example", summary: "Experience summary", publicVisibility: true, verificationStatus: "verified", startDate: "2024" },
    { id: "experience-hidden", role: "Hidden", organization: "Example", publicVisibility: false, verificationStatus: "verified" },
  ],
};

test("typed project reference resolves only project evidence", () => {
  const result = resolveTypedEvidence({ type: "project", id: "shared-id" }, collections);
  assert.equal(result.type, "project");
  assert.equal(result.title, "Public Project");
  assert.equal(result.destination, "/developer/shared-id");
});

test("typed campaign reference resolves only campaign evidence", () => {
  const result = resolveTypedEvidence({ type: "campaign", id: "shared-id" }, collections);
  assert.equal(result.type, "campaign");
  assert.equal(result.title, "Public Campaign");
  assert.equal(result.destination, "/marketing#campaign-shared-id");
});

test("missing and unpublished evidence returns null", () => {
  assert.equal(resolveTypedEvidence({ type: "project", id: "missing" }, collections), null);
  assert.equal(resolveTypedEvidence({ type: "campaign", id: "not-present" }, collections), null);
  assert.equal(resolveTypedEvidence({ type: "campaign", id: "campaign-hidden" }, collections), null);
  assert.equal(resolveTypedEvidence({ type: "experience", id: "experience-hidden" }, collections), null);
});

test("experience evidence requires public visibility and verified status", () => {
  assert.equal(resolveTypedEvidence({ type: "experience", id: "experience-valid" }, collections).title, "Developer · Example");
  assert.equal(resolveTypedEvidence({ type: "experience", id: "experience-hidden" }, collections), null);
});

test("evidence deduplicates by type and ID", () => {
  const references = [
    { type: "project", id: "shared-id" },
    { type: "project", id: "shared-id" },
    { type: "campaign", id: "shared-id" },
  ];
  assert.deepEqual(deduplicateEvidenceReferences(references), [
    { type: "project", id: "shared-id" },
    { type: "campaign", id: "shared-id" },
  ]);
  const resolved = resolveTypedEvidenceMany(references, collections);
  assert.deepEqual(resolved.map((item) => `${item.type}:${item.id}`), ["project:shared-id", "campaign:shared-id"]);
});
