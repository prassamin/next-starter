# Next Template

A lean, production-ready **Next.js 16** starter template built with TypeScript, Tailwind CSS v4, HeroUI v3, Framer Motion, and Bun.

## Stack

- **Framework:** Next.js 16 (App Router, Turbopack, React Compiler)
- **UI & Styling:** React 19, Tailwind CSS v4, HeroUI v3, Framer Motion, `@wrksz/themes`
- **Progress & Icons:** `@bprogress/next`, `react-icons`
- **Validation:** Zod
- **Tooling:** Bun, ESLint (`eslint-plugin-better-tailwindcss`, `eslint-plugin-unused-imports`), Prettier (`prettier-plugin-tailwindcss`), Husky, `lint-staged`, Commitlint (`@commitlint/config-conventional`)

## Getting Started

Create a new project from this template:

```bash
bun create next-app my-app -e https://github.com/prassamin/next-starter
cd my-app
cp .env.example .env
bun dev
```

Or if you cloned the repository directly:

```bash
bun install
cp .env.example .env
bun dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Scripts

| Script                 | Description                                     |
| ---------------------- | ----------------------------------------------- |
| `bun dev`              | Start development server                        |
| `bun run build`        | Build production bundle                         |
| `bun start`            | Start production server                         |
| `bun run typecheck`    | Run TypeScript typechecking (`tsc --noEmit`)    |
| `bun run lint`         | Run ESLint on `src/`                            |
| `bun run lint:fix`     | Auto-fix ESLint issues and format with Prettier |
| `bun run format`       | Format codebase with Prettier                   |
| `bun run format:check` | Check Prettier formatting                       |
| `bun run check`        | Run `typecheck`, `lint`, and `format:check`     |

## What's Included

### App Router (`src/app/`)

- `layout.tsx` — Root layout with Geist fonts, SEO metadata, viewport config, and `RootProvider`
- `page.tsx` — Signature halftone dot-matrix landing page
- `not-found.tsx` — Signature halftone `404` page
- `error.tsx` & `global-error.tsx` — Route and root error boundaries with `retry()` and theme support
- `robots.ts` & `sitemap.ts` — Dynamic `robots.txt` and `sitemap.xml` using `getOrigin()`
- `api/health/route.ts` — Healthcheck endpoint

### Providers (`src/providers/`)

- `RootProvider` — Wraps `ThemeProvider`, `ConfirmProvider`, `ProgressProvider`, and `Toast.Provider`
- `ConfirmProvider` (`useConfirm()`) — Imperative confirmation modal hook

### Components (`src/components/`)

- `Link` — Smart internal/external link (`_blank`, `noopener noreferrer`, `cursor-newtab`)
- `CopyButton` — Bouncy Framer Motion copy-to-clipboard button with click ripple and self-drawing checkmark
- `RippleButton` — HeroUI `Button` with Framer Motion press ripple
- `ThemeToggle` — Hydration-safe theme switcher with circular View Transitions API sweep
- `ConfirmModal` — Accessible confirmation dialog

### Hooks (`src/hooks/`)

- `useTheme` — Hydration-safe wrapper around `@wrksz/themes/client`
- `useRouter` — Progress-bar-aware router wrapper with `auth`, `next`, `blank`, and `external` options
- `useExecute` — Lifecycle execution hook (`isLoading`, `data`, `error`, `execute`, `executeAsync`, `reset`)
- `useDebounce` / `useDebouncedValue` — SSR-safe debounce with `leading`, `trailing`, `maxWait`, `cancel`, `flush`, `isPending`
- `useCopyToClipboard` — Clipboard API + fallback with auto-reset
- `useMediaQuery` / `useBreakpoint` — SSR-safe `matchMedia` hooks via `useSyncExternalStore`
- `useIsMobile` — Mobile viewport helper

### Utilities & Config (`src/lib/`, `src/config/`, `src/proxy.ts`)

- `api` / `request` / `ApiError` — Typed `fetch` wrapper with query params, timeout, JSON/FormData handling, and Next.js cache pass-through
- `execute` — Framework-agnostic sync/async runner with `onStart`, `onSuccess`, `onError`, `onFinally`
- `utils` — `cn`, `truncate`, `slugify`, `formatDate`, `formatRelativeTime`
- `metatag` & `url` — Per-page SEO metadata builder and `getOrigin()` / `getCurrentUrl()` helpers
- `route-matcher` & `proxy.ts` — Request header injection (`x-origin`, `x-current-url`) and route matching
- `config/index.ts` & `config/env.ts` — App constants and Zod-validated environment variables

## New Project Checklist

1. Update `APP_NAME`, `PUBLISHER`, `CREATOR`, `CREATOR_LINK`, `META_DESCRIPTION`, and `META_KEYWORDS` in `src/config/index.ts`.
2. Replace icons/manifest in `public/favicons/` and `public/assets/`.
3. Add project environment variables to `.env.example` and `src/config/env.ts`.
4. Replace `src/app/page.tsx` with your application home page.
5. Run `bun run check && bun run build` before deploying.
