# Ahorrando

A frontend prototype for **Ahorrando**, a cooperative savings circle (Esusu / Ajo / ROSCA) app on the XRP Ledger. Groups of 5–20 people contribute RLUSD each cycle, one member receives the pot per cycle, and emergency advances can be requested from a shared reserve buffer with committee approval.

This is a **testnet demo**: there is no backend, no smart contract and no wallet connection. Every figure comes from typed mock data in `lib/mock`, served through async functions in `lib/api.ts` so a real API can be swapped in later.

## Tech stack

- Next.js 16 (App Router) + React 19 + TypeScript (strict)
- Tailwind CSS v4 with design tokens in `app/globals.css`
- lucide-react icons, Recharts charts
- Self-hosted Fraunces (headings) and Inter (body) via `next/font/local`; SIL OFL licences in `app/fonts/`

## Run it

Requires Node.js 20.9+ (built and tested on Node 22).

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Other scripts:

```bash
npm run build      # production build
npm run start      # serve the production build
npm run typecheck  # tsc --noEmit
```

## What is included

### Marketing site (`/`)

Landing page with Navbar, Hero, Problem, How it works, Features, For cooperatives, Pricing, Community, FAQ, final CTA and Footer. Testimonials are clearly labelled as illustrative. Every image is a fixed placeholder slot (`ImageSlot`) rather than a stock photo.

### App pages

| Route | What it shows |
| --- | --- |
| `/dashboard` | Greeting, total saved, next contribution, next payout, dismissible alerts, circle cards and recent activity. |
| `/circles/new` | Four-step form (basics, members & payout order, approval rule, review) that creates a circle and returns a shareable invite link. |
| `/join/[code]` | Invite page with terms, rules and payout rotation; accepting asks for confirmation and shows a success state. |
| `/circles/[id]` | Payout timeline, member payment status (paid / pending / late), reserve buffer progress, rules and filterable transaction history with sample explorer links. |
| `/circles/[id]/loans` | Request an advance with a live fee breakdown and confirmation dialog, plus requests and committee voting with approval progress. |
| `/profile` | Reputation score, contribution stats, stacked repayment history chart and recent repayments with sample explorer links. |
| `/admin` | Cooperative overview, monthly collections chart, searchable/filterable member table and a mock CSV report export. |

Sample data:

- Circles: `c1` Balogun Market Ajo, `c2` Kolade Family Circle, `c3` NYSC Friends Savings, `c4` New Dawn Traders.
- Invite codes: `BALOG5`, `KOLAD3`, `NYSCF4`, `DAWN07`.
- Members are visible in the cooperative admin table, with Amara Okafor as the signed-in member.

### Amounts and currency

All amounts are shown in **RLUSD**, with an estimated Naira value underneath. The conversion uses a clearly labelled **sample rate of ₦1,600 per 1 RLUSD** (`SAMPLE_NGN_PER_RLUSD` in `lib/format.ts`). It is not a live quote.

### Testnet demo disclaimers

- The shell is labelled “Testnet demo” on desktop and mobile.
- Every action that could move money (requesting an advance, approving an advance, joining a circle, creating a circle) shows a confirmation or review step first and states that no funds move in the demo.
- Transaction explorer links point to `testnet.xrpl.org` using fake, deterministic hashes and are labelled “Sample explorer link”. They will not resolve to real transactions.
- Nothing claims audits, partners or real user numbers. Community testimonials are labelled as illustrative; the admin cooperative is sample data.

## Loading, empty and error states

Every app page uses the same async query hook (`lib/hooks/useMockQuery.ts`) and has loading skeletons, empty states and retryable error states. Preview them with a query parameter:

```
/dashboard?demo=empty
/dashboard?demo=error
/dashboard?demo=slow
```

The sidebar (desktop) and navigation drawer (mobile) include a “Preview state” control that sets the same parameter. Supported values are `normal` (default), `empty`, `error` and `slow`.

Creating a circle stores it in memory for the current browser tab so the invite page and circle detail page work immediately; refreshing clears it. Typing a circle name containing “fail” triggers the create error path.

## Project structure

```
app/
  page.tsx                 landing page
  layout.tsx               fonts, metadata, ToastProvider, skip link
  globals.css              Tailwind import + design tokens and animations
  fonts/                   self-hosted Fraunces + Inter woff2 files and licence
  (app)/
    layout.tsx             AppShell wrapper for app pages
    dashboard/             page.tsx (server) + DashboardClient.tsx
    circles/new/           multi-step create flow
    circles/[id]/          circle detail + loans/ advance page
    join/[code]/           invite acceptance page
    profile/               reputation + repayment history
    admin/                 cooperative overview + member table + CSV export
components/
  brand/Logo.tsx
  landing/                 one component per landing section
  app/                     AppShell, PageHeader, CircleCard, AlertList, PaymentTable,
                           PayoutTimeline, TransactionList, LoanRequestCard,
                           RepaymentChart, CollectionsChart, RepaymentTable, DemoStateControl
  ui/                      reusable kit: Button, Card, Badge, StatusBadge, Amount, Avatar,
                           ProgressBar, ConfirmDialog, Toast, Field, StatCard, Skeleton,
                           States (EmptyState/ErrorState), Accordion, ImageSlot, SectionHeading
lib/
  api.ts                   async mock API functions (the seam for a real backend)
  mock/                    typed mock data: circles, transactions, loans, user, admin, landing copy
  hooks/useMockQuery.ts    loading/error/retry + ?demo= handling
  types.ts                 shared domain types
  format.ts                RLUSD/Naira/date helpers and sample rate
  explorer.ts              sample XRPL Testnet explorer URL helper
  images.ts                all landing image slot configs
  report.ts                pure CSV builder for the mock admin export
```

## Replacing the mock API

`lib/api.ts` is the only data-access layer the pages import. Each function is `async` and returns typed data (`getDashboard`, `getCircleDetail`, `getCircleForInvite`, `acceptInvite`, `getCircleLoans`, `requestAdvance`, `castVote`, `getProfile`, `getAdminOverview`, `createCircle`, `getMyCircles`).

To connect a real backend or XRPL integration:

1. Replace the bodies of those functions with real requests while keeping the return shapes in `lib/types.ts` (or update the types and the components together).
2. The second `opts` argument (`MockRequestOptions`: `empty`, `fail`, `delayMs`) exists only for previewing states. A real client can ignore it, and `?demo=` can be removed.
3. Remove or disconnect `lib/mock` once the API returns real data. `createCircle` currently keeps new circles in a module-level array so the demo flow works without persistence; a real implementation should persist server-side.
4. `requestAdvance` and `castVote` only simulate success. The loans page stores vote and new-request changes locally so the UI updates immediately; a real API should return the authoritative updated request.

## Image placeholders

All landing images are declared in `lib/images.ts` with `src: ""` so the page renders `<ImageSlot>` placeholders (dashed box, label, recommended size and aspect ratio). To use a real image, set `src` and `alt` in `lib/images.ts`; `ImageSlot` switches to `next/image` automatically. App pages intentionally have no image placeholders.

## Accessibility notes

- Semantic landmarks, skip link to `#main-content`, labelled form fields with inline errors, and `aria-current` on navigation.
- Radio-card groups use real radio inputs with visible focus rings; progress bars and charts have text alternatives.
- `ConfirmDialog` is a focus-trapped modal with Escape and backdrop dismissal, and pending actions show a loading state.
- Status is never conveyed by colour alone (paid / pending / late use labels and icons).
- Motion is subtle (short fade/rise transitions) and content remains readable without animation.
