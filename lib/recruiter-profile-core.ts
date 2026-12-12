import type {
  PublicEvidenceRecord,
  PublicProfessionalExperience,
} from "@/types/portfolio";
import type {
  RecruiterCapability,
  RecruiterCertification,
  RecruiterEducation,
  RecruiterEmployment,
  RecruiterProfileDTO,
  RecruiterRecognition,
  RecruiterRequirement,
  RecruiterRoleConfiguration,
  RecruiterRoleMatch,
  RecruiterRoleOption,
  RecruiterDiscoveryDiscipline,
} from "@/types/recruiter";
import {
  resolveTypedEvidence,
  resolveTypedEvidenceMany,
  type PublicEvidenceCollections,
} from "./public-evidence-core.ts";

export interface RecruiterProfileData {
  identity: {
    name: string;
    professionalTitle: string;
    location: string;
    email: string;
    linkedin: string;
    github: string;
  };
  roles: readonly RecruiterRoleConfiguration[];
  discoveryDisciplines: readonly RecruiterDiscoveryDiscipline[];
  capabilities: readonly RecruiterCapability[];
  requirements: readonly RecruiterRequirement[];
  collections: PublicEvidenceCollections;
  experience: readonly PublicProfessionalExperience[];
  education: readonly RecruiterEducation[];
  recognition: readonly RecruiterRecognition[];
  certifications: readonly RecruiterCertification[];
}

function roleOption(role: RecruiterRoleConfiguration): RecruiterRoleOption {
  return {
    id: role.id,
    title: role.title,
    discipline: role.discipline,
    displayOrder: role.displayOrder,
  };
}

function byConfiguredIds<T extends { id: string }>(
  ids: readonly string[],
  records: readonly T[],
): T[] {
  return ids.flatMap((id) => {
    const record = records.find((item) => item.id === id);
    return record ? [record] : [];
  });
}

function resolveEmployment(
  ids: readonly string[],
  records: readonly PublicProfessionalExperience[],
  collections: PublicEvidenceCollections,
): RecruiterEmployment[] {
  return ids.flatMap((id) => {
    const record = records.find((item) => item.id === id);
    const evidence = resolveTypedEvidence({ type: "experience", id }, collections);
    if (!record || !evidence) return [];

    return [{
      id: record.id,
      role: record.role,
      organization: record.organization,
      employmentStatus: record.employmentStatus,
      startDate: record.startDate,
      endDate: record.endDate,
      summary: record.summary,
      responsibilities: record.responsibilities ?? [],
      technologies: record.technologies ?? [],
      evidence,
    }];
  });
}

export function resolveRecruiterProfileCore(
  roleId: string | null | undefined,
  data: RecruiterProfileData,
): RecruiterProfileDTO | null {
  const selectedRole = data.roles.find(
    (role) => role.id === (roleId || "general") && role.publicVisibility,
  );
  if (!selectedRole) return null;

  const capabilities = byConfiguredIds(selectedRole.capabilityIds, data.capabilities)
    .map((capability) => ({
      ...capability,
      evidence: resolveTypedEvidenceMany(capability.evidenceReferences, data.collections),
    }))
    .filter((capability) => capability.evidence.length > 0);

  const featuredEvidence = resolveTypedEvidenceMany(
    selectedRole.featuredEvidenceReferences.filter((reference) => reference.type !== "experience"),
    data.collections,
  );
  const experience = resolveEmployment(
    selectedRole.experienceReferences,
    data.experience,
    data.collections,
  );
  const featuredKeys = new Set(featuredEvidence.map((item) => `${item.type}:${item.id}`));
  const employmentKeys = new Set(experience.map((item) => `experience:${item.id}`));
  const supportingEvidence = resolveTypedEvidenceMany(
    capabilities.flatMap((capability) => capability.evidenceReferences),
    data.collections,
  ).filter((item) =>
    item.type !== "experience" &&
    !featuredKeys.has(`${item.type}:${item.id}`) &&
    !employmentKeys.has(`${item.type}:${item.id}`),
  );
  const resumeEvidence = resolveTypedEvidenceMany(
    selectedRole.resumeEvidenceReferences.filter((reference) => reference.type !== "experience"),
    data.collections,
  );
  const resumeExperience = selectedRole.id === "general" ? experience.slice(0, 3) : experience;
  const skillKeywords = buildSkillKeywords(capabilities, resumeEvidence, resumeExperience);

  return {
    role: roleOption(selectedRole),
    name: data.identity.name,
    professionalIdentity: data.identity.professionalTitle,
    location: data.identity.location,
    email: data.identity.email,
    linkedin: data.identity.linkedin,
    github: data.identity.github,
    professionalSummary: selectedRole.professionalSummary,
    capabilities,
    featuredEvidence,
    supportingEvidence,
    resumeEvidence,
    experience: resumeExperience,
    skillKeywords,
    education: byConfiguredIds(selectedRole.educationReferences, data.education),
    recognition: byConfiguredIds(selectedRole.recognitionReferences, data.recognition),
    certifications: byConfiguredIds(selectedRole.certificationReferences, data.certifications),
  };
}

