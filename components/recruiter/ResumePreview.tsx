import type { ResumeDocument } from "@/lib/resume-document-core";

export function ResumePreview({ document }: { document: ResumeDocument }) {
  return (
    <article
      className="mx-auto max-w-4xl border border-slate-200 bg-white p-6 text-slate-900 shadow-xl shadow-black/20 sm:p-10 lg:p-14"
      aria-labelledby="resume-document-title"
    >
      <header className="border-b-2 border-slate-800 pb-5">
        <h2 id="resume-document-title" className="break-words text-3xl font-bold tracking-tight sm:text-4xl">{document.identity}</h2>
        <p className="mt-2 break-words font-semibold text-blue-800">{document.professionalTitle}</p>
        <p className="mt-1 break-words text-sm text-slate-600">Role-focused profile: {document.targetRole}</p>
        <p className="mt-1 break-words text-sm text-slate-600">{document.location}</p>
        <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600">
          {document.contact.map((item) => (
            <li key={item.label} className="break-all">
              {item.label === "Email" ? (
                <a href={`mailto:${item.value}`} className="underline underline-offset-2">{item.value}</a>
              ) : /^https?:\/\//i.test(item.value) ? (
                <a href={item.value} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
                  {item.value}<span className="sr-only"> (opens in a new tab)</span>
                </a>
              ) : item.value}
            </li>
          ))}
        </ul>
      </header>

      <section className="mt-6" aria-labelledby="resume-summary">
        <h3 id="resume-summary" className="text-sm font-bold uppercase tracking-[0.15em] text-blue-900">Professional summary</h3>
        <p className="mt-2 break-words text-sm leading-6 text-slate-700">{document.professionalSummary}</p>
      </section>

      {document.skillGroups.length ? (
        <section className="mt-6" aria-labelledby="resume-capabilities">
          <h3 id="resume-capabilities" className="text-sm font-bold uppercase tracking-[0.15em] text-blue-900">Capabilities</h3>
          <div className="mt-3 space-y-3">
            {document.skillGroups.map((group) => (
              <p key={group.title} className="break-words text-sm leading-6 text-slate-700"><span className="font-semibold text-slate-900">{group.title}: </span>{group.items.join(" · ")}</p>
            ))}
          </div>
        </section>
      ) : null}

      {document.employmentSections.length ? (
        <section className="mt-6" aria-labelledby="resume-experience">
          <h3 id="resume-experience" className="text-sm font-bold uppercase tracking-[0.15em] text-blue-900">Professional experience</h3>
          <div className="mt-3 space-y-5">
            {document.employmentSections.map((item) => (
              <section key={`${item.role}:${item.organization}`} className="break-inside-avoid">
                <h4 className="break-words font-semibold">{item.role} <span className="font-normal text-slate-600">· {item.organization}</span></h4>
                {item.period ? <p className="mt-1 text-xs text-slate-500">{item.period}</p> : null}
                {item.summary ? <p className="mt-2 break-words text-sm leading-6 text-slate-700">{item.summary}</p> : null}
                {item.responsibilities.length ? (
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-slate-700">
                    {item.responsibilities.map((responsibility) => <li key={responsibility} className="break-words">{responsibility}</li>)}
                  </ul>
                ) : null}
              </section>
            ))}
          </div>
        </section>
      ) : null}

      {document.projectSections.length ? (
        <section className="mt-6" aria-labelledby="resume-projects">
          <h3 id="resume-projects" className="text-sm font-bold uppercase tracking-[0.15em] text-blue-900">Selected projects</h3>
          <div className="mt-3 space-y-4">
            {document.projectSections.map((item) => (
              <section key={item.title} className="break-inside-avoid">
                <h4 className="break-words font-semibold">{item.title}</h4>
                <p className="mt-1 text-xs capitalize text-slate-500">{[item.category, item.projectType, item.lifecycleStatus].filter(Boolean).join(" · ")}</p>
                <p className="mt-2 break-words text-sm leading-6 text-slate-700">{item.summary}</p>
                {item.technologies.length ? <p className="mt-2 break-words text-xs text-slate-600">Technologies: {item.technologies.join(" · ")}</p> : null}
              </section>
            ))}
          </div>
        </section>
      ) : null}

      {document.campaignSections.length ? (
        <section className="mt-6" aria-labelledby="resume-campaigns">
          <h3 id="resume-campaigns" className="text-sm font-bold uppercase tracking-[0.15em] text-blue-900">Selected campaign work</h3>
          <div className="mt-3 space-y-4">
            {document.campaignSections.map((item) => (
              <section key={item.title} className="break-inside-avoid">
                <h4 className="break-words font-semibold">{item.title}</h4>
                <p className="mt-1 text-xs text-slate-500">{item.category}</p>
                <p className="mt-2 break-words text-sm leading-6 text-slate-700">{item.summary}</p>
                {item.contributions.length ? (
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-slate-700">
                    {item.contributions.map((contribution) => <li key={contribution} className="break-words">{contribution}</li>)}
                  </ul>
                ) : null}
                {item.campaignOutcome ? <p className="mt-2 break-words text-xs leading-5 text-slate-600">{item.campaignOutcome}</p> : null}
              </section>
            ))}
          </div>
        </section>
      ) : null}

      {document.education.length ? (
        <section className="mt-6" aria-labelledby="resume-education">
          <h3 id="resume-education" className="text-sm font-bold uppercase tracking-[0.15em] text-blue-900">Education</h3>
          <ul className="mt-3 space-y-2 text-sm text-slate-700">
            {document.education.map((item) => <li key={`${item.institution}:${item.qualification}`}><span className="font-semibold text-slate-900">{item.qualification}</span> · {item.institution}{item.field ? ` · ${item.field}` : ""}</li>)}
          </ul>
        </section>
      ) : null}

      {document.recognition.length ? (
        <section className="mt-6" aria-labelledby="resume-recognition">
          <h3 id="resume-recognition" className="text-sm font-bold uppercase tracking-[0.15em] text-blue-900">Recognition</h3>
          <ul className="mt-3 space-y-3 text-sm text-slate-700">
            {document.recognition.map((item) => <li key={item.title}><span className="font-semibold text-slate-900">{item.title}</span>{item.awardingBody ? ` · ${item.awardingBody}` : ""}{item.description ? <p className="mt-1 leading-6">{item.description}</p> : null}</li>)}
          </ul>
        </section>
      ) : null}

      {document.certifications.length ? (
        <section className="mt-6" aria-labelledby="resume-certifications">
          <h3 id="resume-certifications" className="text-sm font-bold uppercase tracking-[0.15em] text-blue-900">Certification</h3>
          <ul className="mt-3 space-y-2 text-sm text-slate-700">
            {document.certifications.map((item) => <li key={item.name}><span className="font-semibold text-slate-900">{item.name}</span> · {item.issuer} · {item.status}</li>)}
          </ul>
        </section>
      ) : null}
    </article>
  );
}
