import type { CaseStudyRecord } from "@/types/case-study";

export const fixMyCityCaseStudy: CaseStudyRecord = {
  id: "fixmycity-case-study",
  slug: "fixmycity",
  discipline: "Engineering",
  sourceId: "fixmycity",
  publicationStatus: "published",
  visibility: "public",
  title: "FixMyCity",
  subtitle: "Making civic issue reporting more accessible.",
  overview:
    "FixMyCity is an academic capstone application designed to provide community members with a structured way to report local infrastructure concerns, submit supporting information and follow the progress of their reports.",
  seoDescription:
    "Explore FixMyCity, an academic Flutter mobile app for structured civic issue reporting.",
  relatedIds: ["fixmycity-admin"],
  sections: [
    {
      id: "problem-context",
      eyebrow: "01 / Context",
      heading: "Reporting community issues should be straightforward.",
      type: "narrative",
      paragraphs: [
        "Community members may encounter infrastructure concerns such as damaged roads, public-space maintenance issues or other local problems that require reporting.",
        "The project explores how a mobile application can make reporting and tracking these concerns more structured and accessible.",
        "This project reflects a product exploration rather than formal findings from user research or a documented municipal deployment.",
      ],
    },
    {
      id: "product-objectives",
      eyebrow: "02 / Objectives",
      heading: "Product objectives",
      type: "feature-grid",
      items: [
        { title: "Simplify submission", description: "Provide a clear flow for selecting an issue and submitting relevant details." },
        { title: "Capture evidence", description: "Associate reports with descriptions, location information and supporting photographs." },
        { title: "Access report history", description: "Give users a personal view of the reports they submitted." },
        { title: "Clarify status", description: "Present available report status information in a readable interface." },
        { title: "Support review", description: "Provide a separate administrative interface for structured report review." },
      ],
    },
    {
      id: "user-journey",
      eyebrow: "03 / Journey",
      heading: "From an issue to a submitted report",
      type: "workflow",
      steps: [
        { title: "Access", description: "Open the application and access an account." },
        { title: "Choose", description: "Select the issue category that best describes the concern." },
        { title: "Describe", description: "Add report details and supporting context." },
        { title: "Locate", description: "Capture location information and resolve an address where available." },
        { title: "Attach", description: "Select or capture a supporting photograph when appropriate." },
        { title: "Track", description: "Submit the report and view it in the personal reports area." },
      ],
    },
    {
      id: "core-features",
      eyebrow: "04 / Features",
      heading: "Core application features",
      type: "feature-grid",
      items: [
        { title: "Account access", description: "Create an account and sign in with email and password through the implemented authentication flow." },
        { title: "Issue reporting", description: "Submit a description, location and photo for a selected issue category." },
        { title: "Location services", description: "Use device location and geocoding services to associate and resolve report locations." },
        { title: "Photo evidence", description: "Select an image as supporting evidence for a report." },
        { title: "Report management", description: "View reports submitted by the signed-in user." },
        { title: "Community reports", description: "Browse community submissions and available status trends." },
      ],
    },
    {
      id: "architecture",
      eyebrow: "05 / Architecture",
      heading: "Application architecture",
      type: "architecture",
      groups: [
        { title: "Mobile interface", items: ["Flutter", "Dart", "go_router"] },
        { title: "Application services", items: ["Authentication", "Report services", "Location services", "Image selection"] },
        { title: "Backend data", items: ["Supabase Auth", "PostgreSQL", "Supabase Storage"] },
      ],
      textAlternative:
        "The Flutter and Dart interface uses go_router and application services for authentication, reports, location and image handling. Those services use Supabase Auth, PostgreSQL and Supabase Storage.",
    },
    {
      id: "technical-decisions",
      eyebrow: "06 / Decisions",
      heading: "Technical decisions",
      type: "feature-grid",
      items: [
        { title: "Cross-platform development", description: "Flutter and Dart provide the verified mobile application stack." },
        { title: "Navigation", description: "The repository documents go_router as the application routing approach." },
        { title: "Data persistence", description: "Supabase services and PostgreSQL support authentication and report data." },
        { title: "Device capabilities", description: "geolocator, geocoding and image_picker support location and photo workflows." },
        { title: "Application organization", description: "The source separates router, models, screens, services, shell and shared widgets." },
      ],
    },
    {
      id: "screens",
      eyebrow: "07 / Product",
      heading: "Application screens",
      type: "gallery",
      items: [
        { src: "/images/projects/fixmycity/screenshots/my-reports.png", alt: "FixMyCity home dashboard with report, community and report issue actions", title: "Home dashboard", description: "The main dashboard provides access to reporting and community information." },
        { src: "/images/projects/fixmycity/screenshots/help-safety.png", alt: "FixMyCity report issue category selection screen", title: "Report issue", description: "Users choose an issue category before entering report details." },
        { src: "/images/projects/fixmycity/screenshots/home-dashboard.png", alt: "FixMyCity My Reports screen listing submitted and resolved reports", title: "My reports", description: "The personal report view displays submitted reports and status labels." },
        { src: "/images/projects/fixmycity/screenshots/report-flow.png", alt: "FixMyCity Help and Safety screen with emergency guidance and reporting categories", title: "Help and safety", description: "The application provides help and emergency guidance alongside issue reporting." },
      ],
    },
    {
      id: "admin-system",
      eyebrow: "08 / Related system",
      heading: "Administrative report review",
      type: "narrative",
      paragraphs: [
        "A separate FixMyCity Admin Dashboard is associated with the citizen-facing application. The verified stack is React, TypeScript, Vite and Supabase.",
        "The repository documents administrative report access and report search; this case study does not claim real municipal deployment or operational use.",
      ],
    },
    {
      id: "recognition",
      eyebrow: "09 / Recognition",
      heading: "Academic recognition",
      type: "recognition",
      title: "Best Project",
      description:
        "FixMyCity received Best Project recognition at Conestoga College as part of its academic capstone presentation.",
    },
    {
      id: "future",
      eyebrow: "10 / Future",
      heading: "Future development opportunities",
      type: "reflection",
      items: [
        "Improve report lifecycle management and status transitions.",
        "Expand accessibility testing and keyboard and screen-reader support.",
        "Add more comprehensive automated testing.",
        "Evaluate notification workflows.",
        "Expand administrative reporting tools.",
        "Complete a production-readiness assessment before any public deployment claim.",
      ],
    },
  ],
};
