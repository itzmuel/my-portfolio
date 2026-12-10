import type {
  RecruiterSkillFocus,
  TechnicalSkillGroup,
} from "@/types/portfolio";

const skillGroupContent = [
  {
    title: "Core Development Stack",
    items: [
      "Flutter",
      "Dart",
      "HTML5",
      "CSS3",
      "JavaScript",
      "TypeScript",
      "Bootstrap",
      "Responsive Design",
      "Figma",
      "Node.js",
      "Express.js",
      "REST APIs",
      "API Integration",
    ],
  },
  {
    title: "Programming Languages",
    items: ["Dart", "Kotlin", "JavaScript", "TypeScript", "C#", "Java", "SQL", "Swift", "Python"],
  },
  {
    title: "Mobile Development",
    items: [
      "Flutter",
      "Android SDK",
      "Kotlin Android Development",
      "Java Android Development",
      "Google Maps API",
      "Location Services",
      "SQLite",
      "Retrofit",
      "watchOS Development",
      "WidgetKit",
      "HealthKit",
      "App Groups",
      "Xcode",
    ],
  },
  {
    title: "Frontend Development",
    items: ["HTML5", "CSS3", "JavaScript", "TypeScript", "Bootstrap", "Responsive Design", "Figma"],
  },
  {
    title: "Backend Development",
    items: ["Node.js", "Express.js", "REST APIs", "API Integration", "JSON", "Authentication Concepts"],
  },
  {
    title: "Microsoft Stack",
    items: [
      "Power Apps",
      "Power Automate",
      "Dataverse",
      "Power Pages",
      "Microsoft 365",
      "SharePoint",
      "Power Platform Connectors",
      "Workflow Automation",
    ],
  },
  {
    title: "Cloud and DevOps",
    items: [
      "AWS EC2",
      "AWS S3",
      "AWS Lambda",
      "AWS IAM",
      "AWS VPC",
      "Terraform",
      "Git",
      "GitHub",
      "GitHub Actions",
      "CI/CD Concepts",
    ],
  },
  {
    title: "Databases",
    items: ["SQLite", "SQL Server", "Relational Databases", "Database Design", "Supabase", "Firebase"],
  },
  {
    title: "AI and Automation",
    items: [
      "ChatGPT",
      "Claude",
      "Prompt Engineering",
      "AI-Assisted Development",
      "AI Workflow Design",
      "AI Categorization Systems",
      "Agentic Development Concepts",
      "Copilot Studio (Exposure)",
    ],
  },
  {
    title: "Infrastructure and IT Support",
    items: [
      "VMware",
      "Virtual Machines",
      "Windows",
      "macOS",
      "Linux",
      "Hardware Troubleshooting",
      "Software Troubleshooting",
      "Printer Support",
      "Mobile Device Support",
      "Technical Support",
      "Help Desk Support",
      "End User Support",
      "IT Asset Management",
    ],
  },
  {
    title: "Networking",
    items: [
      "TCP/IP",
      "DNS",
      "DHCP",
      "VPN",
      "Networking Fundamentals",
      "Wireless Networking Concepts",
      "Active Directory Concepts",
      "Azure AD / Entra ID Concepts",
    ],
  },
  {
    title: "Software Development Practices",
    items: [
      "Agile",
      "Scrum",
      "Requirements Gathering",
      "Stakeholder Management",
      "Technical Documentation",
      "Software Testing",
      "Debugging",
      "Git Flow",
      "Version Control",
      "Code Reviews",
      "Problem Solving",
    ],
  },
  {
    title: "Tools and Software",
    items: [
      "Android Studio",
      "Visual Studio",
      "Visual Studio Code",
      "Xcode",
      "GitHub",
      "Jira",
      "Figma",
      "VMware",
      "Microsoft Office",
      "Microsoft 365",
    ],
  },
] satisfies readonly Omit<TechnicalSkillGroup, "verificationStatus">[];

export const technicalSkillGroups = skillGroupContent.map((group) => ({
  ...group,
  verificationStatus: "needs-owner-confirmation" as const,
}));

export const recruiterSkillFocuses = {
  mobile: {
    label: "Mobile-focused",
    verificationStatus: "needs-owner-confirmation",
    items: [
      "Flutter and Cross-Platform Apps",
      "Android SDK with Kotlin and Java",
      "Google Maps API and Location Services",
      "SQLite and Retrofit Integration",
      "Swift, watchOS, HealthKit, WidgetKit",
      "Responsive UX and Figma Workflows",
    ],
  },
  fullstack: {
    label: "Full-stack-focused",
    verificationStatus: "needs-owner-confirmation",
    items: [
      "TypeScript and JavaScript",
      "Node.js and Express APIs",
      "Supabase, SQL Server, and Firebase",
      "REST API Integration and JSON Workflows",
      "AWS Services and CI/CD Concepts",
      "Agile Delivery and Code Reviews",
    ],
  },
  itsupport: {
    label: "IT-support-focused",
    verificationStatus: "needs-owner-confirmation",
    items: [
      "Windows, macOS, and Linux Support",
      "Help Desk and End User Support",
      "Hardware and Software Troubleshooting",
      "Networking Fundamentals (TCP/IP, DNS, DHCP, VPN)",
      "VMware and Virtual Machines",
      "IT Asset Management and Device Support",
    ],
  },
} satisfies Record<string, RecruiterSkillFocus>;

export type RecruiterFocus = keyof typeof recruiterSkillFocuses;
