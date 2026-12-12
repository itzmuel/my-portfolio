import { certificationRecords, educationRecords, recognitionRecords } from "@/data/developer";
import { formatEmploymentPeriod } from "@/lib/employment-dates-core";
import { publicProfessionalExperience } from "@/data/experience";

const certificationStatusLabels = {
  "in-progress": "In progress",
  earned: "Earned",
  expired: "Expired",
} as const;

const verifiedExperience = publicProfessionalExperience.filter(
  (record) =>
    ["itwize-application-developer", "maxx-connection-brand-strategist"].includes(record.id),
);
const verifiedEducation = educationRecords.filter(
  (record) => record.verificationStatus === "verified",
);
const verifiedRecognition = recognitionRecords.filter(
  (record) => record.verificationStatus === "verified",
);
const publicCertifications = certificationRecords.filter(
  (record) =>
    record.verificationStatus === "verified" && record.publicVisibility,
);

export function DeveloperCredentials() {
  if (
    verifiedExperience.length === 0 &&
    verifiedEducation.length === 0 &&
    verifiedRecognition.length === 0 &&
    publicCertifications.length === 0
  ) {
    return null;
  }

  return (
    <section
      id="credentials"
      tabIndex={-1}
      className="scroll-mt-24 border-b border-white/10 py-16 sm:py-20"
      aria-labelledby="developer-credentials-heading"
    >
      <div className="site-container">
        <h2
          id="developer-credentials-heading"
          className="text-3xl font-semibold tracking-[-0.05em] text-white sm:text-4xl"
        >
          Experience, education and certifications
        </h2>
        {verifiedExperience.length > 0 ? (
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {verifiedExperience.map((record) => (
              <article
                key={record.id}
                className="rounded-xl border border-white/10 bg-surface-strong p-6"
              >
                <h3 className="text-lg font-semibold text-white">{record.role}</h3>
                <p className="mt-2 text-sm text-slate-300">
                  {[
                    record.organization,
                    formatEmploymentPeriod(record),
                    record.employmentType,
                    record.location,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
                {record.summary ? (
                  <p className="mt-4 text-sm leading-6 text-slate-300">{record.summary}</p>
                ) : null}
                {record.responsibilities?.length ? (
                  <ul className="mt-4 list-inside list-disc space-y-1 text-sm text-slate-300">
                    {record.responsibilities.map((responsibility) => (
                      <li key={responsibility}>{responsibility}</li>
                    ))}
                  </ul>
                ) : null}
                {record.achievements?.length ? (
                  <ul className="mt-4 list-inside list-disc space-y-1 text-sm text-slate-300">
                    {record.achievements.map((achievement) => (
                      <li key={achievement}>{achievement}</li>
                    ))}
                  </ul>
                ) : null}
                {record.technologies?.length ? (
                  <p className="mt-4 text-sm text-slate-400">
                    {record.technologies.join(" · ")}
                  </p>
                ) : null}
              </article>
            ))}
          </div>
        ) : null}
        {verifiedEducation.map((record) => (
          <article
            key={record.id}
            className="mt-4 rounded-xl border border-white/10 bg-surface-strong p-6"
          >
            <h3 className="text-lg font-semibold text-white">
              {record.qualification}
            </h3>
            <p className="mt-2 text-sm text-slate-300">
              {[record.institution, record.field, record.period]
                .filter(Boolean)
                .join(" · ")}
            </p>
            {record.completed ? (
              <p className="mt-2 text-sm text-slate-400">
                Completed
              </p>
            ) : null}
          </article>
        ))}
        {verifiedRecognition.map((record) => (
          <p key={record.id} className="mt-4 text-sm text-slate-300">
            {record.title}
            {record.awardingBody ? ` · ${record.awardingBody}` : ""}
          </p>
        ))}
        {publicCertifications.map((record) => (
          <article
            key={record.id}
            className="mt-4 rounded-xl border border-white/10 bg-surface-strong p-6"
          >
            <h3 className="text-lg font-semibold text-white">{record.name}</h3>
            <p className="mt-2 text-sm text-slate-300">
              {record.issuer} · Professional development · {certificationStatusLabels[record.status]}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
