# Package reference

Carapace is a Git-only Bun package. Stable runtime assets ship under semantic Git tags and GitHub Releases; each tag must match the version in `package.json`. The `private` manifest field prevents publication to npm. Consumers should pin an immutable tag.

## Stable entry points

| Entry point | Contents |
| --- | --- |
| `@openclaw/carapace` | Complete stable CSS contract |
| `@openclaw/carapace/styles.css` | Alias for the complete stable CSS contract |
| `@openclaw/carapace/tokens.css` | Canonical palette, spacing, type, radius, shadow, and motion tokens |
| `@openclaw/carapace/themes.css` | Semantic light and dark theme roles |
| `@openclaw/carapace/themes/product.css` | Opt-in transitional product-theme adapter |
| `@openclaw/carapace/typography.css` | Shared type rules |
| `@openclaw/carapace/base.css` | Shared document foundations |
| `@openclaw/carapace/components.css` | Framework-neutral sections, headings, cards, actions, pills, and segmented controls |
| `@openclaw/carapace/tailwind.css` | Tailwind 4 mapping for canonical custom properties |
| `@openclaw/carapace/compat/clawhub.css` | Opt-in transitional ClawHub compatibility adapter |
| `@openclaw/carapace/charts.js` | Optional chart hover readouts |

The Tailwind entry point maps tokens only. Components and product-specific layout remain in the consumer.

### Chart hover readouts

Import `initChartHover` from `@openclaw/carapace/charts.js` and call it on the document or a container after rendering `.oc-chart-hover[data-oc-hover]` wrappers. Set `data-oc-hover` to a JSON array of `[label, value]` pairs in the chart's period order; `data-oc-hover-unit` adds an optional unit after each formatted number. Hover styling is included in `candidate/data.css`.

Values must be finite numbers or nonblank numeric strings. If a period has a missing or invalid value, the chart stays unbound so that a gap never appears as a zero. After correcting or populating the attribute, call `initChartHover` again. Successfully initialized wrappers are bound once and retain their initial data.

## Candidate entry points

Candidate entry points are additive and opt-in. They are excluded from `components.css` and the complete default import until their interface and behavior have been validated in multiple consumers.

| Entry point | Surface |
| --- | --- |
| `@openclaw/carapace/candidate/controls.css` | Shared form and control anatomy |
| `@openclaw/carapace/candidate/feedback.css` | Feedback and status patterns |
| `@openclaw/carapace/candidate/data.css` | Data presentation patterns |
| `@openclaw/carapace/candidate/application.css` | Navigation, panes, settings, chat, model controls, session tables, Quick Chat, status anatomy, split panes, logs, menus, option cards, command palettes, and collection indicators |
| `@openclaw/carapace/candidate/agent.css` | Approval prompts, tool parameters, payload disclosures, work groups, compaction markers, and transcript anatomy |
| `@openclaw/carapace/candidate/embed.css` | Host-resolved tokens and system font stacks for embedded surfaces such as MCP apps |

Application and agent styles compose the shared Carapace controls but do not own routes, data, persistence, native window behavior, or framework state. The embed entry point maps the MCP Apps style vocabulary into semantic tokens under `.oc-embed-tokens`; embedded surfaces inherit host surfaces, text, borders, and geometry while retaining their own content and identity.

Preview-only Lab work is not exported or included in packed releases.

## Consumer-owned component names

The following interfaces remain consumer-owned until at least two shipping
consumers agree on their anatomy and behavior. Their presence in the Lab is
experimental, not a promise to export that interface.

| Family | Ownership decision |
| --- | --- |
| `.oc-overlay`, `.oc-menu`, `.oc-menu-item`, `.oc-menu-heading`, `.oc-menu-trigger`, `.oc-popover` | Host overlay/menu behavior and anatomy; do not promote the Lab equivalent under these names. |
| `.oc-dialog`, `.oc-modal-dialog`, `.oc-sheet`, `.oc-mobile-panel` | Host dialog, sheet, and mobile navigation behavior and anatomy. |
| `.oc-icon-button`, `.oc-radio-field`, `.oc-tabs`, `.oc-tab` | Host controls and navigation; no shared anatomy is selected. |
| `.oc-sensitive-input` | Host-owned. Neither the Lab's `.oc-input` composition nor Control UI's bare `> input` with `--field-*` tokens is canonical. |
| `oc-overlay-enter`, `oc-overlay-exit`, `oc-sheet-in` keyframes | Host-owned animation names. |
| `--oc-{terminal,browser,link-reader,assistant,desktop}-reserve-{right,bottom}` | Host-owned layout reservations. |

