# CLAUDE.md

Personal résumé (curriculum) as a single-page React app, bilingual in Brazilian
Portuguese (`pt`) and English (`en`), designed to be printed / saved as PDF from
the browser. A second page (`#/studies`) shows study notes read live from a
GitHub gist. It is also the home of small side projects, listed in a "Projects"
menu and served at `#/projects/<id>` (first one: a forex position size
calculator at `#/projects/forex`).

## Stack

- Vite 8 + React 19 + TypeScript 6
- MUI 9 (`@mui/material`) with Emotion; styling is done inline via `sx` props
- No router (hash routing in `src/routes.ts`), no state library
- `react-markdown` + `remark-gfm` render the study notes
- Vitest + Testing Library (jsdom) for tests

## Commands

```sh
npm run dev      # dev server on 0.0.0.0:5173 (host "workspace" is allowed)
npm run build    # tsc -b && vite build -> ../paulocesar.github.io/
npm run lint     # eslint .
npm test         # vitest run (npm run test:watch for watch mode)
npm run preview  # serve the production build
```

The production build goes to `../paulocesar.github.io`, a separate git repo
that is the GitHub Pages site (https://paulocesar.github.io). Each build empties
that folder (keeping its `.git`) and rewrites it, so building changes that repo's
working tree. Only the `/deploy` skill runs `npm run build` or touches that repo.

Before reporting a change as done, verify without touching the Pages repo:
`npm test && npx tsc -b && npx vite build --outDir dist && npm run lint`
(`dist/` is git-ignored).

A project hook (`.claude/settings.json` → `.claude/hooks/lint-edited-file.mjs`)
runs `eslint --fix` on every file Claude edits or writes and reports what it
cannot fix.

## Layout

- `src/resume.ts` — **all content**: types, `contact` (shared by both
  languages), `resume.pt` / `resume.en` (headline, summary, experience, skills,
  skill-level glossary, projects, education, languages, and `ui` strings), and
  `detectLang()` (localStorage `lang`, else browser language).
- `src/Root.tsx` — white page card; picks the page from the URL hash
  (`useHashRoute` in `src/routes.ts`). The studies page and the project pages
  are lazy-loaded so they stay out of the résumé bundle.
- `src/App.tsx` — résumé page, rendering only: header, sections, the
  "Projects" menu (`src/ProjectsMenu.tsx`: the studies page first, then the
  projects), language toggle and print button. Small local components
  `Section` and `Placeholder`; the shared `sideBar` style lives here.
- `src/Studies.tsx` — studies page: sticky side index (md+) or sticky
  subject/topic selects (small screens), sections rendered as markdown.
- `src/studies.ts` — studies logic without React: gist id, `loadStudies()`
  (fetches the gist API with `cache: 'no-store'` on every visit, keeps the last
  good copy in localStorage as a fallback), file ordering/labels
  (`001-System-Design.md` → "System Design", numbered files first by number,
  only `.md`/`.markdown`), and `parseSections()` (splits at top-level `#`
  headings, ignoring fenced code).
- `src/projects.ts` — the list of project ids. Adding a project: add its id
  there, its name to `ui.projectNames` in both languages, its page component and
  a `lazy()` entry in `projectPages` in `Root.tsx`.
- `src/forex.ts` / `src/Forex.tsx` — forex position size calculator (logic /
  page). Risk is a percentage of the account; 1 lot = 100,000 units, with the
  lot size adjustable in lots or units. Exchange rates are the ECB reference
  rates from Frankfurter (`/v2/rates?providers=ECB`, daily, not live), last good
  copy kept in localStorage.
  Templates (localStorage) hold every field but the stop loss, which is typed
  per trade and kept when a template is applied. The template shown is the
  one matching the fields (`matchTemplate()`), or none; it is remembered
  (`forex-selected-template`) and reloaded with the focus on the stop loss.
  The selected template can be deleted (`deleteTemplate()`, after a
  confirmation; the fields are kept and the selection is cleared).
  Choosing a template, saving or deleting one (once the dialog has closed;
  cancel gives the focus back to the button), or ↑ / ↓ in a number field (`stepTemplate()`,
  wrapping at the ends), also focuses the stop loss, so only the pips are left to type;
  fields with a list keep their own arrow keys. The fields are a `<form>`:
  Enter in a number field calculates.
  Each size in the result has a copy button that copies it with a decimal
  point and no thousands separator (`numberForCopy()`).
- `src/forexNews.ts` / `src/ForexNews.tsx` — economic calendar under the
  calculator (logic / section). The Forex Factory weekly feed has no CORS and
  is rate limited, so `.github/workflows/forex-calendar.yml` copies it every
  two hours (and when the workflow file is pushed to `main`, so it need not wait
  for the first scheduled run) to `forex-calendar.json` on the `data` branch
  (one commit, force-pushed when it changes) and the page reads it from
  raw.githubusercontent.com on every visit, last good copy in localStorage.
  A 404 with no saved copy (`NewsNotPublishedError`: not published yet) shows
  an info notice instead of the error and tries again every `NEWS_RETRY_MS`. In dev (`newsUrl()`), the page
  reads `/forex-calendar.json` from the Vite dev server instead: the plugin in
  `vite/forexCalendar.ts` fetches the feed server-side and keeps it for an
  hour in `node_modules/.vite/forex-calendar.json` (old copy served if the
  feed fails). Its tests run in the node environment. One day at a time (‹ › between
  the days of the week, today first), the next event marked, at the times of
  the `timeZone` it is given. `Forex.test.tsx` mocks the section.
- `src/timeZone.ts`, `src/useTimeZone.ts`, `src/TimeZonePicker.tsx`,
  `src/useNow.ts` — the time zone shared by whatever shows times: the
  browser's unless one is chosen (localStorage `time-zone`; choosing the
  browser's own zone forgets the choice), `cityName()` (`America/Sao_Paulo` →
  "São Paulo"), `formatTime()` / `dayKey()` in a zone, and the picker
  ("Fuso horário - São Paulo", full id and offset in the tooltip, a
  searchable list on click, which starts empty). The forex page owns it
  (`useTimeZone()`), shows the picker in its top bar, right after the page
  title, and passes the zone down.
