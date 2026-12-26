# Changelog

Releases are Git tags (`vX.Y.Z`) matching `package.json`; each tag also gets
auto-generated notes on its GitHub release. This file summarizes the
user-facing arc per release.

## Unreleased

- Clear the terminal preview when switching captures so text from the previous screen does not appear behind the new prompt.

- Restore terminal preview capture with OpenClaw’s current TUI fixture and setup confirmation. A failed capture or fixture teardown keeps the previous preview files.

- Update the terminal preview to libterminal 0.5.1 for early rejection of blank input and refresh Lucide while preserving the correct Linux Rolldown bindings.

- Bound terminal preview capture time and wait for PTY cleanup when a fixture never reaches its expected marker.

## 0.7.1 — 2026-12-22

**Highlights:** Chart readouts now distinguish missing measurements from real zeros, and preview navigation stays within reach on small screens.

- Keep chart hover readouts unbound for missing or invalid measurements instead of displaying zero or NaN.
- Keep workbench navigation reachable and chart pages within narrow screens. Fix the introduction’s Consumer adapters link.

## 0.7.0 — 2026-12-21

**Highlights:** The product theme now follows the host’s resolved light mode, the preview works when storage is blocked, and Carapace tooling requires Bun 1.4.4 or later for TLS security fixes.

