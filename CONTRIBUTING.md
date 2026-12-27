# Contributing to Carapace

Thanks for helping improve the OpenClaw Control UI design system.

By participating, you agree to follow the
[Code of Conduct](CODE_OF_CONDUCT.md). Report security issues privately as
described in [SECURITY.md](SECURITY.md).

## Before You Start

- Bugs and small contract fixes can go directly to a focused pull request.
- Discuss new components, breaking token changes, or large architecture changes
  in an issue first.
- Search existing issues and pull requests before opening a duplicate.
- Keep live product operations in the host. Use local sample data to exercise
  the same controls in the Playground.

## Development Setup

Use the exact Bun version declared by the repository. Bun `1.4.4` is the
supported minimum and is checked separately in CI.

```bash
bun install --frozen-lockfile
bun run check
```

See [the Playground instructions](README.md#playground) for browser setup and the pinned WebUI assets.

Use the smallest relevant command while iterating:

```bash
bun run test
bun run skills:check
bun run build:library && bun run pack:check
bun run test:browser
```

Do not replace Bun, regenerate `bun.lock` with another package manager, or edit
release archives by hand.

After refreshing dependencies, preserve the Linux `libc` selectors in `bun.lock`
for GNU and musl Rolldown bindings. Bun may omit them when regenerating entries;
the dependency-lock test prevents installing incompatible variants together.

## Pull Requests

- Keep one logical change per pull request.
- **MUST:** Keep **Allow edits from maintainers** enabled for this PR so maintainers
  can help update the branch when needed.
- Use a conventional title such as `fix(tokens): preserve muted text contrast`.
- Explain the problem, the chosen solution, and affected consumers.
- Add or update tests for token, stylesheet, package, or skill contract changes.
- Update the affected Playground examples and package guidance for changes to public behavior.
- Do not add fonts, logos, screenshots, or other restricted binary assets.
- Run `bun run check` and report the exact validation performed.
- Resolve addressed review conversations before requesting another review.

Tokens, themes, package exports, stylesheet ordering, skill names, and release
tags are public compatibility surfaces. Prefer additive changes and call out
deliberate breaks explicitly.

Follow [the shared skill setup](.agents/skills/autoreview/SKILL.md) once.
For non-trivial changes, run the shared autoreview helper before handoff:

```bash
python3 "$HOME/.agents/skills/autoreview/scripts/autoreview" --max-priority P3
```

## Reporting Bugs

Use the bug report template and include:

- the exact release or commit
- the affected consumer and runtime
- a minimal reproduction
- expected and actual behavior
- relevant redacted CSS, screenshots, or audit output

Never include credentials, private hostnames, personal paths, or licensed
assets that cannot be redistributed.

## Release Process

Maintainers release from a stable `vX.Y.Z` tag. The tag must match
`package.json`, and the GitHub Actions release workflow publishes the package
archive. The package is distributed from GitHub and is not published to npm.

After dependency or build-tooling updates, validate the release pipeline from
`main` with the Release workflow's manual dispatch: set `dry_run` to `true` and
`version` to the current `package.json` version (without `v`). This runs the
checks and packs the archive without creating a tag or publishing a release.
Publication remains restricted to tag-push events.
