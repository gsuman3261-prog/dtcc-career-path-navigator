# DTCC Career Path Navigator

## Overview

This is a **Career Path Navigator** application for DTCC (Depository Trust & Clearing Corporation) that helps employees explore career trajectories, analyze skill gaps, and track professional development progress. The app allows users to browse organizational roles, compare their current skills against target role requirements, visualize career paths between roles, and manage learning activities. Managers can view a Team Dashboard showing their direct reports' skill gaps and recommend training courses. A **Virtual Mentor AI** (powered by Azure OpenAI / Microsoft Copilot) provides personalized career advice based on the user's profile, skills, gaps, and learning activities.

The application is a full-stack TypeScript project with a React frontend and Express backend, using PostgreSQL for data persistence.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend
- **Framework**: React 18 with TypeScript (no SSR — `rsc: false` in components.json)
- **Routing**: Wouter (lightweight client-side router)
- **State/Data Fetching**: TanStack React Query for server state management
- **UI Components**: shadcn/ui (new-york style) built on Radix UI primitives
- **Styling**: Tailwind CSS v4 with CSS variables for theming, custom fonts (Syne for display, DM Sans for body)
- **Build Tool**: Vite with path aliases (`@/` → `client/src/`, `@shared/` → `shared/`)

**Key frontend pages:**
- `/` — Role Library: Browse all organizational roles and their required skills
- `/gap-analysis` — Gap Analysis: Compare user's current skills against a target role
- `/career-path` — Career Path Visualization: See progression paths between roles
- `/progress` — Progress Tracker: Manage learning activities and track completion

**API layer**: `client/src/lib/api.ts` provides a typed wrapper around fetch calls to `/api/*` endpoints. The query client in `queryClient.ts` provides a generic query function that uses query keys as URLs.

### Backend
- **Framework**: Express 5 on Node.js with TypeScript (runs via `tsx`)
- **HTTP Server**: Node's `createServer` wrapping Express
- **Development**: Vite dev server middleware is integrated for HMR during development
- **Production**: Static files served from `dist/public` with SPA fallback

**API Routes** (defined in `server/routes.ts`):
- `GET /api/roles` — List all roles
- `GET /api/roles/:id` — Get a single role
- `POST /api/roles` — Create a new role
- `GET /api/user-skills` — List user's skill levels
- `POST /api/user-skills` — Upsert a user skill (create or update by skill name)
- `GET /api/activities` — List learning activities
- `POST /api/activities` — Create a new activity
- `PATCH /api/activities/:id/toggle` — Toggle activity completion status

### Data Storage
- **Database**: PostgreSQL (required via `DATABASE_URL` environment variable)
- **ORM**: Drizzle ORM with `drizzle-zod` for schema validation
- **Schema** (in `shared/schema.ts`):
  - `roles` — Organizational roles with title, department, level, icon, years of experience, description, and skills (JSONB storing `Record<string, number>` of skill name to proficiency level)
  - `user_skills` — User's current skill levels (unique by skill name)
  - `activities` — Learning activities (courses, certifications, projects, mentorships) with completion tracking
- **Migrations**: Managed via `drizzle-kit push` (schema-push approach, no migration files needed)
- **Seeding**: `server/seed.ts` provides initial data for roles and activities

### Build Process
- **Client build**: Vite builds React app to `dist/public`
- **Server build**: esbuild bundles server code to `dist/index.cjs`, with key dependencies bundled (listed in allowlist in `script/build.ts`) and others externalized
- **Commands**: `npm run dev` for development, `npm run build` for production build, `npm start` for production server, `npm run db:push` for database schema sync

### Shared Code
The `shared/` directory contains the database schema and types used by both frontend and backend. Insert schemas are generated with `drizzle-zod` and used for request validation on the server.

## External Dependencies

### Database
- **PostgreSQL** — Primary data store, connected via `DATABASE_URL` environment variable. Uses `pg` (node-postgres) driver with Drizzle ORM.
- **connect-pg-simple** — Available for session storage (listed as dependency but session auth not yet implemented)

### Key NPM Packages
- **drizzle-orm** + **drizzle-kit** — Database ORM and schema management
- **express** v5 — HTTP server framework
- **@tanstack/react-query** — Client-side data fetching and caching
- **wouter** — Client-side routing
- **zod** + **drizzle-zod** — Schema validation
- **Radix UI** — Full suite of accessible UI primitives (accordion, dialog, dropdown, select, tabs, tooltip, etc.)
- **recharts** — Charting library (available via shadcn chart component)
- **embla-carousel-react** — Carousel functionality
- **react-day-picker** — Calendar/date picker
- **vaul** — Drawer component
- **react-resizable-panels** — Resizable panel layouts

### Replit-Specific
- **@replit/vite-plugin-runtime-error-modal** — Runtime error overlay in development
- **@replit/vite-plugin-cartographer** — Dev tooling (dev only)
- **@replit/vite-plugin-dev-banner** — Dev banner (dev only)
- Custom `vite-plugin-meta-images` — Updates OpenGraph meta tags with correct Replit deployment URL