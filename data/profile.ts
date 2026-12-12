import type { PortfolioProfile } from "@/types/portfolio";

export const portfolioProfile = {
  name: "Samuel Onyenwe",
  role: "Software Developer & Marketing Strategist",
  professionalIdentity: ["Engineering", "Marketing strategy", "Business operations"],
  publicLocation: {
    city: "Edmonton",
    province: "Alberta",
    country: "Canada",
    displayLabel: "Edmonton, Alberta, Canada",
  },
  summary: "Building modern products, practical workflows, and applications.",
  email: "samuelonyenwe6@gmail.com",
  links: {
    github: "https://github.com/itzmuel",
    linkedin: "https://www.linkedin.com/in/samuel-onyenwe",
  },
} satisfies PortfolioProfile;