- Support root-level resolved light mode in the opt-in product adapter and document host-owned palette boundaries while preserving legacy selectors. Thanks @TheAngryPit (#134).
- Keep the preview and theme switcher working when the browser blocks local storage or runs out of space.
- Require Bun 1.4.4 or later for the TLS certificate revocation fix in development and CI. Thanks @joshavant (#109).
- Update the preview to Lucide 1.94.0 and pin Bun 1.5.0 for development and release builds. The minimum remains Bun 1.4.4.
- Update terminal previews to libterminal 0.3.11 for startup cancellation and streaming performance fixes.
- Add a reference kit for OpenClaw and OpenClaw Foundation logos with SVG and PNG downloads. Thanks @vyctorbrzezowski and @hannesrudolph (#110, #111).
- Correct agent guidance for semantic radii, host-owned themes and typography, vendored source audits, and embedded display modes; identify terminal captures as historical. Thanks @TheAngryPit.
- Document consumer ownership of overlapping component families and guard distributed CSS against accidental Lab promotion. Thanks @TheAngryPit (#135).
- Clarify host ownership of geometry, selection, and motion adaptations while preserving shared defaults and requiring evidence for new roles. Thanks @TheAngryPit (#136).

### Earlier tooling updates in this release cycle

- Refresh Lucide to 1.91.0 while preserving the Linux Rolldown libc selectors. Thanks @dependabot (#148).
- Update Lucide to 1.89.0 and Vite to 8.4.2, preserving Linux libc filters and adding a regression check for future lockfile refreshes. Thanks @dependabot (#147).
- Refresh Lucide, Vite, and CodeQL while retaining Linux libc filters and the 48-hour dependency maturity policy. Thanks @dependabot (#140, #141).
- Refresh Lucide, Vite, and CodeQL within the 48-hour dependency maturity window. Thanks @dependabot.
- Refresh Lucide to 1.73.0 and eligible preview build dependencies while preserving the 48-hour dependency maturity policy. Thanks @dependabot! #125
- Refresh libterminal to 0.4.0, Lucide to 1.72.0, Tailwind to 4.3.5, Vite to 8.3.8, and CodeQL to 4.39.3; preserve alert icons across module renames and declare the Ghostty browser peer while retaining the 48-hour dependency policy. Thanks @dependabot! #121 #123
- Refresh Lucide to 1.67.0, Tailwind to 4.3.4, and CodeQL to 4.39.2 within the dependency maturity policy. Thanks @dependabot! #118 #119
- Update Lucide preview icons to 1.66.0, preserve the Bold icon through its renamed module, and remove the expired libterminal maturity exception while retaining the 48-hour dependency policy. Thanks @dependabot! #115
- Keep full weekly CodeQL analysis without duplicate main-push scans, isolate scheduled and manual runs, and analyze PRs when marked ready for review.
- Update preview icons to Lucide 1.61.0, Vite to 8.3.5, and paired CodeQL actions to 4.39.1 while preserving Bun 1.3.0 compatibility and the 48-hour dependency maturity window. Thanks @dependabot[bot].

## 0.6.3 — 2026-10-20

**Highlights:** Recover safely from malformed chart hover data, with refreshed preview dependencies and Bun 1.4.3 validation.

- Prevent malformed chart hover data from throwing during pointer movement, and allow initialization after empty or invalid data is corrected.
- Route official OpenClaw support to the support forum.
- Update the pinned Bun toolchain to 1.4.3 while retaining Bun 1.3.0 compatibility.
- Update the terminal preview library to 0.3.10, Lucide to 1.59.0, React to 19.3.1, and CodeQL to 4.39.0; add a manual release validation that packs without publishing. Thanks @dependabot[bot].
- Update Lucide to 1.57.0 for the preview icon library. Thanks @dependabot[bot].
- Update Vite to 8.3.3 for HTML and development-server fixes, and Lucide to 1.53.0. Thanks @dependabot[bot].
- Update the terminal preview library to 0.3.9, Lucide to 1.52.0, and Vite to 8.3.2. Thanks @dependabot[bot].
- Refresh the terminal preview, icons, Vite, and CodeQL dependencies. Thanks @dependabot[bot].
- Refresh preview dependencies and the Bun toolchain, update CodeQL, and correct the Pages artifact action version labels.

## 0.6.2 — 2026-08-09

**Highlight:** a broad component-quality pass from @vyctorbrzezowski — light-theme
contrast now meets AA, every preview image has documented rights, and the
overlay primitives (Toast, Tooltip, Dropdown, Menu Bar, Banner) behave correctly
under focus, hover competition and constrained viewports.

### Accessibility and rights

- Restored AA contrast for light-theme primary actions while keeping modal backdrops visually isolating. Thanks @vyctorbrzezowski.
- Replaced preview portraits without redistribution records with deterministic generated identities, and documented the rights for every remaining preview image. Thanks @vyctorbrzezowski.
- Made Banner dismissal return focus safely while preserving generic narrow-screen action layout. Thanks @vyctorbrzezowski.

### Overlay and notification behavior

- Completed semantic Toast variants with canonical Error persistence, interaction-paused timers, race-safe dismissal, and notification-layer stacking. Thanks @vyctorbrzezowski.
- Coordinated one active Tooltip per view, and restored a still-focused tooltip after a temporary hover competitor closes. Thanks @vyctorbrzezowski.
- Kept Dropdown and Menu Bar actions inside constrained viewports, and introduced shared popover/notification layer roles. Thanks @vyctorbrzezowski.

### Component states

- Completed rendered invalid, active, and disabled form-control states while removing speculative state selectors and binders. Thanks @vyctorbrzezowski.
- Kept native Date Picker values legible on light preview canvases without losing accent-colored focus feedback. Thanks @vyctorbrzezowski.
- Added hover feedback for available panel tabs on hover-capable pointers while preserving selected and disabled states. Thanks @vyctorbrzezowski.
- Aligned the Button Lab with Action states and kept its accessible icon-only specimen compact. Thanks @vyctorbrzezowski.

### Preview studies and documentation

- Added bounded Table and disabled/loading Search studies, including a busy state on the updating table region. Thanks @vyctorbrzezowski.
- Added an opt-in full-height Dialog layout study for the simulated narrow viewport without changing the shared modal runtime. Thanks @vyctorbrzezowski.
- Clarified semantic, product, and component stylesheet ownership, and moved preview status labels onto the canonical Badge primitive. Thanks @vyctorbrzezowski.

### Maintenance

- Update the preview dependency toolchain (lucide, Vite).

## 0.6.0 — 2026-07-29

Shared utility primitives and canonical application themes.

### Changes

- Added the plain badge and theme-toggle primitives for consumer identity and appearance controls.
- Promoted the preview site's neutral OKLCH light and dark roles into `themes.css`, including input roles, so consumers no longer need to copy a local palette overlay.

### Fixes

- Removed the preview-only semantic theme overrides so the reference site now proves the same exported contract consumers receive.

## 0.2.0 — 2026-07-24

Application-surface parity ([#30](https://github.com/openclaw/carapace/pull/30)).

### Changes

- Agent chat matures: basic, multi-user (real photo avatars trailing right-aligned bubbles), multi-agent, media, empty, suggestions, and attachments examples, with live submit, suggestion, and attachment demos.
- Model picker reworked: compact fixed-width trigger and menu, flush search, reasoning slider with clickable tick labels, response-speed toggle, and in-place updates with no re-render flash; context-size metadata removed.
- Composer: send anchored far right with the mic to its left, drafts grow to a cap then scroll, and a working-context row (project, machine, branch chips) mirrors the openclaw link/pull flow.
- Agent depth: approval card and queue, tool key-values, JSON collapse, work grouping, turn recap, compaction, activity indicator, plan/question variants, subagent tool with animated running avatar, and collaboration transcript with live timer.
- Identity avatars: deterministic generated art per seed with mosaic/quad/rings styles, presence dots, speaking ring, and a boiling thinking state used across facepiles and the homepage.
- Application chrome: summary strip, session indicators, split pane, log stream, menu panel, option cards, command palette, hovercards, lightbox, table shell redesign, and reworked application screens.
- Brand Banner primitive: reusable artwork band with anchor, effect (fade, wash, grid), variant (classic, close-up, mirrored, emerge), tone palettes, and a dither/pixelate/duotone shader; crustacean artwork family (crab, lobster, shrimp, hermit crab) generated in one pipeline plus the OpenClaw mark.
- Composition pages folded into Blocks; the compositions overview route is removed.

### Fixes

- Preview runtime cleanup: registered missing icons, wired dead controls, split oversized modules and tests, exact-class CSS contracts per candidate entry, full-width component pages, and Firefox rendering fixes (SVG intrinsic sizes, AVIF encoding, clip-path avatars).

## 0.1.0 — 2026-07-08

Initial preview site, stable `styles/components.css` contract, candidate
entries, tokens, and the component workbench.
