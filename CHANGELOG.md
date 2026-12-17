# Changelog

All notable changes to this project are documented here. The public, localized release notes are available at `changelog.html` and `en/changelog.html`.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and version numbers follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

> Historical note: versions 0.1.0–0.8.0 were reconstructed retrospectively from the available project history. Their exact publication dates were not retained, so no dates are assigned here.

## [Unreleased]

### Added

- _Nothing recorded yet._

## [1.0.0] - 2026-12-17

This is the first formally tracked baseline. Earlier development is grouped into this initial recorded release rather than represented as dated releases retroactively.

### Added

- Dutch and English CV pages with a downloadable CV PDF.
- Project demos and showcases for the LEGO maze robot, quiz app, Collectors app, Party Planner, Camera Tracker, Python calculator and Hangman.
- A presentation-trainer product showcase that documents the original app without simulating live camera or microphone detection.
- Theme switching, a keyboard-driven command palette and responsive page layouts.
- A public changelog and a documented release process.

### Improved

- Accessibility, keyboard operation and reduced-motion support.
- Automated quality checks for pages, demos, links and PDF output.
- Project presentation and explanatory context for original work versus browser adaptations.

## [0.8.0]

### Added

- Maze demo with two algorithms: a wall follower (right-hand rule, as used by the LEGO robot) and breadth-first search (shortest path).
- Speed control, statistics (steps, unique cells and explored cells), and visible exploration while searching.
- Playable variant with WASD and arrow keys; the player and robot follow the route together.
- Explanatory section describing both algorithms and how they differ.

### Improved

- Clearer visual distinction between the robot marker, route and goal.
- Route animation at a readable pace, with the full route drawn before the robot moves.

## [0.7.0]

### Added

- Page-load choreography for the sidebar and content sections.
- Availability indicator with a pulsing dot.
- Drop cap on the first word of the introduction.
- Hover feedback on section numbers.

### Improved

- Added list semantics to markerless lists for Safari accessibility.
- Added an accessible label to the command-palette input.
- Made the main landmark programmatically focusable so the skip link moves focus as intended.
- Added Open Graph image alternative text to all pages.

## [0.6.0]

### Added

- GitHub Actions quality workflow for HTML, CSS and JavaScript validation, Lighthouse budgets, link checking and PDF page checks.
- Playwright browser tests for Chromium, Firefox, WebKit and mobile viewports.
- axe-core accessibility tests, visual regression tests and Dutch/English structure-parity tests.
- Dependabot configuration for npm and GitHub Actions.

### Improved

- Migrated ESLint to flat config.
- Added PDF text checks to CI to prevent the PDF from silently becoming outdated.
- Pinned the test environment to Node 26 LTS through `.nvmrc`.

## [0.5.0]

### Added

- 404 page using absolute paths under `/cv-site/`.
- `robots.txt` and `sitemap.xml` covering all language versions.
- Open Graph image and Apple touch icon in the site's visual style.
- Deployment-check workflow to verify live URLs after publishing.

## [0.4.0]

### Added

- English versions of the CV and colophon under `/en/`.
- Language switch in the sidebar and page header, with `aria-current="page"`.
- `hreflang` alternates and `x-default` on all pages.
- Language-aware labels in the command palette.

## [0.3.0]

### Added

- Colophon page documenting design and engineering decisions by component.
- Architecture diagram showing the path from source to publication.
- A "Deliberately omitted" section explaining what was left out and why.

## [0.2.0]

### Added

- Editorial layout with a sticky sidebar beside the main content column.
- Self-hosted variable Fraunces and Inter fonts.
- Warm `oklch()` palette with `light-dark()` and custom design tokens.
- Command palette (Ctrl+K) built on a native `<dialog>`.
- Theme switching with View Transitions.
- Toast notification for copying the email address.
- Print stylesheet isolated in its own cascade layer.

## [0.1.0]

### Added

- First Dutch CV page with a dark theme.
- Print stylesheet and downloadable PDF.
- Initial theme switcher using `localStorage`.