export function resolveRecruiterProfileOrGeneralCore(
  roleId: string | null | undefined,
  data: RecruiterProfileData,
): RecruiterProfileDTO | null {
  return resolveRecruiterProfileCore(roleId, data) ?? resolveRecruiterProfileCore("general", data);
}

function buildSkillKeywords(
  capabilities: RecruiterProfileDTO["capabilities"],
  resumeEvidence: readonly PublicEvidenceRecord[],
  experience: readonly RecruiterEmployment[],
): RecruiterProfileDTO["skillKeywords"] {
  const groups = new Map<string, string[]>();
  const addKeywords = (group: string, values: readonly string[]) => {
    const items = groups.get(group) ?? [];
    for (const value of values) {
      const keyword = value.trim();
      if (keyword && !items.some((item) => item.toLocaleLowerCase() === keyword.toLocaleLowerCase())) {
        items.push(keyword);
      }
    }
    if (items.length) groups.set(group, items);
  };

  addKeywords(
    "Technologies",
    [
      ...resumeEvidence.filter((item) => item.type === "project").flatMap((item) => item.technologies ?? []),
      ...experience.flatMap((item) => item.technologies),
    ],
  );
  for (const capability of capabilities) {
    addKeywords(capability.group, [capability.title]);
  }

  return [...groups.entries()].map(([title, items]) => ({ title, items }));
}

export function matchRecruiterRequirements(
  roleConfigurations: readonly Pick<
    RecruiterRoleConfiguration,
    "id" | "title" | "discipline" | "displayOrder" | "capabilityIds" | "publicVisibility"
  >[],
  capabilities: readonly { id: string; evidence: readonly PublicEvidenceRecord[] }[],
  requirements: readonly RecruiterRequirement[],
  selectedRequirementIds: readonly string[],
): RecruiterRoleMatch[] {
  const selectedRequirements = [...new Set(selectedRequirementIds)].flatMap((id) => {
    const requirement = requirements.find((item) => item.id === id);
    return requirement ? [requirement] : [];
  });

  return roleConfigurations
    .filter((role) => role.publicVisibility && role.id !== "general")
    .map((role) => {
      const availableCapabilityIds = new Set(
        role.capabilityIds.filter((id) => {
          const capability = capabilities.find((item) => item.id === id);
          return Boolean(capability?.evidence.length);
        }),
      );
      const requirementMatches = selectedRequirements.map((requirement) => {
        const supportingIds = requirement.directCapabilityIds.filter((id) =>
          availableCapabilityIds.has(id),
        );
        const relatedIds = requirement.relatedCapabilityIds.filter((id) =>
          availableCapabilityIds.has(id),
        );
        const supporting = supportingIds.length > 0;
        const related = relatedIds.length > 0;
        const matchedCapabilityIds = supporting ? supportingIds : relatedIds;
        const status = supporting
          ? "supporting"
          : related
            ? "related"
            : "not-demonstrated";

        return {
          requirementId: requirement.id,
          label: requirement.label,
          status,
          evidence: matchedCapabilityIds
            .flatMap((id) => capabilities.find((capability) => capability.id === id)?.evidence ?? [])
            .filter((item, index, items) =>
              items.findIndex((candidate) =>
                candidate.type === item.type && candidate.id === item.id,
              ) === index,
            ),
        } as const;
      });

      return {
        role: {
          id: role.id,
          title: role.title,
          discipline: role.discipline,
          displayOrder: role.displayOrder,
        },
        supportingCount: requirementMatches.filter((item) => item.status === "supporting").length,
        relatedCount: requirementMatches.filter((item) => item.status === "related").length,
        requirements: requirementMatches,
      };
    })
    .filter((match) => match.supportingCount + match.relatedCount > 0)
    .sort(
      (a, b) =>
        b.supportingCount - a.supportingCount ||
        b.relatedCount - a.relatedCount ||
        a.role.displayOrder - b.role.displayOrder,
    );
}

export function resetDiscoverySelection() {
  return { discipline: null, requirementIds: [] as string[] };
}

export type { PublicEvidenceRecord };
