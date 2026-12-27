# Repository Guidelines

## Scope

Carapace contains the OpenClaw Control UI design system. The library in
`src/` owns the reusable visual behavior, Solid controls, themes and styles.
The Playground in `playground/` supplies examples and synthetic data. Keep
routing, Gateway access, authorization, storage and application mutations
in the product. Keep examples, inventory records and screenshots out of the
component package.

For OpenClaw and OpenClaw Foundation logos, see the
[brand kit README](https://github.com/openclaw/carapace/tree/main/brand-kit).

## Commands

- Bun `1.4.4` is the supported minimum; use the exact `packageManager` pin for
  normal development and release work.
- `bun install --frozen-lockfile` - install the committed dependency graph.
- `bun run test` - check theme definitions, the inventory and repository contracts.
- `bun run skills:check` - validate the retained brand skill.
- `bun run pack:check` - verify exports and packed contents after the library build.
- `bun run check` - run CI checks and build the library.
- `bun run test:browser` - rebuild the Playground and test Chromium and WebKit.
- Keep the 48-hour dependency maturity window in `bunfig.toml`; add exclusions
  only for a named, reviewed dependency.
- Use mutable `bun install` only for deliberate dependency changes, and review
  `bun.lock` as a security-sensitive generated artifact.

## Code

- Keep JS/TS/JSX source files under about 1,000 lines; split before a file
  crosses 2,000. Split along ownership seams (markup vs. behavior vs. config),
  not arbitrary line counts. Generated files and test fixtures are exempt;
  large test files should still split by surface when practical.
- Add public component entries to `src/index.ts` and the package exports.
  Check the real consumer import and the affected Playground example.
  Keep global styles in `src/styles.css` and shadow styles with their owners.

## Release

- Use Conventional Commits.
- Release tags are stable semantic versions: `vX.Y.Z`.
- The tag must match `package.json`.
- Use the release archive built from the tagged commit for runtime assets.
- The private package ships through GitHub Releases. See the README for local builds.

## Autoreview priority

Use `--max-priority P3` with the shared autoreview helper to preserve this
repository's existing P0–P3 review gate. Follow the
[shared skill setup](.agents/skills/autoreview/SKILL.md) before running it.
