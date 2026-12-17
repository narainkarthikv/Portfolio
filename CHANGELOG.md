# Changelog

All notable changes to this portfolio are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project follows [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.5.1] - 2026-12-17

### Fixed

- Stabilized the `tests/experience-cursor.spec.ts` Chromium E2E test by centering the expand toggle with instant scrolling and moving the mouse directly instead of triggering Playwright's `scrollIntoView` race against smooth scrolling.

## [1.5.0] - 2026-12-17

### Added

- Added `engines.node: "24.x"` and the `build:vercel` script (`astro check` and `astro build` with `astro.config.vercel.mjs`) in `package.json`.
- Added responsive `128w` and `256w` WebP variants for both default and Luffy profile images (`srcset` and `sizes`).
- Added a pulsing status indicator on the current experience role (with reduced-motion support).
- Added Chromium Playwright specs for the custom cursor (`tests/cursor.spec.ts`), experience toggle cursor alignment (`tests/experience-cursor.spec.ts`), and Skills layout/tooltip behavior (`tests/skills.spec.ts`); expanded `tests/theme.spec.ts` to assert computed light and dark theme colors and dark project card backs.

### Changed

- Standardized builds and CI on Node 24 and npm: updated `package-lock.json`, removed `pnpm-lock.yaml`, updated `vercel.json` to run `npm ci --include=dev` and `npm run build:vercel`, and aligned `netlify.toml` and `.github/workflows/ci.yml` to Node 24.
- Removed unused integrations and dependencies (`@astrojs/react`, `@astrojs/mdx`, `@astrojs/markdown-remark`, `@tailwindcss/typography`, `daisyui`, `framer-motion`, `tailwind-scrollbar`) from `package.json`, `astro.config.mjs`, and `tailwind.config.mjs`.
- Tightened Content Security Policy `frame-ancestors` from `'self'` to `'none'` in `vercel.json` and `netlify.toml`.
- Updated the Skills section on tablet and desktop to an overlapping 8-column grid that fills the container width edge-to-edge (~22.5–22.9% overlap) with proportional proficiency bars, while keeping mobile pills unchanged.
- Styled keyboard command palette items in `KeyboardManager.astro` to match the Certifications card hover/active effect (bordered rows, hue-tinted icon tiles, and sliding bottom accent bar) and removed overflowing `data-ccursor` outline targets from palette rows.
- Updated `Education.astro` card styling/hover, `Experience.astro` date formatting (2-digit years and `"Now"`), `Blog.astro` date contrast, `LuffyFAB.astro` animation playback gating outside the Luffy theme, `cv.json` project copy, and regenerated `public/narainkarthik-cv.pdf`.
- Lazy-loaded `contextCursor` on desktop fine-pointer devices, moved to delegated hover tracking with `ResizeObserver` alignment, initialized on `DOMContentLoaded`, and refreshed light/dark cursor styling.

### Fixed

- Flattened nested `[data-theme]` selectors in `src/globals.css` so light and dark theme variables (including dark Blue and light Green/Orange/Luffy palettes) are preserved in production builds.
- Fixed scoped `.dark .project-card-back` styling in `Projects.astro` using `:global(.dark)` and flattened the nested `@media (prefers-color-scheme: dark)` block in `KeyboardManager.astro`.
- Moved `html.custom-cursor-ready` cursor hiding into `<style is:global>` in `Layout.astro` so production builds hide the native cursor alongside `.c-cursor` instead of rendering both.
- Fixed Skills icon buttons stretching into ovals (`md:min-h-0`), tooltip width shrinking on repeat hover (`offsetWidth`/`offsetHeight`), scroll/resize drift, edge-clamped connector dot alignment, top-edge flip-below placement, and keyboard focus visibility; retained `cursor-default` for native arrow behavior.
- Fixed repeated project card flips by reusing the mounted case-study back face, delegated carousel prev/next click handling, and queued rapid theme-switch clicks so transitions resolve cleanly to the latest requested state.

## [1.4.0] - 2026-12-17

### Added

