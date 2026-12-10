# IDE-UXR-06 · Native project tools

The branch starts from `c0aa28d561d118da9c8149a75e337acd30a13bf5`, the owner
merge of PR #52. Implementation commit `a5316cc02cb67f11670cab93b3bee70ea5ab605b`.
The reference commit is
`4000ba3ae031a56ae4f8d24bacd2542fc8d5047c`. The three views are native workbench
routes. A Back action restores the existing editor and its document state.
[Issue #36](https://github.com/papercraftgames/estragon-ide/issues/36) ·
[ADR 0025](../../DECISIONS.md#adr-0025--native-project-tools)

## Native comparison

Compare at the same horizontal scale. The 1440×900 native captures exclude
OS chrome. The approved images include a 49 px browser review bar. Compare
the app area below that bar. The compact pass uses 1024×768 at 125% zoom.
Project names, paths, file previews and export state come from the
disposable managed Counter.
[Side-by-side comparison](comparison.jpg)

| View | Approved | Native view | Differences for review |
| --- | --- | --- | --- |
| Assets | [Assets](../../design/approved-ux/previews/assets.png) | [Light](assets-light.png) · [Dark](assets-dark.png) · [Compact](assets-compact.png) | Native grid and list controls share the same inventory and Details. Thumbnails show real project images. The footer includes the explicit native resource import command. |
| Project Settings | [Project](../../design/approved-ux/previews/project.png) | [Light](project-light.png) · [Dark](project-dark.png) · [Compact](project-compact.png) · [Toolchain](project-toolchain-dark.png) · [Input](project-input-dark.png) | The rail keeps the approved sections. The controls show actual authored entries, pin identities and the supported key mapping. Apply atomically writes the managed settings. The next trusted operation generates native project settings. |
| Export | [Export](../../design/approved-ux/previews/export.png) | [Light](export-light.png) · [Dark](export-dark.png) · [Compact and complete](export-compact.png) · [Compact keyboard focus](export-compact-actions.png) | Preflight reflects source, reviewed engine and the correct template for the build profile. The expected executable and PCK names are the names the managed export produces. Verification is required for every export. |

The first screenshot pass exposed an unanchored inner root. The next
pass verified the rendered pages and identified the oversized Assets
header action and faint read-only project path. The final layout uses
a compact action and a readable path label. Neutral asset glyphs sit
at their intended size inside the grid rather than filling the preview.

## Native replay

Debian 12 x86-64 in Docker with Node 24.22.2, Xvfb, Openbox and Mesa
llvmpipe. The file-dialog proof uses the GTK desktop portal and the
system file-manager action goes through Thunar. The replay uses new
disposable project, profile and cache directories and verifies inputs
before use.

| Input | SHA-256 |
| --- | --- |
| Godot `4.7.stable.official.5b4e0cb0f` | `f85bbc6b15e22416c7d797cd60b63286dd67b9cb13498847056c18520ae55a75` |
| IDE Estragon `v0.1.0-beta.61` ZIP | `5faea000da4c10a7f1fbdb35758ec4a2beacc92dde1a9a6652669a6f47bd3fb3` |
| Project Estragon `v0.1.0-beta.62` ZIP | `af3b7ea9b2cf4311833a18bb29125212a0e02d8af7beff9f1d8599b5cc995353` |
| Exact Godot 4.7-stable TPZ | `9714459dc071907c0f3d5f17d608faf69e7cda21331fc5d39c4503ffa4e99eec` |

```bash
engine=/pins/native/Godot_v4.7-stable_linux.x86_64
sdk61=/pins/native/estragon-0.1.0-beta.61.zip
sdk62="$HOME/ff04-proof-f/cache/estragon-ide/af3b7ea9b2cf4311833a18bb29125212a0e02d8af7beff9f1d8599b5cc995353.zip"
tpz=/pins/templates/Godot_v4.7-stable_export_templates.tpz
stage=/tmp/uxr06-g
node --experimental-strip-types tools/bootstrap.ts "$engine" "$sdk61" "$sdk61.sha256" "$stage" --build-only
xvfb-run -a -n 119 -s '-screen 0 1600x1024x24' dbus-run-session -- bash docs/evidence/ide-uxr-06/replay.sh.txt \
  "$HOME/uxr06-reviewed-g" "$stage" "$engine" "$sdk61" "$sdk62" "$tpz"
```

The final compact keyboard check also reopened the same disposable
profile with `UXR06_COMPACT_ONLY=1` and Tab traversed from Destination
to the export action. Godot scrolled the focused action into view.

| Check | Result |
| --- | --- |
| Pinned native bootstrap | PASS · 38 validated |
| Authored grid/list/filter, image previews, resource path, system reveal and Gogo editor navigation | PASS |
| GTK multi-file import, new folder, cancellation, collision safety and native resource import | PASS |
| Settings apply/reopen, cancellation, invalid viewport, generated configuration and renderer isolation | PASS |
| Confirmed toolchain switch failure with original pin retained | PASS |
| Offline miss, on-demand transfer cancellation, exact local TPZ and verified cache reuse | PASS |
| Dirty/invalid source, destination collision, running export cancellation and stage rollback | PASS |
| Linux Debug and Release outputs, executable identity, Increment and Reset | PASS |
| macOS and Windows runtime, dialogs and native chrome | UNTESTED |

[Native transcript](native.log) · [Replay](replay.sh.txt) · [Native probe](project-tools.gd.txt)

[GTK multi-file picker](picker-media.png) · [Template picker](picker-template-directory.png) ·
[Destination picker](picker-export.png) · [Debug Counter](Debug-count.png) · [Release Counter](Release-count.png)

## Platform limits

Managed project export is supported on Linux x86-64. macOS file copies
still use the Finder workflow. The current macOS publication path rechecks
the target name under the IDE's lock before a native rename. The copy
action stays disabled pending owner validation of a no-overwrite path.
macOS and Windows runtime, native chrome and native dialog behavior
remain untested in this phase. Owner review covers the remaining visual
differences. Whole-product and distribution acceptance belongs to #37.
