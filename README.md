# cv-site

[![check](https://github.com/MZdev93/cv-site/actions/workflows/check.yml/badge.svg)](https://github.com/MZdev93/cv-site/actions/workflows/check.yml)

Persoonlijke CV-site en portfolio. Statische HTML, CSS en een klein
progressief-verbeterend script. Geen framework, geen build-stap, geen
third-party requests.

**Live:** https://mzdev93.github.io/cv-site/

## Structuur

### Pagina's

- `index.html` — de CV (Nederlands)
- `en/index.html` — de CV (Engels)
- `colofon.html` — ontwerp- en engineeringkeuzes (Nederlands)
- `en/colofon.html` — ontwerp- en engineeringkeuzes (Engels)
- `404.html` — fallback voor GitHub Pages
- `demo.html` en `en/demo.html` — interactieve doolhofrobotdemo
- `quiz.html` en `en/quiz.html` — interactieve quizdemo
- `collectors.html` en `en/collectors.html` — collectiebeheer-demo
- `party.html` en `en/party.html` — evenementen- en gastenbeheer-demo
- `presentation.html` en `en/presentation.html` — projectshowcase met een schematische uitleg van de presentatietrainer

### Assets

- `styles.css` — designsysteem, layers, print-stylesheet
- `main.js` — themawissel en command palette (beide optioneel)
- `demo.js` — doolhofgeneratie, BFS, muurvolger en SVG-animatie
- `quiz.js` — quizlogica, antwoordcontrole, feedback en scoreoverzicht
- `collectors.js` — collectiebeheer, CRUD, filters en lokale opslag
- `party.js` — evenementen, gasten, RSVP-statussen en lokale opslag
- `presentation.js` — bewust leeg; de presentatietrainerpagina is een statische showcase
- `fonts/` — Fraunces en Inter (variabele WOFF2, lokaal gehost)
- `cv.pdf` en `cv-en.pdf` — gegenereerd uit `index.html` en `en/index.html` met `npm run pdf`; commit beide bestanden zodat GitHub Pages de downloads kan aanbieden
- `og.png` — Open Graph-afbeelding, gegenereerd met `npm run og`
- `apple-touch-icon.png` — iOS homescreen-icoon, gegenereerd met `npm run icon`

### Build en test

- `scripts/pdf.js`, `scripts/og.js`, `scripts/apple-touch-icon.js` — Node-scripts voor assets
- `tests/` — Playwright-tests (CV, maze-, quiz-, collectors-, partyplanner- en presentatietrainerdemo, accessibility, visual, print en reduced motion)
- `playwright.config.js` — vier projecten: chromium, firefox, webkit, mobile
- `eslint.config.mjs`, `.stylelintrc.json`, `.htmlvalidate.json` — linting

### CI

- `.github/workflows/check.yml` — validatie, lint, tests, PDF, Lighthouse, links
- `.github/workflows/deploy-check.yml` — controleert na deploy dat alle URLs 200 geven
- `.github/dependabot.yml` — wekelijkse updates voor npm en GitHub Actions

## Vereisten

- Node.js 26 (zie `.nvmrc`)
- npm

## Lokaal

`npm test` genereert eerst beide taalversies (`cv.pdf` en `cv-en.pdf`) en voert daarna de volledige Playwright-suite uit.
Gebruik `npm run test:demo` om alleen de maze-demo-tests uit te voeren.

```bash
npm ci
npx playwright install chromium firefox webkit
npm test
npm run serve
```


## Interactive quiz demo

The bilingual quiz demo is available at `quiz.html` and `en/quiz.html`. It uses
vanilla JavaScript, a small built-in question set, shuffled questions and
answers, immediate explanations, accessible progress feedback and a final
score. It is a standalone browser demonstration; it does not connect to the
original C# / SQL application or send scores to a server.

Run the focused checks with:

```powershell
npm run test:quiz
```


The bilingual Collectors app demo is available at `collectors.html` and `en/collectors.html`. Run `npm run test:collectors` for its focused browser tests.


## Party planner demo

The bilingual Party planner demo is available at `party.html` and `en/party.html`. It demonstrates event and guest CRUD, separate guest lists per event, RSVP tracking, search, filters and local browser storage. It is a standalone browser adaptation and does not connect to the original C# / SQL application or send invitations. Run `npm run test:party` for its focused Playwright tests.


## Presentation trainer project showcase

The bilingual pages `presentation.html` and `en/presentation.html` explain the
original C# and XML presentation trainer. They include a schematic product view
and an overview of its voice/pronunciation, face, eye and posture analysis. The
interface and sample feedback are illustrative, not original screenshots or
recorded session results. This is a static portfolio showcase: it does not ask
for camera or microphone access and loads no detection models. Run
`npm run test:presentation` for its content, localisation and responsive checks.

## Versioning and release notes

The current website version is stored in `VERSION`. The developer-facing source of truth for release notes is `CHANGELOG.md`; the public notes are published in Dutch at `changelog.html` and in English at `en/changelog.html`.

The site uses Semantic Versioning (`MAJOR.MINOR.PATCH`):

- **MAJOR** for breaking changes to the site structure, URLs or behaviour.
- **MINOR** for backwards-compatible features, pages and project demos.
- **PATCH** for fixes, accessibility refinements and maintenance.

For each release, move the completed notes from `[Unreleased]` in `CHANGELOG.md` into a dated version section, update `VERSION`, and keep the version/date and summary in both public changelog pages in sync. Commit the release and create a matching Git tag, for example `git tag -a v1.1.0 -m "Release v1.1.0"`.