`contracts/consumer-owned.json` records this boundary; `bun run check` rejects
these names and family descendants in distributed CSS, including candidate
entry points. `.oc-menu-panel` is an existing, distinct application component,
not the reserved `.oc-menu` interface. Preview-only Lab specimens remain local.
A future promotion must establish two shipping consumers, agree on an interface,
and deliberately update this ownership registry and documentation together.

## Host-owned theme attributes

New integrations should expose the resolved mode on the document root as
`html[data-theme-resolved="light"|"dark"]`. Existing `html[data-theme="light"|"dark"]`
consumers remain supported; the new attribute is additive, not a migration requirement.
`data-theme` may name a host palette (for example `tide-light`), while
`data-theme-mode` may represent either a user preference or a resolved mode.
Do not infer one from the other.

Shared mode-dependent component rules and the opt-in `themes/product.css`
adapter recognize root-level resolved mode. This does not select a Carapace
palette: `themes.css` retains its existing selectors, and hosts with their own
palettes keep their semantic token bridge and omit `themes/product.css`.
The existing ClawHub family and system-preference selectors remain supported.
A nested `data-theme-resolved` attribute on its own does not select this new
root-only path. The legacy ClawHub family-scoped selector remains supported,
including its existing nested scope.

## Semantic radii

OpenClaw surfaces and controls use the Kumo-aligned semantic roles:

| Role | Default |
| --- | --- |
| `--oc-radius-surface` | `--oc-radius-md` / 8px |
| `--oc-radius-control` | `--oc-radius-md` / 8px |
| `--oc-radius-inset` | `--oc-radius-sm` / 4px |

Use these semantic roles instead of choosing from the raw radius scale. Reserve `--oc-radius-round` for circular avatars, status dots, and similar indicators.

## Host geometry, selection, and motion

Carapace's semantic defaults remain the shared starting point. A host may map
those roles onto its own design system; a different value in a vendored bridge
is not by itself a shared-contract defect.

| Concern | Shared contract and host boundary |
| --- | --- |
| Radius and corner geometry | Keep surface/control/inset defaults at 8/8/4px. Control UI's 6/10/14/20px tiers, menu/tooltip radii, `corner-shape`, and opt-in scale are host-owned. No shared corner-shape role is introduced. |
| Selected surfaces | Keep existing interactive and hover roles and component behavior. A persistent selected surface is semantically distinct from hover, but the proposed `--oc-surface-selected` and `--oc-surface-selected-hover` roles are not shared contract yet. Hosts may define and use their own selected-state tokens; neither the current hover fallback nor one host's values establish universal selection semantics. |
| Motion | Keep `--oc-duration-fast: 160ms`, `--oc-duration-ui: 200ms`, and `--oc-ease-out: cubic-bezier(0.23, 1, 0.32, 1)`. Control UI's 100/180/300ms timings and easing belong to its host bridge, subject to its reduced-motion behavior. |

An additive role needs an independently demonstrated shared purpose, defined
states, and theme coverage before promotion. Gather evidence from at least two
shipping consumers instead of copying one consumer's current values. Keep
per-file provenance and adaptations when refreshing vendored CSS.

The theme-attribute decision is recorded [above](#host-owned-theme-attributes);
component-name and Sensitive Input ownership is recorded in the
[ownership table](#consumer-owned-component-names). These decisions cover each
item in the Control UI drift tracker without making that host the default
palette, component anatomy, geometry, or motion system for other consumers.

## Asset policy

Font binaries, logos, mascot artwork, and site-specific media are not part of the package. Consumers load licensed assets locally.

## Preview

The Pages workflow publishes the reference surface at `https://carapace.design/`. Its Applications area includes interactive settings, operations, workspace, Sessions, and Quick Chat screens with model, state, theme, and viewport controls.

The preview remembers the theme and expanded sidebar sections in local storage. If storage is blocked or full, these controls still work for the current page.

Run the preview locally or build its static output:

```bash
bun run preview:dev
bun run preview:build
```

## Provenance

The initial contract was extracted from `openclaw/openclaw.ai` at commit `b94b43b24f728c902ebb4c09ca3f89aa21e4f1d5` and checked against `openclaw/clawhub` at `0e898b1dfd309728a031416cd57fa1262af0d064` and `openclaw/docs` at `2a10e88b244232f9a91d7c9a97f2816297eb2eb4`. This repository became the canonical source with release `v0.0.1`; the Carapace name and package began with `v0.1.0`.
