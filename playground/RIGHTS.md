# Playground asset rights

The component archive excludes Playground fixtures and site artwork.
The original [OpenClaw notice](../licenses/OpenClaw.txt) and
[Lucide notice](../licenses/Lucide.txt) accompany the library.

| Asset | Source and use |
| --- | --- |
| `playground/public/carapace-og.png` | Existing Carapace social preview contributed by Vyctor Brzezowski in [PR #25](https://github.com/openclaw/carapace/pull/25) under the repository license. |
| `playground/assets/coral.svg` | Synthetic avatar from the [Control UI mock](https://github.com/openclaw/openclaw/blob/2002b2b5a61be256a1ba1554c20f6c7a73b423d0/scripts/control-ui-mock-dev.ts), used in sample conversations. |
| `playground/assets/memory-reading.svg` | Illustration of the reading lobster from the [OpenClaw UI artwork](https://github.com/openclaw/openclaw/tree/2002b2b5a61be256a1ba1554c20f6c7a73b423d0/ui/src/components), used for the Memory example. |
| `playground/roster.ts` | Synthetic avatar illustrations for fictional sample users, under the repository license. |

The [build manifest](../tools/preview-assets.json) lists the OpenClaw source
paths and hashes for the other preview assets. The build copies the font
license files with the corresponding [WebUI fonts](https://github.com/openclaw/openclaw/tree/2002b2b5a61be256a1ba1554c20f6c7a73b423d0/ui/public/fonts).
The OpenClaw favicon identifies this project. Service and provider icons
identify the integrations in the examples. Their respective owners retain
their trademarks. The sample attachment comes from the Control UI mock
fixtures. None of these build inputs are included in the runtime archive.

The removed personal portraits have no redistribution record and must not be
restored. See the [brand kit](../brand-kit/README.md) for OpenClaw brand assets.
