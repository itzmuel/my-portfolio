import { developerTechnicalSkills } from "@/data/developer";
import { softwareProjects } from "@/data/projects";

const fixMyCity = softwareProjects.find(
  (project) =>
    project.id === "fixmycity" &&
    project.visibility === "public" &&
    project.verificationStatus === "verified",
);
const mobileStack = fixMyCity?.technologyGroups?.find(
  (group) => group.category === "Mobile development",
)?.items;
const webStack = developerTechnicalSkills.find(
  (group) => group.title === "Web development" && group.verificationStatus === "verified",
)?.items;
const evidence = [
  ...(mobileStack?.length
    ? [{ label: "Mobile stack", value: mobileStack.slice(0, 2).join(" · ") }]
    : []),
  ...(fixMyCity ? [{ label: "Project area", value: fixMyCity.category }] : []),
  ...(webStack?.length
    ? [{ label: "Web stack", value: webStack.slice(0, 2).join(" · ") }]
    : []),
];

export function DeveloperEvidenceStrip() {
  return (
    <section
      className="border-b border-white/10 bg-white/[0.02]"
      aria-label="Project work and technologies"
    >
      <div className="site-container grid gap-5 py-6 sm:grid-cols-3 sm:gap-8">
        {evidence.map((item) => (
          <div key={item.label}>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-slate-500">
              {item.label}
            </p>
            <p className="mt-2 text-sm font-medium text-slate-200">{item.value}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
