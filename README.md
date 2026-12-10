# Samuel Onyenwe Portfolio

A portfolio site presenting software development projects and marketing work. It uses Next.js App Router, React, TypeScript, Tailwind CSS, and Framer Motion.

## Architecture

- `app/` contains the route pages and root layout. Existing public URLs remain unchanged.
- `components/` contains reusable navigation, footer, project card, section heading, and action link components.
- `data/` contains typed portfolio profile, project, experience, skills, and marketing content.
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

## Validation

```bash
npm run lint
npm run typecheck
npm run build
```
