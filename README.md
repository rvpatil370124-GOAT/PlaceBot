# PlaceBot — Nashik Engineering Guide

**AI-powered engineering admission and placement guidance for Nashik students.**

![Next.js](https://img.shields.io/badge/Next.js-16.2.0-000000?logo=nextdotjs)
![React](https://img.shields.io/badge/React-19.2.4-149ECA?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.7.3-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?logo=tailwindcss&logoColor=white)
![Supabase](https://img.shields.io/badge/Database-Supabase-3ECF8E?logo=supabase&logoColor=white)
![Groq](https://img.shields.io/badge/AI-Groq-F55036)

## Overview

PlaceBot is a full-stack web application that helps prospective engineering students explore college placements, MHT-CET admission cutoffs, branch demand and estimated education costs in Nashik, Maharashtra. It combines a conversational AI assistant with interactive decision-support tools, using Next.js API routes, Supabase and Groq's Llama 3.3 model.

The application focuses on three colleges:

| College (application label) | DTE code used in the application |
| --- | --- |
| KK Wagh | EN6164 |
| KBTCOE | EN6091 |
| MET-BKC | EN6231 |

> **Data notice:** PlaceBot is an informational tool, not an official admission authority. Some widgets use hardcoded or generated demo data when database records are unavailable. Historical cutoff matches do not guarantee admission. Confirm cutoffs, fees, seat availability and admission rules with official sources before making a decision.

## Table of contents

- [Features](#features)
- [Technology stack](#technology-stack)
- [System architecture](#system-architecture)
- [Project structure](#project-structure)
- [Getting started](#getting-started)
- [Database requirements](#database-requirements)
- [API reference](#api-reference)
- [Usage](#usage)
- [Current limitations](#current-limitations)
- [Deployment](#deployment)
- [Future improvements](#future-improvements)
- [Contributing and license](#contributing-and-license)

## Features

| Feature | Description |
| --- | --- |
| AI chatbot | Ask natural-language questions about engineering colleges and placements. The server provides database placement records and the selected category code to the language model. |
| Eligibility checker | Enter an MHT-CET percentile to find historical 2025 cutoffs at or below that score. View Round 1 or all available rounds for the selected category. |
| College comparison | Pin up to three college/branch combinations to compare average and highest salary packages, placement rate, cutoff, accreditation grade and estimated tuition. Current UI pin actions default to Computer Engineering. |
| Branch demand heatmap | Explore a college-by-branch grid of demand levels and cutoff details for 2023, 2024 or 2025. Supports category-specific queries and demo fallback values. |
| Placement analytics | View college summary cards, average-package sparklines, year-over-year growth and trend charts. Some summary figures and expanded charts are static. |
| Four-year cost calculator | Compare tuition plus adjustable annual hostel and miscellaneous costs, with the cheapest selected option and estimated savings highlighted. |
| Admission category context | Map Open, OBC, SC, ST, EWS and PWD selections, seat preference and the app's domicile options to CAP category codes. |
| CAP round explainer | Display contextual guidance when CAP rounds are mentioned in chatbot responses. The explanations are static. |
| Personalized onboarding | Collect the user's research goal, preferred branch and admission category in three steps. |
| Responsive interface | Desktop sidebar and chat layout, plus mobile Overview, Compare and Chat tabs. Includes theme preferences and browser print-to-PDF functionality. |
| Placement ticker | Display an animated desktop ticker using predefined placement announcements. |

## Technology stack

| Layer | Technology |
| --- | --- |
| Full-stack framework | Next.js 16.2.0 (App Router) |
| Frontend | React 19.2.4, TypeScript 5.7.3 |
| Styling | Tailwind CSS v4, CSS variables, custom animations |
| UI components | shadcn/ui, Radix UI, Lucide React |
| Data visualization | Recharts 2.15.0, custom SVG sparklines |
| Backend | Next.js Route Handlers |
| Database | Supabase (PostgreSQL), `@supabase/supabase-js` |
| AI inference | Groq SDK, `llama-3.3-70b-versatile` |
| Client-side state | React hooks, localStorage and sessionStorage |
| Analytics | Vercel Analytics |
| Package management | npm, package-lock.json |

## System architecture

```mermaid
flowchart TD
    U[Student] --> UI[Next.js / React interface]
    UI --> LS[Browser storage: preferences and onboarding]
    UI --> C[POST /api/chat]
    C --> DB[(Supabase / PostgreSQL)]
    C --> G[Groq / Llama 3.3]
    G --> C
    C --> UI
    UI --> A[Eligibility, compare, demand and sparkline APIs]
    A --> DB
    A --> UI
    UI --> W[Charts, comparison tray and eligibility results]
    UI --> F[Local cost calculator and demo data]
```

### AI request flow

1. The student sends a question through the chat interface.
2. `hooks/useChat.ts` sends conversation messages and the selected CAP category code to `/api/chat`.
3. The server reads the `colleges` and `placements` tables from Supabase and converts placement records into text context.
4. Groq receives a system prompt, the placement context, the admission category and conversation history. The configured model is `llama-3.3-70b-versatile`, with temperature `0.7` and a maximum of `1024` output tokens.
5. The API returns a JSON object containing the generated answer. The client displays the text progressively using a typing animation (not a token-streaming API).

This is database-context prompting, not a vector-search or embedding-based RAG pipeline. The chat route does not currently retrieve `admission_cutoffs` or fee records directly; the separate widgets use their own API routes or local constants.

## Project structure

```text
PlaceBot-main/
├── app/
│   ├── api/
│   │   ├── chat/route.ts          # AI conversation endpoint
│   │   ├── compare/route.ts       # College comparison endpoint
│   │   ├── demand/route.ts        # Branch demand endpoint
│   │   ├── eligibility/route.ts   # Cutoff matching endpoint
│   │   └── sparkline/route.ts     # Placement trend endpoint
│   ├── globals.css                # Active application styling
│   ├── layout.tsx                 # Root layout, metadata and analytics
│   └── page.tsx                   # Main application page
├── components/
│   ├── chat/                      # Input, messages, welcome and loading
│   ├── layout/                    # Sidebar, navbar and responsive layouts
│   ├── onboarding/                # Three-step onboarding modal
│   ├── ui/                        # Reusable shadcn/ui components
│   ├── widgets/
│   │   ├── CapRoundExplainer.tsx
│   │   ├── CategoryContextPanel.tsx
│   │   ├── ComparisonCard.tsx
│   │   ├── ComparisonTray.tsx
│   │   ├── CostCalculator.tsx
│   │   ├── DemandHeatmap.tsx
│   │   ├── EligibilityPanel.tsx
│   │   ├── GlobalFilters.tsx
│   │   ├── PlacementTicker.tsx
│   │   ├── QuickStatsCard.tsx
│   │   ├── Sparkline.tsx
│   │   └── TrendChart.tsx
│   └── theme-provider.tsx
├── hooks/
│   ├── useChat.ts                 # Chat state and API requests
│   ├── useIsMobile.ts             # Responsive breakpoint detection
│   ├── useScrollAnchor.ts         # Chat scrolling
│   ├── use-mobile.ts
│   └── use-toast.ts
├── lib/
│   ├── categoryMapping.ts         # CAP category mapping logic
│   ├── constants.ts               # College metadata and demo records
│   ├── supabase.ts                # Supabase client configuration
│   └── utils.ts                   # Shared utility functions
├── styles/globals.css             # Additional stylesheet
├── components.json                # shadcn/ui configuration
├── next.config.mjs                # Next.js configuration
├── postcss.config.mjs             # PostCSS configuration
├── tsconfig.json                  # TypeScript configuration
├── next-env.d.ts
├── tsconfig.tsbuildinfo           # Generated TypeScript build cache
├── package.json
├── package-lock.json
├── project.txt                    # Existing project-tree reference
├── .gitignore
└── README.md                      # Project documentation
```

## Getting started

### 1. Prerequisites

- Node.js **20.9.0 or newer** (Node.js 22 recommended).
- npm.
- A Supabase project with the required database tables and populated records.
- A Groq API key with access to the configured model.

### 2. Open the project

Extract the project archive and enter its root directory:

```bash
cd PlaceBot-main
npm ci
```

Use `npm install` instead if you intentionally need to regenerate or update the dependency lockfile.

### 3. Configure environment variables

Create a `.env.local` file in the project root, alongside `package.json`:

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
GROQ_API_KEY=YOUR_GROQ_API_KEY
```

On Linux or macOS, you can create the file with `touch .env.local` and edit it in your preferred editor. For example, `nvim .env.local`.

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | URL of your Supabase project. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anonymous key used by the shared client. Configure database access policies appropriately. |
| `GROQ_API_KEY` | Server-side key used by the chat route; never expose it to the browser. |

`NEXT_PUBLIC_API_URL` is also defined in `lib/constants.ts`, defaulting to `http://localhost:3001`, but the active application requests use relative Next.js API routes. No separate backend server is required by those requests.

Get your credentials from [Supabase](https://supabase.com/dashboard) and the [Groq Console](https://console.groq.com/keys). Do not commit `.env.local`, private API keys or database passwords. Do not substitute a Supabase service-role key for the public anonymous key.

### 4. Prepare the database

Create or connect the tables described in [Database requirements](#database-requirements). The source archive does not include migrations, SQL schema definitions or seed datasets, so a fresh Supabase project will need to be prepared separately.

### 5. Run the application

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The development script binds to `0.0.0.0`; use a trusted network or bind to localhost if you do not need LAN access.

### Available commands

| Command | Purpose |
| --- | --- |
| `npm ci` | Install the locked dependency versions. |
| `npm run dev` | Start the Next.js development server. |
| `npm run build` | Generate a production build. |
| `npm start` | Serve the production build. |
| `npx tsc --noEmit` | Run a separate TypeScript check. |
| `npm run lint` | Configured ESLint command; ESLint and its configuration need to be added before relying on it. |

## Database requirements

The following table contract is inferred from the actual API queries, not from an exported database schema. Exact types, foreign-key constraints, indexes, security policies and existing records were not supplied.

| Table | Fields referenced by the code | Used for |
| --- | --- | --- |
| `colleges` | `name`, `naac_grade`, identifier such as `id`, `uuid` or `college_id` | College lookup and accreditation |
| `placements` | College reference such as `college_id` or `college_name`, `department`, `year`, `avg_lpa`, `highest_lpa`, `placed_percent` | Chat context and comparisons |
| `admission_cutoffs` | `id`, `college_name`, `branch_name`, `category_code`, `round_number`, `mhtcet_cutoff_percentile`, `academic_year`, `demand_index`, `available_seats` | Eligibility, demand heatmap and comparison cutoffs |
| `placement_stats` | `dte_code`, `academic_year`, `avg_package_lpa` | Average-package sparklines |

For compatibility, use the exact application college labels, branch names and CAP codes when inserting records. Store `placements.year` and `admission_cutoffs.academic_year` as numeric years compatible with their queries. For `placement_stats.academic_year`, the sparkline handler currently expects sortable string year labels; normalize the value in the API if your schema uses numbers.

The app recognizes demand levels `Very High`, `High`, `Moderate`, `Low` and `Very Low`. Example category codes include `GOPENH`, `GOBCH`, `LSCH`, `EWS` and `PWDOPENH` (as implemented in `lib/categoryMapping.ts`). Confirm the actual official seat-category and domicile semantics before using these mappings for admissions guidance.

Enable row-level security where appropriate and grant only the read access needed for public college data. Do not expose private student or institutional information to the anonymous client.

## API reference

All endpoints are served by the same Next.js application. Requests and responses use JSON.

| Method | Endpoint | Inputs and behavior |
| --- | --- | --- |
| POST | `/api/chat` | `messages` (role/content array), optional `categoryCode`; returns `{ "text": "..." }`. |
| POST | `/api/compare` | `items` array of `{ college, branch }`; considers at most 3 items; returns `{ data }`. |
| GET | `/api/eligibility` | `percentile`, `categoryCode` (default `GOPENH`), `allRounds` (default false); returns matching 2025 cutoff rows and a Round 1 summary. |
| GET | `/api/demand` | `year` (default 2025), `categoryCode` (default `GOPENH`); returns Round 1 data and unique branch/college lists. |
| GET | `/api/sparkline` | No parameters; returns college-keyed arrays of `{ year, avgLpa }`, averaging available records per year. |

### Example: send a chat message

```bash
curl -X POST http://localhost:3000/api/chat \
  -H 'Content-Type: application/json' \
  -d '{"messages":[{"role":"user","content":"Compare Computer Engineering placements in 2025"}],"categoryCode":"GOPENH"}'
```

### Example: check eligibility

```bash
curl 'http://localhost:3000/api/eligibility?percentile=92&categoryCode=GOPENH&allRounds=true'
```

### Example: compare colleges

```bash
curl -X POST http://localhost:3000/api/compare \
  -H 'Content-Type: application/json' \
  -d '{"items":[{"college":"KK Wagh","branch":"Computer Engineering"},{"college":"KBTCOE","branch":"Computer Engineering"}]}'
```

### Example: branch demand and placement trends

```bash
curl 'http://localhost:3000/api/demand?year=2025&categoryCode=GOPENH'
curl 'http://localhost:3000/api/sparkline'
```

## Usage

1. Complete or skip onboarding and set the admission category in the category panel.
2. Enter a question in the chatbot, or select a predefined quick query.
3. Use the eligibility checker to explore historical cutoff matches for your MHT-CET percentile.
4. Pin colleges to the comparison tray and review the available placement metrics.
5. Explore branch demand and placement trends, and use the cost calculator to estimate four-year expenses.
6. Use **Export PDF** to open the browser's print dialog and choose Save as PDF if supported by your browser.

### Example questions

- Compare Computer Engineering placement packages across all three colleges in 2025.
- Which college has the highest average placement package for my preferred branch?
- How do placement percentages differ between colleges?

For category-specific cutoffs and branch demand, use the dedicated eligibility and heatmap tools. For fee comparisons, use the calculator; its figures are estimates rather than official fee records.

## Current limitations

- **Historical scope:** Eligibility and comparison APIs are fixed to 2025; comparison uses `GOPENH`, Round 1 regardless of the selected category. The heatmap has 2023–2025 selectors.
- **Incomplete AI context:** The chat endpoint includes placement data only. Cutoffs, fees, recruiter lists and branch demand are not directly fetched for chatbot answers. Model output can be inaccurate.
- **Mixed data sources:** The heatmap can generate synthetic values; comparison fields can fall back to college-level mock records; placement ticker, some college statistics and expanded trend charts use predefined data. A live sparkline does not certify every metric on a card.
- **Estimated costs:** The calculator uses hardcoded tuition and an adjustable common hostel/miscellaneous amount. The comparison API itself returns `null` for tuition.
- **Browser-only state:** Category, onboarding and theme preferences persist locally; chat history and pinned comparisons are not saved to a database. No account authentication is implemented. The connection indicator is not a real service-health check.
- **Admission rules:** CAP explanations and category mappings are static and must be reviewed against the applicable official admission process.
- **Security and quality:** Before public deployment, sanitize AI-generated content (the current renderer uses `dangerouslySetInnerHTML`), add rate limiting and stronger input validation, review data exposure and error handling, and enforce database policies. The Next.js configuration currently ignores TypeScript build errors.
- **Repository completeness:** No SQL migrations, seed data, automated tests, ESLint setup, license file or referenced public icon assets are included in the supplied archive. The chat hook does not populate structured chart/table message fields, even though those UI components exist.

## Deployment

PlaceBot can be deployed as a server-capable Next.js application, for example on Vercel or a Node.js host. A static-only host is insufficient for the API routes.

```bash
npm ci
npx tsc --noEmit
npm run build
npm start
```

Configure the three required environment variables on your hosting platform, prepare the Supabase database, verify Groq model access and resolve any type-check or build failures. Production deployment has not been verified from the supplied archive. Next.js also references Google-hosted Geist fonts at build time, so the build environment may need network access.

## Future improvements

Potential improvements (not implemented in the supplied version):

- Import verified, year-specific admission, fee and placement datasets and remove misleading mock fallbacks.
- Extend AI retrieval to include official cutoff, recruiter and fee records with citations.
- Support dynamic admission years, more colleges, and more precise college/branch selection.
- Add database migrations, seed scripts, validation, automated tests and CI checks.
- Add secure account-based chat history and comparison persistence if needed.
- Implement safe Markdown rendering, request throttling and real connection monitoring.
- Add verified screenshots, a deployed demo link and accessible public assets.

## Contributing and license

To contribute, create a feature branch, make focused changes, run the TypeScript check and build, and submit a pull request describing your changes. Keep credentials out of version control and label demo datasets clearly.

No license file or explicit license declaration was supplied. The repository owner should choose and add a license before authorizing reuse or redistribution.

---

**PlaceBot** | Admissions · Placements · Cutoffs · AI-powered guidance
