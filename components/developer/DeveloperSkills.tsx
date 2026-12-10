import { developerCapabilities } from "@/data/developer";
import { softwareProjects } from "@/data/projects";

const verifiedProjectIds = new Set(
  softwareProjects
    .filter((project) => project.verificationStatus === "verified")
    .map((project) => project.id),
);

const visibleCapabilities = developerCapabilities.filter(
  (capability) =>
    capability.verificationStatus === "verified" &&
    capability.projectIds.every((projectId) => verifiedProjectIds.has(projectId)),
);

const technologyGroups = visibleCapabilities.map(({ id, title, items }) => ({
  id,
  title,
  items,
}));

export function DeveloperSkills() {
  return (
    <section
      id="skills"
      tabIndex={-1}
      className="scroll-mt-24 border-b border-white/10 bg-[#050c17] py-16 sm:py-20"
      aria-labelledby="developer-skills-heading"
    >
      <div className="site-container">
        <div className="mb-9 max-w-2xl">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-developer-light">
            Technologies in evidence
          </p>
          <h2
            id="developer-skills-heading"
            className="mt-3 text-3xl font-semibold tracking-[-0.05em] text-white sm:text-4xl"
          >
            Skills grounded in current code and project materials.
          </h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {technologyGroups.map((group) => (
            <div
              key={group.id}
              className="rounded-lg border border-white/10 bg-white/[0.025] p-5"
            >
              <h3 className="text-sm font-semibold text-slate-200">{group.title}</h3>
              <ul className="mt-4 flex flex-wrap gap-2">
                {group.items.map((item) => (
                  <li
                    key={item}
                    className="rounded-full border border-white/10 px-3 py-1.5 text-xs text-slate-300"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
