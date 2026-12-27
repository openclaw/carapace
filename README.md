# Carapace

Carapace is the design system for the OpenClaw Control UI. It includes WebUI
themes, typed Solid controls, and compositions for tasks such as choosing an
agent, reading a conversation, or editing a schedule. Try them with sample
data in the [Playground](#playground). The host application owns data,
navigation, permissions, and actions that change a real workspace.

## Install

This revision replaces the CSS-only package. The package root now exports
JavaScript. Import CSS explicitly. The old Tailwind adapter, candidate and
compatibility styles, charts helper, and design skills have been retired.
Projects using those entry points should keep their existing release pinned
until they migrate.

Use the built `.tgz` attached to a specific [GitHub release](https://github.com/openclaw/carapace/releases).
Choose a release that contains the Solid library. A checkout of a Git tag
does not contain the generated JavaScript and types. To try this revision
before a release, build a local archive in the repository root.

```sh
bun install --frozen-lockfile
bun run check
bun pm pack --destination dist
```

In a browser project configured for Solid 2 with `@solidjs/web` as its JSX
import source, install the archive and compatible peers. Replace the archive
path with the actual local file or its pinned GitHub release URL.

```sh
bun add ./openclaw-carapace-VERSION.tgz solid-js@2.0.5 @solidjs/web@2.0.5 @solidjs/signals@2.0.5
```

## Use a component

```tsx
import { render } from "@solidjs/web";
import { Button } from "@openclaw/carapace/button";
import { SettingsRow } from "@openclaw/carapace/settings-row";
import { applyTheme } from "@openclaw/carapace/themes";
import "@openclaw/carapace/styles.css";

applyTheme(document.documentElement, "claw", "light");

function Settings(props: { edit: () => void }) {
  return (
    <SettingsRow
      title="Display name"
      description="Shown to people in this workspace."
      control={<Button onClick={props.edit}>Edit</Button>}
    />
  );
}

export function mount(root: HTMLElement, edit: () => void) {
  return render(() => <Settings edit={edit} />, root);
}
```

Import the [full library](src/index.ts) or select a module from the
[package exports](package.json). The components use the browser DOM.
The full stylesheet sets document defaults. Load it once in a dedicated
surface. To adopt one part of an existing UI, start with a narrow import.

| Entry | Contents |
| --- | --- |
| `@openclaw/carapace` | Components, patterns and theme helpers |
| `@openclaw/carapace/styles.css` | Foundations and all shared WebUI styles |
| `@openclaw/carapace/foundations.css` | Base styles and theme variables |
| `@openclaw/carapace/tokens` | JSON catalog with selectors, values, conditions and source locations |
| `@openclaw/carapace/settings-row.css` | Settings controls and row layout |
| `@openclaw/carapace/settings-controls.css` | Settings controls for a host that already owns the layout |

Hosts provide their own fonts. The Playground loads the WebUI fonts separately.

## Playground

```sh
bun install --frozen-lockfile
bun run preview:dev
```

Open the local URL printed by Vite. **Playground** lets you change state,
width, palette, and color mode. **Telas** opens connected Sessions, Chat,
and Labs examples. **Cobertura** links each family to the inventory. The
catalog uses Portuguese labels and the controls use their WebUI sample text.
A scenario link encodes the view settings. Edits and drafts are local to
the example. Review notes stay in that browser.

The [source and inventory revisions](playground/baseline.json) are distinct.
The reference tab reports historical measurements. You can select local PNG
pairs from that run without uploading them. No production screenshots or
Gateway credentials are required.

The site build reads fonts, their licenses, icons and one synthetic attachment
from the pinned OpenClaw commit and checks [their digests](tools/preview-assets.json).
Set `OPENCLAW_SOURCE_DIR` to a matching local checkout to build the site offline
after installing dependencies. `bun run preview:build` writes `dist/preview`.
Open `index.html` directly or serve that directory over HTTP. The embedded
Workboard example uses a sandboxed frame when the static build is served over
HTTP. It renders the same component inline during development and when opened
from disk.

For browser verification, install the browsers once and run the suite.

```sh
bunx playwright install chromium webkit
bun run test:browser
```

The browser command builds a fresh site. `bun run check` runs the repository
checks, compiles the library, checks the examples against its declarations
and verifies the contents of the distribution.

## License

See [LICENSE](LICENSE), [source notices](licenses), the [brand kit](brand-kit)
and [Playground asset notes](playground/RIGHTS.md).
