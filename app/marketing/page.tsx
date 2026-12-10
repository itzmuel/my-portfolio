import Image from "next/image";
import { SiteFooter } from "@/components/site-footer";
import { SiteNavigation } from "@/components/site-navigation";
import { marketingCampaigns, marketingCapabilities } from "@/data/marketing";
import { portfolioProfile } from "@/data/profile";

export default function MarketingPage() {
  return (
    <main className="min-h-screen bg-[#02040b] text-white">
      <SiteNavigation
        tone="marketing"
        links={[
          { label: "Strategy", href: "#strategy" },
          { label: "Branding", href: "#branding" },
          { label: "Analytics", href: "#analytics" },
          { label: "Work with me", href: "#contact", emphasis: true },
        ]}
      />

      <section className="relative isolate overflow-hidden border-b border-white/10 px-6 pb-24 pt-24 text-center">
        <div className="absolute right-0 top-0 h-[28rem] w-[28rem] rounded-full bg-marketing/15 blur-[120px]" />
        <div className="absolute bottom-0 left-0 h-[28rem] w-[28rem] rounded-full bg-marketing-warm/14 blur-[120px]" />
        <div className="absolute inset-0">
          <Image
            src="/images/marketing/flying-fish-preview.png"
            alt="Marketing background"
            fill
            loading="eager"
            fetchPriority="high"
            sizes="100vw"
            className="object-cover blur-[8px] opacity-45"
          />
          <div className="marketing-overlay absolute inset-0" />
        </div>
        <div className="relative z-10 mx-auto w-full max-w-5xl">
          <span className="inline-flex rounded-full border border-marketing/30 bg-marketing/10 px-3 py-1 text-xs uppercase tracking-[0.22em] text-marketing-light">
            Strategic Marketing & Growth
          </span>
          <h1 className="mt-8 text-4xl font-semibold leading-[0.9] tracking-[-0.06em] sm:text-7xl lg:text-[5.8rem]">
            Turning complex products into
            <span className="bg-gradient-to-r from-marketing to-marketing-warm bg-clip-text text-transparent">
              {" "}
              human experiences.
            </span>
          </h1>
          <p className="mx-auto mt-8 max-w-3xl text-lg leading-8 text-white/65 sm:text-xl sm:leading-9">
            Creating growth-focused strategies, branding systems, and digital experiences that
            resonate with users and drive acquisition.
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <a
              href="#strategy"
              className="rounded-xl bg-gradient-to-r from-marketing to-marketing-warm px-8 py-4 font-semibold text-white"
            >
              Explore Strategy
            </a>
            <a
              href="#branding"
              className="rounded-xl border border-white/15 bg-white/5 px-8 py-4 font-semibold text-white/90"
            >
              View Case Studies
            </a>
          </div>
        </div>
      </section>

      <section id="strategy" className="border-b border-white/10 bg-[#040811] section-space-compact px-6">
        <div className="mx-auto grid w-full max-w-7xl gap-10 md:grid-cols-3">
          {marketingCapabilities.map((item) => (
            <article key={item.title} className="rounded-2xl border border-white/10 bg-black/45 p-6">
              <div className={`h-10 w-10 rounded-xl bg-gradient-to-br ${item.tone}`} />
              <h3 className="mt-5 text-2xl font-semibold tracking-[-0.03em] sm:text-3xl">{item.title}</h3>
              <p className="mt-3 text-base leading-7 text-white/65 sm:text-lg sm:leading-8">{item.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="branding" className="border-b border-white/10 section-space-large px-6">
        <div className="mx-auto w-full max-w-7xl">
          <div className="mb-12 flex items-center justify-between gap-6">
            <h2 className="text-4xl font-semibold tracking-[-0.05em] sm:text-5xl">BRAND WORK</h2>
            <span className="text-xs uppercase tracking-[0.25em] text-white/45">01 - Case Studies</span>
          </div>

          <article className="group relative overflow-hidden rounded-3xl border border-white/10">
            <div className="relative h-[34rem] w-full">
              <Image
                src={marketingCampaigns[0].image}
                alt="Marketing case study"
                fill
                sizes="(min-width: 1280px) 1280px, 100vw"
                className="object-cover transition-transform duration-700 group-hover:scale-105"
              />
            </div>
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
            <div className="absolute bottom-0 left-0 w-full min-w-0 p-4 sm:p-8 lg:p-12">
              <p className="text-xs uppercase tracking-[0.25em] text-marketing-light">Campaign Details</p>
              <h3 className="mt-4 max-w-3xl break-words text-3xl font-semibold leading-[0.92] tracking-[-0.05em] sm:text-6xl">
                {marketingCampaigns[0].title}
              </h3>
              <p className="mt-4 max-w-3xl text-base leading-7 text-white/70 sm:text-2xl sm:leading-9">
                Campaign scope and reported outcomes require owner confirmation.
              </p>
              <span className="mt-7 inline-block max-w-full whitespace-normal rounded-xl border border-white/20 px-3 py-2 text-sm font-semibold text-white/80 sm:px-6 sm:py-3 sm:text-base">
                Case study details pending
              </span>
            </div>
          </article>
        </div>
      </section>

      <section id="analytics" className="border-b border-white/10 bg-[#050912] section-space-large px-6">
        <div className="mx-auto grid w-full max-w-7xl gap-16 lg:grid-cols-2 lg:items-center">
          <div>
            <h2 className="text-5xl font-semibold leading-[0.95] tracking-[-0.05em] sm:text-6xl">
              Driven by data,
              <br /> defined by <span className="text-marketing">creativity</span>.
            </h2>
            <p className="mt-6 max-w-2xl text-xl leading-9 text-white/65 sm:text-2xl sm:leading-10">
              Marketing is not just about pretty visuals. It is about understanding the metrics
              that move the needle. I combine technical depth with creative strategy to deliver
              clear goals.
            </p>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-white/10 bg-black/45 p-6">
                <p className="text-xl font-semibold text-marketing">Retention</p>
                <p className="mt-2 text-xs uppercase tracking-[0.22em] text-white/50">Campaign measure pending verification</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-black/45 p-6">
                <p className="text-xl font-semibold text-marketing-warm">Conversion</p>
                <p className="mt-2 text-xs uppercase tracking-[0.22em] text-white/50">Campaign measure pending verification</p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-black p-6 shadow-2xl">
            <div className="mb-5 flex items-center justify-between">
              <h3 className="text-xl font-semibold tracking-[-0.03em] sm:text-2xl">Illustrative Campaign Visual</h3>
              <span className="rounded-xl bg-marketing-warm p-2 text-sm font-semibold">⚡</span>
            </div>
            <div className="flex h-72 items-end gap-2">
              {[44, 58, 52, 74, 66, 86, 76].map((height, index) => (
                <span
                  key={`${height}-${index}`}
                  className="flex-1 rounded-t-xl"
                  style={{
                    height: `${height}%`,
                    background:
                      index === 6
                        ? "linear-gradient(180deg, var(--marketing-warm), var(--marketing-warm))"
                        : "linear-gradient(180deg, var(--marketing), #3f2a78)",
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      <footer id="contact" className="section-space px-6 text-center">
        <div className="mx-auto w-full max-w-7xl">
          <h2 className="text-6xl font-semibold tracking-[-0.05em] sm:text-7xl">Ready to scale?</h2>
          <a
            href={`mailto:${portfolioProfile.email}`}
            className="mt-8 inline-block max-w-full break-all text-2xl font-semibold text-white/75 underline decoration-marketing underline-offset-8 sm:break-normal sm:text-4xl md:text-4xl lg:text-6xl"
          >
            {portfolioProfile.email}
          </a>

          <div className="mt-20 grid gap-6 text-sm uppercase tracking-[0.25em] text-white/55 md:grid-cols-3">
            <a href={portfolioProfile.links.linkedin} target="_blank" rel="noopener noreferrer" className="hover:text-marketing-light">
              LinkedIn
            </a>
            <a href={portfolioProfile.links.github} target="_blank" rel="noopener noreferrer" className="hover:text-marketing-light">
              GitHub
            </a>
            <a href={`mailto:${portfolioProfile.email}`} className="hover:text-marketing-light">
              Email
            </a>
          </div>

          <SiteFooter
            label="Marketing Specialist Portfolio"
            tone="marketing"
            links={[
              { label: "Developer Portfolio", href: "/developer" },
              { label: "Home", href: "/" },
            ]}
          />
        </div>
      </footer>
    </main>
  );
}
