# AquaFlow IBMS

A water company integrated business management system — a unified frontend for inventory, production, compliance, workforce, sales, finance, and more.

## Run & Operate

- `pnpm --filter @workspace/aquaflow run dev` — run the Vite dev server (port 22465, preview path `/`)
- `pnpm --filter @workspace/aquaflow run typecheck` — typecheck the frontend
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React 19, React Router v7, Vite 7, Tailwind CSS v4 (no config file)
- Animations: Framer Motion
- Icons: Lucide React
- API: calls external backend via `VITE_API_URL` env var (no local backend)

## Where things live

- `artifacts/aquaflow/` — the entire frontend artifact
- `artifacts/aquaflow/src/app/router.tsx` — route tree (createBrowserRouter)
- `artifacts/aquaflow/src/styles/index.css` — global CSS (Tailwind v4, Manrope font, CSS custom properties, component utilities)
- `artifacts/aquaflow/src/components/layout/AppShell.tsx` — main sidebar + header layout
- `artifacts/aquaflow/src/features/auth/AuthProvider.tsx` — auth context
- `artifacts/aquaflow/src/features/notifications/NotificationsProvider.tsx` — notifications context
- `artifacts/aquaflow/src/lib/api/` — all API call functions
- `artifacts/aquaflow/src/types/` — shared TypeScript types

## Architecture decisions

- Tailwind v4 with no config file — all customization via `@layer` and `@theme` in `styles/index.css`
- Route-based code splitting via React Router v7's `createBrowserRouter`
- External API only — frontend calls `VITE_API_URL` backend; no local server needed for dev
- All scaffold UI components (Radix UI, shadcn, etc.) were removed; custom Tailwind components used throughout

## Product

- **Login** — split-screen design with dark brand panel + clean form
- **Dashboard** — module tile grid, sales overview, task board, invoice panel, revenue trend chart
- **AppShell** — sidebar with grouped navigation (Overview / Operations / Commerce / Admin), header with search, messages, notifications, profile dropdowns
- **11 module pages**: Business, Inventory, Production, Workforce, Compliance, CRM, Orders, Sales, Sales Log, POS, Finance
- **Profile Settings** — photo upload, details form, password change with tabs
- **Notifications** — full inbox with filter, select, bulk delete, mark read

## User preferences

- Clean, modern design with rounded corners, soft shadows, and a blue/teal water brand palette
- Manrope font throughout
- No square/sharp corners — use rounded-xl / rounded-2xl as default

## Gotchas

- Tailwind v4 does not support `@apply` with custom class names defined in the same file — define component layers without circular references
- The old scaffold `src/index.css` (had tw-animate-css, @plugin typography, red placeholders) was deleted — only `src/styles/index.css` is used
- The old `src/App.tsx` scaffold (used wouter + tanstack-query) was deleted — entry point uses `RouterProvider` directly
- All `src/components/ui/` scaffold files were deleted — they had broken radix-ui/shadcn imports

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
