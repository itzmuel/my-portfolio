"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { ActionButton } from "@/components/action-button";
import { ProjectCard } from "@/components/project-card";
import { SectionHeading } from "@/components/section-heading";
import { SiteFooter } from "@/components/site-footer";
import { SiteNavigation } from "@/components/site-navigation";
import { portfolioProfile } from "@/data/profile";
import { professionalExperience } from "@/data/experience";
import { softwareProjects } from "@/data/projects";
import {
  recruiterSkillFocuses,
  technicalSkillGroups,
  type RecruiterFocus,
} from "@/data/skills";

const EMAIL_ADDRESS = portfolioProfile.email;
const selectedWork = softwareProjects.slice(1);
const fixMyCityProject = softwareProjects[0];

export default function DeveloperPage() {
  const [recruiterFocus, setRecruiterFocus] = useState<RecruiterFocus>("fullstack");
  const [contactEmail, setContactEmail] = useState("");
  const [contactMessage, setContactMessage] = useState("");
  const activeHighlights = recruiterSkillFocuses[recruiterFocus].items;

  const handleContactSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const subject = encodeURIComponent("Portfolio Inquiry");
    const body = encodeURIComponent(
      `From: ${contactEmail}\n\nMessage:\n${contactMessage}`,
    );

    window.location.href = `mailto:${EMAIL_ADDRESS}?subject=${subject}&body=${body}`;
  };

  return (
    <main className="min-h-screen bg-[#02050d] text-white">
      <SiteNavigation
        tone="developer"
        links={[
          { label: "Projects", href: "/developer/projects" },
          { label: "Stack", href: "#stack" },
          { label: "Experience", href: "#experience" },
          { label: "Contact", href: "#contact" },
        ]}
      />

      <section className="relative overflow-hidden border-b border-white/10 px-6 pb-22 pt-18">
        <div className="absolute left-1/3 top-10 h-[28rem] w-[28rem] rounded-full bg-developer/15 blur-[120px]" />
        <div className="mx-auto grid w-full max-w-7xl items-center gap-12 lg:grid-cols-2">
          <div>
            <span className="inline-flex rounded-full border border-developer/30 bg-developer/10 px-3 py-1 text-xs uppercase tracking-[0.22em] text-developer-light">
              Software Development Portfolio
            </span>
            <h1 className="mt-6 max-w-xl text-5xl font-semibold leading-[0.9] tracking-[-0.06em] sm:text-7xl lg:text-[5.35rem]">
              Software Developer focused on <span className="text-developer">workflow</span>
              <br /> systems.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-white/62 sm:text-xl sm:leading-9">
              {portfolioProfile.summary}
            </p>
            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                href="/developer/projects"
                className="rounded-xl bg-developer px-7 py-3 font-semibold text-white transition-transform hover:-translate-y-0.5"
              >
                View Projects
              </Link>
              <a
                href={portfolioProfile.links.github}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-xl border border-white/15 bg-white/5 px-7 py-3 font-semibold text-white/90 transition-colors hover:bg-white/10"
              >
                GitHub
              </a>
            </div>
          </div>

          <div className="relative">
            <div className="overflow-hidden rounded-2xl border border-white/10 bg-black shadow-2xl">
              <div className="flex h-8 items-center gap-1.5 border-b border-white/10 bg-white/5 px-4">
                <span className="h-2.5 w-2.5 rounded-full bg-red-500/30" />
                <span className="h-2.5 w-2.5 rounded-full bg-yellow-500/30" />
                <span className="h-2.5 w-2.5 rounded-full bg-green-500/30" />
              </div>
              <div className="relative h-[25rem] w-full lg:h-[26rem]">
                <Image
                  src="https://uxmagic.blob.core.windows.net/public/agent-images/dev-bg-1779904720983-h8wmj0lb82h.png"
                  alt="Developer architecture board"
                  fill
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="projects" className="border-b border-white/10 bg-[#050912] section-space px-6">
        <div className="mx-auto w-full max-w-7xl">
          <SectionHeading
            title="FEATURED PROJECT"
            description="A project for citizen issue reporting."
            action={
              <Link href="/developer/projects" className="font-semibold text-developer hover:text-developer-light">
                View all projects →
              </Link>
            }
          />

          <article className="overflow-hidden rounded-3xl border border-white/10 bg-black/50">
            <div className="grid lg:grid-cols-2">
              <div className="p-8 sm:p-10">
                <h3 className="text-4xl font-semibold tracking-[-0.04em] sm:text-5xl">
                  {fixMyCityProject.name}
                </h3>
                <p className="mt-6 max-w-xl text-xl leading-9 text-white/72 sm:text-2xl sm:leading-10">
                  {fixMyCityProject.summary}
                </p>
                <div className="mt-8 grid grid-cols-2 gap-6 text-sm text-white/78">
                  <div>
                    <p className="mb-3 text-[11px] uppercase tracking-[0.24em] text-white/45">
                      Project Details
                    </p>
                    <ul className="space-y-2">
                      <li>Citizen issue reporting</li>
                      <li>Mobile application</li>
                    </ul>
                  </div>
                  <div>
                    <p className="mb-3 text-[11px] uppercase tracking-[0.24em] text-white/45">
                      Mobile Technology
                    </p>
                    <div className="flex flex-wrap gap-2 text-xs font-semibold">
                      {fixMyCityProject.technologies?.map((technology) => (
                        <span key={technology} className="rounded bg-white/8 px-2 py-1">
                          {technology.toUpperCase()}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="mt-10 flex flex-wrap gap-4">
                  {fixMyCityProject.href ? (
                    <Link
                      href={fixMyCityProject.href}
                      className="rounded-xl bg-developer px-6 py-3 font-semibold text-white"
                    >
                      View Case Study
                    </Link>
                  ) : null}
                  {fixMyCityProject.repository ? (
                    <a
                      href={fixMyCityProject.repository}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-xl border border-white/15 bg-white/6 px-6 py-3 font-semibold text-white/90"
                    >
                      Repository
                    </a>
                  ) : null}
                </div>
              </div>
              <div className="bg-[#09152b]">
                <div className="relative h-full min-h-[20rem] w-full">
                  <Image
                    src={fixMyCityProject.image}
                    alt="FixMyCity project visual"
                    fill
                    className="object-cover"
                  />
                </div>
              </div>
            </div>
          </article>
        </div>
      </section>

      <section className="border-b border-white/10 section-space px-6">
        <div className="mx-auto w-full max-w-7xl">
          <SectionHeading title="SELECTED WORK" />
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {selectedWork.map((project) => (
              <ProjectCard key={project.name} project={project} compact />
            ))}
          </div>
        </div>
      </section>

      <section id="stack" className="border-b border-white/10 bg-[#040913] section-space px-6">
        <div className="mx-auto w-full max-w-7xl">
          <h2 className="mb-16 text-center text-4xl font-semibold tracking-[-0.05em] sm:text-5xl">TECHNICAL STACK</h2>
          <p className="mb-8 text-center text-sm text-white/55">
            Skill details require owner confirmation.
          </p>
          <div className="mb-14 rounded-3xl border border-developer/25 bg-surface-strong p-7 sm:p-9">
            <p className="text-xs uppercase tracking-[0.25em] text-developer-light">Recruiter Snapshot</p>
            <h3 className="mt-3 text-2xl font-semibold tracking-[-0.03em] sm:text-3xl">Skills at a Glance</h3>
            <div className="mt-6 flex flex-wrap gap-3">
              {(Object.keys(recruiterSkillFocuses) as RecruiterFocus[]).map((focus) => {
                const isActive = recruiterFocus === focus;

                return (
                  <button
                    key={focus}
                    type="button"
                    onClick={() => setRecruiterFocus(focus)}
                    className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                      isActive
                        ? "bg-developer text-white"
                        : "border border-white/15 bg-white/6 text-white/85 hover:bg-white/10"
                    }`}
                    aria-pressed={isActive}
                  >
                    {recruiterSkillFocuses[focus].label}
                  </button>
                );
              })}
            </div>
            <p className="mt-5 text-xs uppercase tracking-[0.2em] text-white/52">
              Showing: {recruiterSkillFocuses[recruiterFocus].label}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              {activeHighlights.map((skill) => (
                <span
                  key={skill}
                  className="rounded-full border border-white/15 bg-white/6 px-4 py-2 text-sm font-semibold text-white/90"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
          <p className="mb-4 text-center text-xs uppercase tracking-[0.22em] text-white/45">Full Detailed Stack</p>
          <p className="mb-8 text-center text-[11px] uppercase tracking-[0.22em] text-white/38">
            Swipe horizontally to browse categories
          </p>
          <div className="flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {technicalSkillGroups.map((group) => (
              <article
                key={group.title}
                className="flex min-w-[86%] max-h-[24rem] snap-center flex-col rounded-3xl border border-white/12 bg-[#071022] p-7 sm:min-w-[68%] md:min-w-[48%] lg:min-w-[38%]"
              >
                <h3 className="mb-5 text-xs uppercase tracking-[0.25em] text-developer">{group.title}</h3>
                <ul className="flex-1 space-y-3 overflow-y-auto pr-2 text-base text-white/82 sm:text-lg">
                  {group.items.map((item) => (
                    <li key={item}>› {item}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="experience" className="border-b border-white/10 section-space px-6">
        <div className="mx-auto w-full max-w-7xl">
          <SectionHeading title="EXPERIENCE" className="mb-14" />
          <p className="mb-6 text-xs uppercase tracking-[0.22em] text-white/45">Swipe horizontally to browse</p>
          <div className="flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {professionalExperience.map((experience) => (
              <article
                key={`${experience.role}-${experience.organization}`}
                className="min-w-[86%] snap-center rounded-3xl border border-white/12 bg-[#071022] p-7 sm:min-w-[68%] md:min-w-[48%] lg:min-w-[38%]"
              >
                <h3 className="mb-3 text-2xl font-semibold tracking-[-0.03em] sm:text-3xl">
                  {experience.role}
                </h3>
                <p className="mb-6 font-semibold text-developer">{experience.organization}</p>
                <p className="text-sm leading-7 text-white/60">
                  Experience details require owner confirmation.
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <footer id="contact" className="section-space px-6">
        <div className="mx-auto w-full max-w-7xl">
          <div className="grid gap-12 lg:grid-cols-2">
            <div>
              <h2 className="text-5xl font-semibold leading-[0.95] tracking-[-0.05em] sm:text-6xl">
                LET&apos;S BUILD
                <br /> SOMETHING <span className="text-developer">USEFUL.</span>
              </h2>
              <p className="mt-8 max-w-xl text-xl leading-9 text-white/65 sm:text-2xl sm:leading-10">
                I enjoy working on software, workflow automation, and civic technology projects.
              </p>
              <div className="mt-10 flex gap-7 text-2xl text-white/85">
                <a href={portfolioProfile.links.github} target="_blank" rel="noopener noreferrer">
                  GitHub
                </a>
                <a href={portfolioProfile.links.linkedin} target="_blank" rel="noopener noreferrer">
                  LinkedIn
                </a>
                <a href={`mailto:${EMAIL_ADDRESS}`}>Mail</a>
              </div>
            </div>

            <div className="rounded-3xl border border-white/10 bg-black/55 p-8">
              <h3 className="text-3xl font-semibold tracking-[-0.03em]">Quick Contact</h3>
              <form className="mt-6 space-y-5" onSubmit={handleContactSubmit}>
                <div>
                  <label className="mb-2 block text-xs uppercase tracking-[0.2em] text-white/55">
                    Email Address
                  </label>
                  <input
                    type="email"
                    placeholder="your@email.com"
                    value={contactEmail}
                    onChange={(event) => setContactEmail(event.target.value)}
                    required
                    className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none focus:border-developer"
                  />
                </div>
                <div>
                  <label className="mb-2 block text-xs uppercase tracking-[0.2em] text-white/55">
                    Message
                  </label>
                  <textarea
                    placeholder="Tell me about your project..."
                    value={contactMessage}
                    onChange={(event) => setContactMessage(event.target.value)}
                    required
                    className="h-32 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none focus:border-developer"
                  />
                </div>
                <ActionButton
                  type="submit"
                  className="w-full py-4 text-lg"
                >
                  Send Message
                </ActionButton>
              </form>
            </div>
          </div>

          <SiteFooter
            label="Developer Portfolio"
            tone="developer"
            links={[
              { label: "Developer Portfolio", href: "/developer" },
              { label: "Marketing Path", href: "/marketing" },
            ]}
          />
        </div>
      </footer>
    </main>
  );
}
