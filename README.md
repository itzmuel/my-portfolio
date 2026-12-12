# Samuel Onyenwe Portfolio

A portfolio site presenting software development projects and marketing work. It uses Next.js App Router, React, TypeScript, Tailwind CSS, and Framer Motion.

## Architecture

- `app/` contains the route pages and root layout. Existing public URLs remain unchanged.
- `components/` contains reusable navigation, footer, project card, section heading, and action link components.
- `components/home/` contains homepage-specific navigation, pathway, hero, and content sections.
- `components/recruiter/` contains role selection, evidence-backed profile sections, guided discovery, and the HTML résumé preview.
- `data/` contains typed portfolio profile, project, experience, skills, marketing, and homepage content.
- `data/recruiter.ts` defines the public role profiles, capabilities, and guided-discovery requirements; `data/resumes.ts` lists only authorized owner-supplied résumé files.
- `lib/recruiter-profile.ts` resolves profiles from sanitized public evidence. `/api/resume/[role]` generates a selectable-text PDF from the same public profile data.
- `types/` defines the shared TypeScript interfaces for portfolio content.
- `public/` contains local portfolio images and other static assets.

## Requirements

- Node.js compatible with the installed Next.js version
- npm

## Installation

```bash
npm install
```

## Development

Start the local development server:

```bash
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

Recruiter pages are available at `/recruiter` and `/recruiter/resumes`. Role profiles are shareable using the `?role=<role-id>` query parameter. No static résumé PDF is offered unless an owner-approved file is added to the résumé manifest.

## Validation

```bash
npm run lint
npm run typecheck
npm run build
```