- Expanded the Chromium Playwright suite with portfolio content, SEO metadata, responsive behavior, project interactions, themes, navigation, and smoke coverage.
- Added `/llms.txt` with portfolio, experience, project, and social profile details, and linked it from the page metadata.
- Added baseline Content Security Policy and security headers for Netlify and Vercel deployments.
- Added responsive WebP variants of the Luffy profile image.

### Changed

- Refreshed the profile header, Skills, Projects, Certifications, Blog, and resume controls for clearer behavior across themes and screen sizes.
- Improved mobile project case-study navigation and skill presentation, and refined hover and focus feedback across content cards.
- Updated CV and portfolio experience, responsibilities, skill levels, project descriptions, and technology capitalization; regenerated the resume PDF.
- Self-hosted Sora fonts and configured Astro to inline stylesheets; separated project and Luffy interactions into dedicated scripts.
- Updated favicon and PWA assets, and aligned Astro build configuration with static output and deployment-specific settings.
- Restricted CI lint, build, and Chromium E2E jobs to pull requests from `develop` into `main`.

### Fixed

- Corrected responsive profile image sizing and Japanese name wrapping in the Luffy theme.
- Fixed mobile theme selector sizing, project navigation visibility, and Nmoji case-study tab controls.
- Refined Blog and certification hover states and prevented project-card hover effects from escaping their containers.

## [1.3.1] - 2026-12-08

### Changed

- Refined the blog page title metadata to use the portfolio identity consistently.
- Refreshed the generated CV PDF and updated its presentation to match the latest professional profile.

## [1.3.0] - 2026-11-10

### Added

- Added responsive project-card coverflow controls, swipe navigation, and expanded case-study tabs with structured project details.
- Added a compact portfolio return link beside the blog heading.

### Changed

- Refined project-card sizing and presentation for consistent content across case-study tabs and screen sizes.
- Updated portfolio identity, CV summaries, and project copy, including FitProgressr unlockable achievements.
- Improved SEO titles, descriptions, canonical metadata, Open Graph/Twitter previews, structured data, and sitemap behavior.

### Fixed

- Improved responsive project navigation and reduced-motion handling.

## [1.2.5] - 2026-10-29

### Changed

- Refreshed portfolio role branding and metadata, and replaced the social preview image with a PNG asset.

## [1.2.4] - 2026-09-19

### Changed

- Updated the portfolio experience timeline and CV data to reflect the latest role details and refreshed resume output.
- Adjusted the experience section duration rendering for more accurate worked-time labels.

### Fixed

- Stabilized the Playwright E2E setup by reducing default parallelism so the Astro dev server starts reliably during CI and local runs.
- Resolved flaky homepage/theme test timing issues caused by concurrent browser startup and server availability checks.

## [1.2.3] - 2026-09-01

### Changed

- Updated the cursor script in `Layout.astro` to use custom cursor in portfolio.
- Improved sitemap response caching and removed inaccurate request-time `lastmod` values.
- Improved JSON-LD profile linking by including valid public profile URLs.
- Configured CI Playwright runs to use five workers.

### Fixed

- Replaced deprecated `navigator.platform` usage in the keyboard manager.

---

## [1.2.2] - 2026-08-31

### Changed

- Updated CV experience and achievement details to document Claude-based MCP connector workflows across Jira, Figma, development, and GitHub Actions delivery.
- Refreshed the generated CV PDF to match the updated profile data.

## [1.2.1] - 2026-08-29

### Changed

- Updated SEO metadata to use Associate Software Developer while preserving the software developer and full-stack hero animation.

## [1.2.0] - 2026-08-27

### Added

- Added previous and next arrow controls for project case-study tabs, with keyboard-accessible tab navigation.
- Added contextual cursor interactions across links, cards, education, languages, certifications, project controls, and social links.
- Added interactive Luffy FAB pointer movement, rubber-like stretching, jelly-style hover bouncing, click feedback, and launch effects.

### Changed

- Restored the custom animated cursor for desktop fine-pointer devices while preserving native cursors on touch and smaller-screen devices.
- Updated social icons to use their individual brand colors from the profile data.
- Updated the About summary with clearer portfolio and SEO-oriented wording.
- Updated the scrollbar to follow the selected theme and use the theme accent color on hover.
- Restored the compact display name in the hero while retaining `fullName` for SEO metadata.
- Removed NodeJS from the main Skills section and kept HTML5, CSS3, JavaScript, and MongoDB out of Experience skills.

