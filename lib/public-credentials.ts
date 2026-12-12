import { certificationRecords, educationRecords, recognitionRecords } from "../data/developer.ts";
import type { RecruiterCertification, RecruiterEducation, RecruiterRecognition } from "@/types/recruiter";

export const publicEducation: readonly RecruiterEducation[] = educationRecords.flatMap((record) =>
  record.verificationStatus === "verified" &&
  record.verificationSources?.some((source) => source.status === "verified") &&
  record.institution && record.qualification
    ? [{
        id: record.id,
        institution: record.institution,
        qualification: record.qualification,
        field: record.field,
        completed: record.completed,
      }]
    : [],
);

export const publicRecognition: readonly RecruiterRecognition[] = recognitionRecords
  .filter((record) =>
    record.verificationStatus === "verified" &&
    record.verificationSources?.some((source) => source.status === "verified"),
  )
  .map(({ id, title, description, awardingBody, year }) => ({ id, title, description, awardingBody, year }));

export const publicCertifications: readonly RecruiterCertification[] = certificationRecords
  .filter((record) =>
    record.publicVisibility &&
    record.verificationStatus === "verified" &&
    record.verificationSources?.some((source) => source.status === "verified"),
  )
  .map(({ id, name, issuer, status }) => ({ id, name, issuer, status }));
