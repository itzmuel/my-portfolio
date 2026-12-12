import Link from "next/link";
import { aboutProfile } from "@/data/about";

export function CrossDisciplinaryStrengths() {
  return (
    <section className="border-b border-white/10 px-6 py-16 sm:py-20" aria-labelledby="about-strengths-heading">
      <div className="site-container">
        <h2 id="about-strengths-heading" className="max-w-3xl break-words text-4xl font-semibold leading-[1] tracking-[-0.055em] text-white sm:text-5xl">{aboutProfile.strengthsHeading}</h2>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {aboutProfile.strengths.map((strength) => (
            <article key={strength.id} className="min-w-0 rounded-xl border border-white/10 p-4 sm:p-5">
              <h3 className="break-words text-lg font-semibold text-white">{strength.title}</h3>
              <p className="mt-3 break-words text-sm leading-7 text-slate-300">{strength.description}</p>
              {strength.href ? (
                <Link href={strength.href} className="mt-5 inline-flex min-h-11 items-center text-sm font-semibold text-developer-light">View portfolio <span aria-hidden="true" className="ml-2">â†’</span></Link>
              ) : null}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}