- `src/marketClock.ts` / `src/MarketClock.tsx` — market clock under the
  calendar (logic / section). `MARKETS` ("JPX - Tokyo": `exchange - city`, by
  region, each from the outer ring inward as on the reference clock) holds each
  exchange's regular hours in
  its own local time (lunch breaks as two sessions; Riyadh trades Sunday to
  Thursday; B3 closes at 18:00 while New York is on standard time), turned
  into instants with `Intl` in its IANA zone, so daylight saving time needs no
  table; holidays are ignored. `groupMarkets()` splits them into opening
  within 20 min / open / closing within 20 min (one group each), shown above
  the clock; then the time (24h) and a 24-hour SVG dial in the page's time
  zone: `marketArc()` (the trading day in progress or next, as angles),
  `layoutRings()` (markets that do not overlap share a ring, each inside the
  one before it in its region), the names on
  each market's longest session (`label`, never on the lunch break; centered
  if it fits by `textFitsArc()`, else from the start of the bar and cut at its
  end), a line from each hour to the center, and hour, minute and second
  hands; the time above it shows the seconds. `useNow()` refreshes at the
  turn of each minute, `useNow('second')` (the clock) of each second; the
  clock's lists and rings are memoized per minute. `Forex.test.tsx` mocks the section.
- Forex page layout: h1 "Forex" (`PageTitle`, in the top bar), then one `PageSection` (`src/PageSection.tsx`:
  h2 + content, same spacing; `SectionNote` for sources and disclaimers) per
  topic, the calculator, the calendar and the market clock. Every field is `size="small"` with
  `fieldSx` (height `TOP_HEIGHT`, like the buttons); result and calendar share
  `frameSx`. The result is a compact grid (5 items in a row, 2 columns on
  phones).
