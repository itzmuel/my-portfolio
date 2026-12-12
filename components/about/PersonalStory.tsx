import { aboutProfile } from "@/data/about";

export function PersonalStory() {
  return (
    <section id="story" tabIndex={-1} className="scroll-mt-24 border-b border-white/10 px-6 py-16 sm:py-20" aria-labelledby="about-story-heading">
      <div className="site-container grid min-w-0 gap-8 lg:grid-cols-[0.35fr_0.65fr]">
        <div className="min-w-0">
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-developer-light">{aboutProfile.story.eyebrow}</p>
          <h2 id="about-story-heading" className="mt-4 break-words text-4xl font-semibold leading-[1] tracking-[-0.055em] text-white sm:text-5xl">{aboutProfile.story.heading}</h2>
        </div>
        <div className="max-w-3xl min-w-0 space-y-5 break-words text-base leading-8 text-slate-300 sm:text-lg">
          {aboutProfile.story.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        </div>
      </div>
    </section>
  );
}