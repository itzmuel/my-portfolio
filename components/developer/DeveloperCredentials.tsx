import { educationRecords, recognitionRecords } from "@/data/developer";
import { professionalExperience } from "@/data/experience";

const verifiedExperience = professionalExperience.filter(
  (record) => record.verificationStatus === "verified",
);
const verifiedEducation = educationRecords.filter(
  (record) => record.verificationStatus === "verified",
);
const verifiedRecognition = recognitionRecords.filter(
  (record) => record.verificationStatus === "verified",
);

export function DeveloperCredentials() {
  if (
    verifiedExperience.length === 0 &&
    verifiedEducation.length === 0 &&
    verifiedRecognition.length === 0
  ) {
    return null;
  }

  return (
    <section
      className="border-b border-white/10 py-16 sm:py-20"
      aria-labelledby="developer-credentials-heading"
    >
      <div className="site-container">
        <h2
          id="developer-credentials-heading"
          className="text-3xl font-semibold tracking-[-0.05em] text-white sm:text-4xl"
        >
          Experience and education
        </h2>
        {verifiedExperience.length > 0 ? (
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {verifiedExperience.map((record) => (
              <article
                key={record.id ?? `${record.role}-${record.organization}`}
                className="rounded-xl border border-white/10 bg-surface-strong p-6"
              >
                <h3 className="text-lg font-semibold text-white">{record.role}</h3>
                <p className="mt-2 text-sm text-slate-300">{record.organization}</p>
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
            <p className="mt-2 text-sm text-slate-300">{record.institution}</p>
            {record.field || record.period ? (
              <p className="mt-2 text-sm text-slate-400">
                {[record.field, record.period].filter(Boolean).join(" · ")}
              </p>
            ) : null}
          </article>
        ))}
        {verifiedRecognition.map((record) => (
          <p key={record.id} className="mt-4 text-sm text-slate-300">
            {record.title}
          </p>
        ))}
      </div>
    </section>
  );
}
