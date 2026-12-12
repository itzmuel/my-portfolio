import Link from "next/link";

const pillars = [
  {
    id: "engineering",
    number: "01",
    title: "Engineering",
    description: "Mobile application development, web development, business automation and technical problem-solving.",
    href: "/developer",
    label: "Explore engineering",
  },
  {
    id: "strategy",
    number: "02",
    title: "Strategy",
    description: "Brand positioning, campaign development, consumer engagement and communication.",
    href: "/marketing",
    label: "Explore strategy",
  },
  {
    id: "business",
    number: "03",
    title: "Business and product thinking",
    description: "Understanding business requirements, connecting user needs with technical solutions and translating ideas into practical experiences.",
    href: "/about#journey",
    label: "View experience",
  },
] as const;

export function ProfessionalIdentity() {
  return (
    <section id="identity" tabIndex={-1} className="scroll-mt-24 border-b border-white/10 px-6 py-16 sm:py-20" aria-labelledby="about-identity-heading">
      <div className="site-container">
        <h2 id="about-identity-heading" className="max-w-3xl break-words text-4xl font-semibold leading-[1] tracking-[-0.055em] text-white sm:text-5xl">Where my disciplines connect.</h2>
        <div className="mt-10 grid min-w-0 gap-4 md:grid-cols-3">
          {pillars.map((pillar) => (
            <article key={pillar.id} className="min-w-0 rounded-xl border border-white/10 bg-surface-strong p-4 sm:p-6">
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-slate-400">{pillar.number}</p>
              <h3 className="mt-5 break-words text-2xl font-semibold text-white">{pillar.title}</h3>
              <p className="mt-3 break-words text-sm leading-7 text-slate-300">{pillar.description}</p>
              <Link href={pillar.href} className="mt-6 inline-flex min-h-11 items-center text-sm font-semibold text-developer-light focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-developer">{pillar.label} <span aria-hidden="true" className="ml-2">â†’</span></Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}