### Fixed

- Prevented the profile image from shrinking when the hero name wraps.
- Removed cursor effects from dense Skills and project technology-chip areas where they reduced clarity.
- Added cursor feedback to certification entries without verification links, including JLPT N5.

## [1.1.0] - 2026-08-22

### Added

- Added shared page metadata for descriptive titles, canonical URLs, Open Graph previews, Twitter Cards, and JSON-LD Person/WebSite structured data.
- Added a branded 1200×630 social preview image for link sharing.
- Added Vercel-compatible `/robots.txt` and `/sitemap.xml` routes, including the portfolio, blog, and CV.
- Added a custom noindex `/404` page with links back to the portfolio and blog.

### Changed

- Updated the homepage identity and SEO copy to use “Full Stack Developer | Cloud & DevOps Enthusiast”.
- Updated the homepage E2E smoke test to match the intentional full-name heading and SEO title.

### Fixed

- Removed project-specific fallback description wording so shared metadata stays relevant to the portfolio as projects change.

## [1.0.5] - 2026-08-11

### Fixed

- TypeScript: resolved implicit any and indexing errors in src/components/sections/Skills.astro by adding a Skill type, typing grouped collections and map callbacks, and guarding optional keywords. Validated with `npx astro check`.

---

## [1.0.4] - 2026-08-11

### Added

- Comprehensive favicons (SVG, PNG, ICO), mask-icon and Apple touch icon for improved browser/device support.
- Updated site.webmanifest with 192x192 and 512x512 app icons for PWA compatibility.
- Added msapplication tile metadata for Windows tiles.
- Certificate: "Building with the Claude API" (Anthropic) added to CV data with verification link.
- Certificate links: added Azure AZ-900 verification URL and Skilljar verification URL; JLPT N5 set to null (no link).
- Certifications component updated to make entries clickable when a URL is provided.

### Changed

- Layout and legacy index updated to reference new favicon assets and PWA metadata.
- Minor SEO/metadata improvements related to favicons and manifest integration.

---

## [1.0.2] - 2026-06-22

### Added

- Added a Chromium Playwright suite covering homepage smoke, theme switching, links, projects, and responsive layout.

### Fixed

- Fixed the homepage theme initializer so the active theme is applied safely at runtime.

### Changed

- Added `lint`, `test:e2e`, and `test:e2e:ui` package scripts for local validation.

## [1.0.1] - 2026-06-04

### Fixed

- Prevent horizontal overflow for the Projects card back header on small screens by allowing the case study title to wrap. This fixes an issue where long titles (e.g. "Contribution Cards Case Study") caused the card to exceed the viewport width on mobile devices. ([src/components/sections/Projects.astro](src/components/sections/Projects.astro#L1))

## [1.0.0] - 2026-03-05

Initial stable release of the personal portfolio, covering the evolution from the first commit to a production-ready Astro experience.

### Added

- Migrated from a static HTML/JS portfolio to an Astro-based architecture.
- Added Medium blog integration and a dedicated `/blog` page.
- Added Spotify integration and expanded profile content with certifications.
- Added Docker support for consistent local setup.
- Added domain/CNAME support and improved deployment readiness.
- Added stronger OSS/project documentation (contributing guides, templates, and repository governance docs).

### Changed

- Refined project cards, spacing, case-study tabs, and keyboard-based navigation.
- Improved typography and visual design language across the portfolio.
- Enhanced SEO practices, meta tags, and discoverability setup.
- Modernized legacy code paths and directory organization.
- Reworked CV/resume presentation and profile sections over multiple updates.

### Fixed

- Multiple UI/UX regressions across desktop/mobile layouts and section-level rendering.
- Build/package issues (`pnpm` and Astro-related config adjustments).
- RSS/JSON and content update issues.
- Theme and animation fixes, including dark mode and custom visual effects.
- Broken links and assorted content consistency fixes.

### Notes

- This release also restores a dedicated changelog after prior removal and aligns release history with current repository state.

[1.0.0]: https://github.com/narainkarthikv/Portfolio/releases/tag/v1.0.0