- `src/clipboard.ts` / `src/CopyButton.tsx` — `copyText()` (Clipboard API, with
  a hidden-textarea + `execCommand` fallback for plain HTTP such as the dev
  server) and an icon button with "copied" feedback, reusable by any page.
- `src/useLang.ts`, `src/LangToggle.tsx` — language state and toggle shared
  by all pages.
- `src/theme.ts` — light/dark theme: `detectThemeMode()` (localStorage
  `theme`, else `prefers-color-scheme`, else light), the MUI theme and the
  per-theme colors, set as CSS variables on `:root`. `src/style.ts` exposes
  them to the pages (`ACCENT`, `LINE`, `CARD_BG`…): use those, never literal
  colors, so both themes work.
- `src/useThemeMode.ts`, `src/ThemeModeProvider.tsx`, `src/ThemeToggle.tsx` —
  theme state (saved only when the user chooses), provider (wraps `Root` in
  `main.tsx`) and the top bar toggle. Printing always uses the light theme
  (`beforeprint`/`afterprint`), without changing the saved choice.
- `index.html` has a small inline script that paints `<html>` in the saved
  theme before the app loads (no white flash); it repeats the rule and the
  page backgrounds of `theme.ts`, and `src/theme.test.ts` checks they match.
- `src/TopBar.tsx` — the top bar of every page, a `<header>`: controls on the
  right (`no-print`) and optional `start` content on the left, printed — the
  page title (`PageTitle` in `PageSection.tsx`) on Forex (with the time zone)
  and Studies; the résumé has none, so its bar stays as it was.
  Its controls share one height, `TOP_HEIGHT` in `style.ts` (set in `topLinkSx`
  and in `LangToggle`); a new page should use it rather than its own `Stack`.
- `src/main.tsx` — mounts `Root` inside `ThemeModeProvider`.
- `src/**/*.test.ts(x)` — tests next to the code; `src/test/setup.ts` adds
  jest-dom matchers and clears DOM, localStorage and the hash after each test.
- `src/print.css` — print rules; anything with class `no-print` is hidden when
  printing. Sections use `breakInside: 'avoid'`.

## Conventions

- **TDD.** Every change to behavior or logic starts with a test that fails
  (red), then the minimal code to pass it (green), then refactoring with the
  tests still green. Run the test first and see it fail for the expected
  reason before writing the implementation. Bug fixes start with a test that
  reproduces the bug. Pure styling or content-only changes in `resume.ts` need
  no new test, but the suite must still pass.
- Prefer putting logic in plain functions (like `src/studies.ts`) and testing
  them directly; component tests cover what the user sees and does. Mock
  `fetch` in tests; never hit the network.
- **Content changes go in `src/resume.ts`, never hard-coded in `App.tsx`.**
- **Keep `pt` and `en` in sync.** Any change to text or data in one language
  must be mirrored in the other in the same change, even if only one language
  was mentioned. New UI labels go in both `ui` blocks (and in the `Resume.ui`
  type). If a translation is ambiguous (job titles, proper nouns), pick the best
  option and tell the user.
- Entries with `placeholder: true` are still missing real details (to be taken
  from LinkedIn) and render with a dashed outline; remove the flag once filled.
- Keep the print layout in mind: check that new UI controls get `no-print` and
  that blocks don't split awkwardly across pages.
- Code, comments and commit messages are in English.

## Git

- Never `git commit` or `git push` unless the user explicitly asks. Leave
  changes in the working tree for review.
- Skills (user-invoked only): `/commit` commits and pushes this repo only;
  `/deploy` builds and commits + pushes `../paulocesar.github.io` straight to
  its default branch.
