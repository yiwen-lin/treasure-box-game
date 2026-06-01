# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm install      # install dependencies
npm run dev      # start Vite dev server on http://localhost:3000 (auto-opens browser)
npm run build    # production build to ./build (target: esnext)
```

There is no test runner, linter, or formatter configured. There is no `tsc` typecheck script — Vite/SWC transpiles without type-checking, so type errors will not fail the build.

## Architecture

A single-screen React + TypeScript game built with Vite (`@vitejs/plugin-react-swc`) and Tailwind CSS v4. No router and no backend — everything renders from `App.tsx` and persists to `localStorage`.

- **Entry flow:** `index.html` → `src/main.tsx` (mounts `<App />` into `#root`) → `src/App.tsx`.
- **`src/App.tsx` is the whole screen.** It gates on auth: when no user is logged in it renders `<AuthForm>`; once logged in it renders the game plus `<ScoreBoard>` (top-left) and a logout button (top-right). The game itself is 3 chests, one randomly holds treasure (`initializeGame`); clicking an unopened box scores +100 (treasure) or −50 (skeleton) and ends the game when treasure is found or all boxes are opened. State lives in `useState` hooks (`boxes`, `score`, `gameEnded`, `currentUser`, `scoreVersion`) — no global store.
- **Score persistence is event-driven, not prop-drilled.** When `gameEnded` flips true, a `useEffect` calls `saveScore` (only if logged in) and bumps `scoreVersion`. `scoreVersion` is passed to `<ScoreBoard refreshKey={...}>` purely as a cache-buster — `ScoreBoard` re-reads `localStorage` inside a `useMemo` keyed on `refreshKey`. If you add new ways to change stored scores, bump `scoreVersion` or the board will show stale data.
- **Assets** are imported as ES modules and resolved by Vite: images from `src/assets/*.png`, sounds from `src/audios/*.mp3`. Add new media there and `import` it rather than referencing public paths.
- **Animations** use `motion` (the `motion/react` package, formerly Framer Motion) for the chest flip/hover/tap transitions.

## Auth & scores persistence (`src/lib/`)

The sign-up / sign-in flow and score history are **plain `localStorage`**, despite the README's planning notes mentioning SQLite — there is no SQLite, no DB, and no server. All state is per-browser.

- **`src/lib/auth.ts`** — register / login / logout / `getCurrentUser`, backed by two keys: `treasure_users` (the user list) and `treasure_session` (the logged-in username). Passwords are salted and SHA-256 hashed via the Web Crypto API (`crypto.subtle`); the salt+hash are stored in `localStorage`. This is **学习用途 only — not real security** (anyone can read/edit it via DevTools), as the file header warns.
- **`src/lib/scores.ts`** — `saveScore` / `getUserScores` / `getUserBest` / `getLeaderboard`, all under the `treasure_scores` key. A `GameResult` is `'win' | 'tie' | 'loss'`, derived in `App.tsx`'s `getResult()` from the final score sign.
- Both modules read defensively (`try/catch` → empty array) so corrupt/missing JSON never throws.

## UI components & styling

- `src/components/ui/` is a full **shadcn/ui** component library (Radix primitives + `class-variance-authority`). These are vendored building blocks — most are unused by the game; the app currently pulls in `Button` (`App.tsx`, `AuthForm`) and `Card` + `Table` (`ScoreBoard`). Reuse these instead of hand-rolling new primitives.
- App-specific (non-vendored) components live directly in `src/components/`: `AuthForm.tsx` (login/register screen, calls `onAuth` with the username on success) and `ScoreBoard.tsx`.
- Combine class names with the `cn()` helper from `src/components/ui/utils.ts` (`clsx` + `tailwind-merge`).
- **CSS is split:** `src/index.css` (imported by `main.tsx`) is the **pre-compiled Tailwind v4 output** — do not hand-edit it. `src/styles/globals.css` holds the design-token CSS variables (`--primary`, `--background`, etc.) and `@theme` config; edit tokens there.

## Import aliases (vite.config.ts)

- `@/` → `src/` (e.g. `@/components/ui/button`).
- Versioned package specifiers like `lucide-react@0.487.0` or `@radix-ui/react-dialog@1.1.6` are aliased to their plain package names. The vendored shadcn files import using these pinned specifiers; keep that style consistent when editing them.

## Conventions

Per the project README workflow: **add a one-line comment on top of every new function** summarizing its usage, and document its input and output parameters. The existing `src/lib/` and component code writes these comments in **Traditional Chinese (台灣用語)** with `input:`/`output:` annotations — match that style for consistency.
