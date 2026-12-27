# Curriculum

My résumé as a single-page web app, in Brazilian Portuguese and English, laid
out to be printed or saved as PDF straight from the browser.

Live at **https://paulocesar.github.io**.

## Features

- **Bilingual** — Portuguese (`pt`) and English (`en`). The language comes from
  the last choice saved in the browser, or from the browser's language, and can
  be switched with the toggle at the top of the page.
- **Print-ready** — a print button and print rules that hide the on-screen
  controls and keep sections from splitting across pages.
- **Study notes** — a second page (`#/studies`) shows my study notes, written as
  markdown files in a public
  [GitHub gist](https://gist.github.com/paulocesar/7e03542cbe0d3d1a7c7ce8b187f8e41c).
  They are fetched on every visit, so editing the gist updates the page without
  a rebuild; the last copy loaded is kept as a fallback for when the fetch
  fails.
- **Projects** — small side projects, listed in the "Projects" menu at the top
  of the résumé:
  - **Forex position size calculator** (`#/projects/forex`) — how many units
    and lots to trade so that hitting the stop loss loses a chosen percentage
    of the account. Exchange rates are the European Central Bank reference
    rates, fetched from [Frankfurter](https://frankfurter.dev) (updated once
    per business day). Templates are saved in the browser.

## Tech stack

- [Vite](https://vite.dev), [React](https://react.dev) and TypeScript
- [MUI](https://mui.com) with Emotion for the UI
- [react-markdown](https://github.com/remarkjs/react-markdown) with
  `remark-gfm` for the study notes
- [Vitest](https://vitest.dev) and Testing Library for tests

## Getting started

Requires Node.js and npm.

```sh
npm install
npm run dev
```

The dev server runs on port 5173.

| Command              | What it does                                  |
| -------------------- | --------------------------------------------- |
| `npm run dev`        | Start the dev server                          |
| `npm test`           | Run the tests once                            |
| `npm run test:watch` | Run the tests in watch mode                   |
| `npm run lint`       | Lint the code with ESLint                     |
| `npm run build`      | Type-check and build the production site      |
| `npm run preview`    | Serve the production build locally            |

## Project structure

```
src/
  resume.ts      all résumé content, in both languages
  App.tsx        résumé page
  Studies.tsx    study notes page
  studies.ts     gist loading and markdown parsing for the study notes
  projects.ts    list of side projects
  ProjectsMenu.tsx  "Projects" menu
  Forex.tsx      forex position size calculator page
  forex.ts       position size math, exchange rates and templates
  Root.tsx       page card and hash routing between the pages
  routes.ts      hash routing
  useLang.ts     language state
  LangToggle.tsx language toggle
  print.css      print rules
```

To change the résumé's content, edit `src/resume.ts` and keep the Portuguese
and English versions in sync.

## Deployment

`npm run build` writes the site to `../paulocesar.github.io`, a separate
repository published with GitHub Pages. The build empties that folder (keeping
its `.git`) before writing to it. To check a build without touching it, run
`npx vite build --outDir dist`.

## License

The code is released under the [MIT License](LICENSE).

The résumé content — the personal details, work history and other text in
`src/resume.ts` — and the study notes in the gist are not covered by that
license. They are mine; please do not republish them as your own.
