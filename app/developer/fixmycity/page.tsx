import Link from "next/link";
import Image from "next/image";
import { softwareProjects } from "@/data/projects";

const objectives = [
  {
    title: "Simplify Reporting",
    text: "Reduce the complexity of reporting city issues.",
  },
  {
    title: "Improve Transparency",
    text: "Allow citizens to track report progress.",
  },
  {
    title: "Increase Efficiency",
    text: "Provide municipalities with centralized issue management.",
  },
  {
    title: "Encourage Community Participation",
    text: "Promote active citizen engagement in maintaining communities.",
  },
] as const;

const fixMyCityProject = softwareProjects[0];
const stack = fixMyCityProject.technologies?.map((technology) => [
  technology === "Flutter" ? "Mobile framework" : "Programming language",
  technology,
] as const) ?? [];

const screenshots = [
  {
    title: "Home Dashboard",
    src: "/fixmycity/my-reports.png",
  },
  {
    title: "Report Flow",
    src: "/fixmycity/help-safety.png",
  },
  {
    title: "Help and Safety",
    src: "/fixmycity/report-flow.png",
  },
  {
    title: "My Reports",
    src: "/fixmycity/home-dashboard.png",
  },
] as const;

export default function FixMyCityCaseStudyPage() {
  return (
    <main className="min-h-screen bg-[#02050d] text-white">
      <header className="border-b border-white/10 bg-black/50 backdrop-blur-xl">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-5">
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-developer-light">Case Study</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">
              {fixMyCityProject.name}
            </h1>
          </div>
          <Link
            href="/developer"
            className="rounded-full border border-white/15 px-4 py-2 text-sm font-semibold text-white/85 hover:bg-white/10"
          >
            Back to Developer Portfolio
          </Link>
        </div>
      </header>

      <section className="border-b border-white/10 px-6 py-14">
        <div className="mx-auto grid w-full max-w-6xl gap-8 lg:grid-cols-[1.2fr_0.8fr]">
          <div>
            <h2 className="text-4xl font-semibold tracking-[-0.04em] sm:text-5xl">Project Overview</h2>
            <p className="mt-6 text-lg leading-8 text-white/75 sm:text-xl sm:leading-9">
              A citizen issue reporting project with a Flutter and Dart mobile application.
              Details about the broader project scope and implementation require owner
              confirmation.
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
            <p className="text-xs uppercase tracking-[0.2em] text-white/55">Project Details</p>
            <dl className="mt-4 space-y-3 text-sm text-white/80">
              <div className="flex justify-between gap-4">
                <dt className="text-white/55">Mobile stack</dt>
                <dd>Flutter + Dart</dd>
              </div>
              {fixMyCityProject.repository ? (
                <div className="flex justify-between gap-4">
                  <dt className="text-white/55">Repository</dt>
                  <dd>
                    <a
                      href={fixMyCityProject.repository}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-developer-light hover:text-developer"
                    >
                      View on GitHub
                    </a>
                  </dd>
                </div>
              ) : null}
            </dl>
          </div>
        </div>
      </section>

      <section className="border-b border-white/10 px-6 py-14">
        <div className="mx-auto w-full max-w-6xl">
          <h2 className="text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">Project Status</h2>
          <p className="mt-5 max-w-4xl text-white/70">
            Implementation scope, delivery dates, integrations, and deployment status require
            owner confirmation and are not represented here as completed capabilities.
          </p>
        </div>
      </section>

      <section className="border-b border-white/10 px-6 py-14">
        <div className="mx-auto w-full max-w-6xl">
          <h2 className="text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">App Screenshots</h2>
          <p className="mt-4 max-w-4xl text-white/70">
            Screenshots from the FixMyCity project. Their feature scope and implementation status
            require owner confirmation.
          </p>
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {screenshots.map((shot) => (
              <article key={shot.title} className="rounded-2xl border border-white/10 bg-white/5 p-6">
                <div className="relative mb-4 mx-auto w-full max-w-[240px] overflow-hidden rounded-xl border border-white/10 bg-black/25 sm:max-w-[260px]">
                  <Image
                    src={shot.src}
                    alt={`${shot.title} mobile screen`}
                    width={768}
                    height={1664}
                    className="h-auto w-full"
                  />
                </div>
                <h3 className="text-2xl font-semibold tracking-[-0.02em]">{shot.title}</h3>
                <p className="mt-3 text-white/72">Screen details require owner confirmation.</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-white/10 px-6 py-14">
        <div className="mx-auto w-full max-w-6xl">
          <h2 className="text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">Problem Context</h2>
          <p className="mt-5 max-w-5xl text-white/72">
            The project explores municipal issue reporting. The research and assumptions behind
            this problem context require owner confirmation.
          </p>
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
              <h3 className="text-xl font-semibold">Citizen Perspective</h3>
              <p className="mt-4 text-white/72">Research details require owner confirmation.</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
              <h3 className="text-xl font-semibold">Municipal Perspective</h3>
              <p className="mt-4 text-white/72">Research details require owner confirmation.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-white/10 px-6 py-14">
        <div className="mx-auto w-full max-w-6xl">
          <h2 className="text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">Project Scope</h2>
          <p className="mt-5 max-w-5xl text-white/72">
            FixMyCity is presented as a citizen issue reporting project. The exact implemented
            features, integrations, and operational workflows require owner confirmation.
          </p>
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
              <h3 className="text-xl font-semibold text-developer-light">Mobile Application</h3>
              <p className="mt-4 text-white/72">Technology: Flutter and Dart.</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
              <h3 className="text-xl font-semibold text-developer-light">Additional Capabilities</h3>
              <p className="mt-4 text-white/72">
                Any web dashboard, backend service, or external integration is pending
                confirmation.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-white/10 px-6 py-14">
        <div className="mx-auto w-full max-w-6xl">
          <h2 className="text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">Objectives</h2>
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {objectives.map((objective) => (
              <article key={objective.title} className="rounded-2xl border border-white/10 bg-white/5 p-6">
                <h3 className="text-xl font-semibold">{objective.title}</h3>
                <p className="mt-2 text-white/72">{objective.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-white/10 px-6 py-14">
        <div className="mx-auto w-full max-w-6xl">
          <h2 className="text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">Technology Stack</h2>
          <div className="mt-6 overflow-hidden rounded-2xl border border-white/10">
            <table className="w-full border-collapse text-left text-sm sm:text-base">
              <thead className="bg-white/8 text-white/80">
                <tr>
                  <th className="px-5 py-3 font-semibold">Component</th>
                  <th className="px-5 py-3 font-semibold">Technology</th>
                </tr>
              </thead>
              <tbody>
                {stack.map(([component, technology], index) => (
                  <tr key={component} className={index % 2 === 0 ? "bg-white/[0.03]" : "bg-transparent"}>
                    <td className="px-5 py-3 text-white/72">{component}</td>
                    <td className="px-5 py-3 text-white">{technology}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="border-b border-white/10 px-6 py-14">
        <div className="mx-auto w-full max-w-6xl">
          <h2 className="text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">Architecture and Workflow</h2>
          <p className="mt-4 max-w-5xl text-white/72">
            Backend architecture and operational workflow details have not been confirmed. The
            diagram below only identifies the confirmed mobile technology.
          </p>

          <div className="mt-8 grid gap-6 lg:grid-cols-2">
            <article className="rounded-2xl border border-white/10 bg-white/5 p-6">
              <h3 className="text-2xl font-semibold tracking-[-0.02em]">Technology Information</h3>
              <div className="mt-5 rounded-xl border border-white/10 bg-black/25 p-4 sm:p-5">
                <div className="flex flex-col items-center gap-2 text-center text-sm text-white/80 sm:text-base">
                  <div className="rounded-lg border border-white/10 bg-white/5 px-4 py-2">Flutter</div>
                  <span className="text-white/45">+</span>
                  <div className="rounded-lg border border-white/10 bg-white/5 px-4 py-2">Dart</div>
                </div>
              </div>
              <p className="mt-4 text-white/70">
                Other implementation details require owner confirmation.
              </p>
            </article>

            <article className="rounded-2xl border border-white/10 bg-white/5 p-6">
              <h3 className="text-2xl font-semibold tracking-[-0.02em]">Workflow Details</h3>
              <div className="mt-5 rounded-xl border border-white/10 bg-black/25 p-4 sm:p-5">
                <p className="text-center text-white/75">Workflow status requires owner confirmation.</p>
              </div>
            </article>
          </div>
        </div>
      </section>

      <section className="border-b border-white/10 px-6 py-14">
        <div className="mx-auto w-full max-w-6xl">
          <h2 className="text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">Security and Access</h2>
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
              <h3 className="text-xl font-semibold">Authentication</h3>
              <p className="mt-4 text-white/72">Implementation details require owner confirmation.</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
              <h3 className="text-xl font-semibold">Authorization</h3>
              <p className="mt-4 text-white/72">Implementation details require owner confirmation.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-white/10 px-6 py-14">
        <div className="mx-auto w-full max-w-6xl">
          <h2 className="text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">Survey Findings</h2>
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
              <h3 className="text-xl font-semibold">Research Method</h3>
              <p className="mt-4 text-white/72">Research details require owner confirmation.</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
              <h3 className="text-xl font-semibold">Research Findings</h3>
              <p className="mt-4 text-white/72">Findings require owner confirmation.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-white/10 px-6 py-14">
        <div className="mx-auto w-full max-w-6xl">
          <h2 className="text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">SWOT Analysis</h2>
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
              <h3 className="text-xl font-semibold text-[#34d399]">Strengths</h3>
              <p className="mt-4 text-white/72">Analysis requires owner confirmation.</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
              <h3 className="text-xl font-semibold text-[#f87171]">Weaknesses</h3>
              <p className="mt-4 text-white/72">Analysis requires owner confirmation.</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
              <h3 className="text-xl font-semibold text-developer-light">Opportunities</h3>
              <p className="mt-4 text-white/72">Analysis requires owner confirmation.</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
              <h3 className="text-xl font-semibold text-[#fbbf24]">Threats</h3>
              <p className="mt-4 text-white/72">Analysis requires owner confirmation.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-white/10 px-6 py-14">
        <div className="mx-auto w-full max-w-6xl">
          <h2 className="text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">Results</h2>
          <div className="mt-6 grid gap-5 md:grid-cols-2">
            <article className="rounded-2xl border border-white/10 bg-white/5 p-6">
              <h3 className="text-xl font-semibold">Project Outcomes</h3>
              <p className="mt-2 text-white/72">Measured outcomes require owner confirmation.</p>
            </article>
            <article className="rounded-2xl border border-white/10 bg-white/5 p-6">
              <h3 className="text-xl font-semibold">Performance Metrics</h3>
              <p className="mt-2 text-white/72">No verified metrics are being presented.</p>
            </article>
            <article className="rounded-2xl border border-white/10 bg-white/5 p-6">
              <h3 className="text-xl font-semibold">Deployment Status</h3>
              <p className="mt-2 text-white/72">Deployment status requires owner confirmation.</p>
            </article>
            <article className="rounded-2xl border border-white/10 bg-white/5 p-6">
              <h3 className="text-xl font-semibold">Production Capabilities</h3>
              <p className="mt-2 text-white/72">No production capabilities are being claimed.</p>
            </article>
          </div>
        </div>
      </section>

      <section className="px-6 py-14">
        <div className="mx-auto w-full max-w-6xl">
          <h2 className="text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">Possible Future Enhancements</h2>
          <p className="mt-4 text-white/70">Items below are unconfirmed ideas, not implemented features.</p>
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              "Push notifications",
              "Heatmap visualization",
              "Offline reporting",
              "Multi-city support",
              "Role-based administration",
              "SLA monitoring",
            ].map((item) => (
              <span
                key={item}
                className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white/78"
              >
                {item}
              </span>
            ))}
          </div>
          <h3 className="mt-12 text-2xl font-semibold tracking-[-0.02em]">Conclusion</h3>
          <p className="mt-4 max-w-5xl text-white/72">
            FixMyCity is a citizen issue reporting project using Flutter and Dart for its mobile
            application. Further project details are pending owner confirmation.
          </p>
        </div>
      </section>
    </main>
  );
}
