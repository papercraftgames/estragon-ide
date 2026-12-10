# IDE-UXR-07 · Whole-product acceptance

The reviewed baseline is `174c582ce4bf762d693dfa5de1d0e03847a4028f`, the
owner merge of PR #53. The [approved native UX reference](../../design/approved-ux/README.md)
remains at `4000ba3ae031a56ae4f8d24bacd2542fc8d5047c`.
[Issue #37](https://github.com/papercraftgames/estragon-ide/issues/37) ·
[ADR 0026](../../DECISIONS.md#adr-0026--embedded-preview-demand-and-compact-layout)

## Visual and interaction ledger

Native light and dark captures use a 1440×900 root viewport. The approved
captures have a 49 px browser review bar. The comparison excludes that bar
and uses the same horizontal scale without stretching. The compact capture
uses a 1024×768 X11 window at 200% interface scale, with a 512×384 logical
viewport and code size 18. Linux display scaling does not certify physical
Retina. The 2D and 3D content consists of the actual authored fixtures.

| Reference | Native review | Recorded differences | Linux check |
| --- | --- | --- | --- |
| [Startup](../../design/approved-ux/previews/startup.png) | [Light](startup-light.png) · [Dark](startup-dark.png) | Startup labels and progress come from verified discovery. | PASS |
| [Welcome](../../design/approved-ux/previews/welcome.png) | [Light](welcome-light.png) · [Dark](welcome-dark.png) | Recent entries and shortcuts come from the actual project and platform. | PASS |
| [New Project](../../design/approved-ux/previews/new.png) | [Light](new-light.png) · [Dark](new-dark.png) | The proposed destination and recommended pair use the local project flow. | PASS |
| [Setup](../../design/approved-ux/previews/setup.png) | [Transfer](setup-transfer.png) · [Offline failure](setup-offline-dark.png) | The real reviewed editor download, missing editor error and cancellation supply the displayed states. | PASS |
| [Toolchains](../../design/approved-ux/previews/toolchains.png) | [Light](toolchains-light.png) · [Dark](toolchains-dark.png) | Reviewed inventory and catalog state reflect the current profile. | PASS |
| [Code](../../design/approved-ux/previews/editor.png) | [Light](editor-light.png) · [Dark](editor-dark.png) · [200%](code-200.png) | Native controls show actual code, symbols and recovery state. | PASS |
| [Designer 2D](../../design/approved-ux/previews/designer.png) | [Light](designer-light.png) · [Dark](designer-dark.png) · [200%](2d-200.png) | The live project keeps its own palette and the compact viewport fits an intact frame. | PASS |
| [Designer 3D](../../design/approved-ux/previews/scene.png) | [Light](scene-light.png) · [Dark](scene-dark.png) · [200%](3d-200.png) | The frame shows actual Godot geometry, camera and selected authored nodes. | PASS |
| [Run](../../design/approved-ux/previews/run.png) | [Light](run-light.png) · [Dark](run-dark.png) · [Game](run-game.png) | The IDE owns and reports the native game process. The game window accepts normal native input. | PASS |
| [Assets](../../design/approved-ux/previews/assets.png) | [Light](assets-light.png) · [Dark](assets-dark.png) · [200%](assets-200.png) | The native grid and detail pane show authored files and actual raster data. | PASS |
| [Project Settings](../../design/approved-ux/previews/project.png) | [Light](project-light.png) · [Dark](project-dark.png) · [200%](settings-200.png) | Display, viewport, renderer, pin and key values belong to the selected project. | PASS |
| [Export](../../design/approved-ux/previews/export.png) | [Light](export-light.png) · [Dark](export-dark.png) · [200%](export-200.png) | The form shows the real target, reviewed template availability and expected output. | PASS |
| [Preferences](../../design/approved-ux/previews/preferences.png) | [Light](preferences-light.png) · [Dark](preferences-dark.png) | Native controls show actual preferences and update capability. | PASS |

The 200% baseline automatically opened the Inspector and rendered the 2D
fixture in a 331×70 logical target. The candidate reserves the central area
by default at narrow widths and scales complete native frames and pointer
coordinates together. Explorer and Outline can still be opened from the
workbench controls. The renderer retains a verified bounded loopback
session and backs off while another IDE view covers the canvas.

[Side-by-side comparison](comparison.jpg) · [200% baseline 2D](2d-200-baseline.png) ·
[200% Explorer](explorer-200.png) · [200% Outline](outline-200.png) ·
[200% 2D trust dialog](trust-2d-200.png) · [200% 3D trust dialog](trust-3d-200.png)

| Preferences subsection | Light | Dark |
| --- | --- | --- |
| General | [Light](preferences-general-light.png) | [Dark](preferences-general-dark.png) |
| Appearance | [Light](preferences-appearance-light.png) | [Dark](preferences-appearance-dark.png) |
| Toolchains | [Light](preferences-toolchains-light.png) | [Dark](preferences-toolchains-dark.png) |
| Paths | [Light](preferences-paths-light.png) | [Dark](preferences-paths-dark.png) |
| Keyboard | [Light](preferences-keyboard-light.png) | [Dark](preferences-keyboard-dark.png) |
| Updates | [Light](preferences-updates-light.png) | [Dark](preferences-updates-dark.png) |

[Empty Welcome](welcome-empty.png) · [Offline setup](setup-offline.png) ·
[Mode hover](editor-hover-dark.png) · [Dirty source](editor-dirty.png) ·
[External conflict](editor-recovery.png) · [Cached offline reopen](restored-offline.png) ·
[Recovered draft](restored-draft.png) · [Missing recent project](welcome-missing.png) ·
[Native asset chooser](picker-assets-200.png) · [Native asset selection](picker-media-200.png) ·
[Native project chooser](picker-project-200.png)

## Native environment

Debian 12 x86-64, Node 24.22.2, Xvfb, Openbox and Mesa llvmpipe. The project
comes from the bundled Counter and uses the shipped Designer fixtures.
The probes reuse the earlier native harnesses and disposable profiles.
No platform runner jobs or engine, SDK, renderer or packaging pins changed.

| Dependency | SHA-256 |
| --- | --- |
| Godot `4.7.stable.official.5b4e0cb0f` | `f85bbc6b15e22416c7d797cd60b63286dd67b9cb13498847056c18520ae55a75` |
| Host Estragon `v0.1.0-beta.61` ZIP | `5faea000da4c10a7f1fbdb35758ec4a2beacc92dde1a9a6652669a6f47bd3fb3` |
| Project Estragon `v0.1.0-beta.62` ZIP | `af3b7ea9b2cf4311833a18bb29125212a0e02d8af7beff9f1d8599b5cc995353` |
| Official 4.7-stable TPZ | `9714459dc071907c0f3d5f17d608faf69e7cda21331fc5d39c4503ffa4e99eec` |

[Integrated replay](replay.sh.txt) · [Native probe](acceptance.gd.txt) ·
[Responsiveness probe](responsiveness.gd.txt)

```bash
engine=/pins/native/Godot_v4.7-stable_linux.x86_64
sdk=/pins/native/estragon-0.1.0-beta.61.zip
tpz=/pins/templates/Godot_v4.7-stable_export_templates.tpz
cache="$HOME/ff04-proof-f/cache/estragon-ide"
stage=/tmp/uxr07-c
replay=docs/evidence/ide-uxr-07/replay.sh.txt
node --experimental-strip-types tools/bootstrap.ts "$engine" "$sdk" "$sdk.sha256" "$stage" --build-only
bash "$replay" "$HOME/uxr07-final-perf" "$stage" "$engine" "$cache" performance
bash "$replay" "$HOME/uxr07-final-live" "$stage" "$engine" "$cache" live
bash "$replay" "$HOME/uxr07-review-dark" "$stage" "$engine" "$cache" dark-startup
UXR07_TEMPLATE_CACHE="$HOME/uxr06-reviewed-g/cache/estragon-ide/export-templates" \
  bash "$replay" "$HOME/uxr07-review-gallery" "$stage" "$engine" "$cache"
for mode in restore dialogs compact crash recovered missing; do
  bash "$replay" "$HOME/uxr07-review-gallery" "$stage" "$engine" "$cache" "$mode"
done
```

The template restore uses the two files already verified by the prior
project export acceptance. The current export service reverified them
against the exact engine and profiles before using them.

## Responsiveness

The same Counter project and shipped 2D and 3D fixtures were measured
before and after on X11 with llvmpipe. Preview measurements used native
frame IDs over three seconds with the canvas stationary, moving and
covered by Preferences. Host and child CPU use process ticks, at 100
ticks per second per logical core. The figures are short samples under
local VM workload. They do not establish hardware or GPU performance.

| Measurement | Merged baseline | Candidate |
| --- | ---: | ---: |
| 2D delivered FPS, stationary / moving / covered | 13.32 / 9.63 / 14.00 | 13.62 / 12.18 / 1.99 |
| 3D delivered FPS, stationary / moving / covered | 10.62 / 10.64 / 11.92 | 11.94 / 11.32 / 1.99 |
| Covered 2D host / child CPU ticks per second | 94.00 / 32.67 | 20.27 / 10.97 |
| Covered 3D host / child CPU ticks per second | 77.46 / 77.13 | 18.94 / 17.28 |
| 3D input to returned camera state | 153 ms | 136 ms |
| 2D input to handler log observed by IDE | 1,795 ms | 1,263 ms |
| Typing update on host | 2.91 ms | 2.85 ms |
| Tab switch on host | 14.11 ms | 7.46 ms |
| Completion request submission / pinned reply | 13 / 2,096 ms | 12 / 1,573 ms |

The candidate also timestamps the actual instrumented 2D handler, which
received the event in 34 ms. The later log observation includes process
output delivery. In the moving sample, the largest candidate host frame
gap was 274 ms in 2D and 47 ms in 3D. The baseline checks and verified
candidate use the same rendering and worker boundaries. GPU transport and
a long-lived source service remain architecture work outside this phase.

The renderer still performs native readback and bounded FASTLZ transport.
The candidate updates both viewports when there is credit for a frame
and slows hidden sampling while retaining its heartbeat. Source requests
still verify the exact lock, SDK archive and source inventory, stage only
changed authoring bytes, start an isolated target process and reject stale
replies. An unchanged byte-verified class index can now be reused.
[Native measurements](responsiveness.log)

## Release review

The published beta.5 tag is the last exact owner tag available for this
review. Rebuilding it twice locally checks the true `--tag` route.
The review candidate uses a local preview version until the owner tags
a reviewed main commit. Both paths use the same pinned packager and
inspect the output for platform architecture, verified Tree assets,
engine configuration, unsigned Windows metadata, macOS ad-hoc signature,
and packaged SDK and launch content.

From a clean detached checkout of the existing tag, run the current
packaging command with `--all --tag ide-v0.1.0-beta.5` and independent
output directories. From a clean checkout of implementation head
`0041f2af83b0469adc8208f1ad1370d1b000cab0`, use the following local
preview version and compare the manifests.

```bash
for output in /tmp/uxr07-review-packages /tmp/uxr07-review-repeat-recovered; do
  node --experimental-strip-types tools/package-linux.ts \
    "$engine" "$sdk" "$sdk.sha256" "$tpz" "$output" --all --preview-version ide-v0.1.0-beta.6
  (cd "$output" && sha256sum -c SHA256SUMS)
done
cmp /tmp/uxr07-review-packages/SHA256SUMS /tmp/uxr07-review-repeat-recovered/SHA256SUMS
cmp /tmp/uxr07-review-packages/provenance.json /tmp/uxr07-review-repeat-recovered/provenance.json
```

Both Debian builds of the existing tag produced identical archives and
provenance. The published GitHub archives have different hashes from the
Debian rebuilds despite matching tag, input manifest and verified dependency
pins. The published Windows file helper records GCC 13-posix and the Debian
rebuild records GCC 12-win32. The separate Windows IDE executable hashes
match. Cross-environment byte identity is unverified.

The candidate's Linux, Windows and macOS archives passed inspection and
checksum verification. The Linux archive also launched to Welcome with
a fresh profile and quit normally. An initial repeat stopped during the
macOS build when the host ran out of storage. After Docker recovered, a
new complete build matched all three first-build archive hashes and the
provenance byte for byte.
[Archive checksums](portable-SHA256SUMS) · [Provenance](portable-provenance.json) ·
[Package checks](packages.log) · [Portable Linux launch](portable-linux.png)

## Acceptance disposition

| Check | Result |
| --- | --- |
| Pinned bootstrap and 13 native views in light and dark | PASS · Linux viewport audit. Owner visual approval remains open. |
| Actual startup, recommended creation, cached offline reopen, canonical catalog refresh | PASS · Reviewed GitHub catalog revision 3. Reopen grants no execution trust. |
| 200% Code, both embedded previews, panes and keyboard access to Assets, Settings and Export | PASS · The focused recheck verified native hit testing with Select active. |
| Source edits, conflict and undo, native asset import, project settings, Live View and fresh Restart | PASS · Current Linux candidate. |
| Debug and Release project export and real native Counter input | PASS · Both profiles used the verified cache. The canceled online TPZ request is recorded separately in phase #36. |
| Fresh 200% GTK chooser, forced-quit recovery and missing recent recapture | PASS · The GTK portal copied a selected raster and cancelled both asset and project dialogs on a 1024×768 desktop. |
| Published beta.5 exact-tag reproducibility in a single environment | PASS · All three local archives and provenance matched. |
| Review candidate repeatability | PASS · Linux, Windows and macOS archive hashes and provenance matched the complete repeat. |
| Current official exact-tag build, macOS and Windows runtime, physical Retina, Wayland, alternate project renderers, concurrent editor archive publication and live system appearance | UNTESTED · Require the relevant owner tag or environment. |

The first compact hit-test ran with Pan active. The repeat selected the
Select tool and the real target returned the swatch. After Docker recovered,
the pinned host repeated the compact workflow and reopened its recorded tabs
in a fresh offline process. A forced quit preserved the draft and authored
file independently. A second managed project kept its own workspace state
and appeared as missing when its disposable directory was temporarily moved.
[Native transcript](native.log) · [Recovery replay](recovered-native.log) · [Debug Counter](Debug-count.png) ·
[Release Counter](Release-count.png) · [Earlier GTK operation proof](../ide-uxr-06/README.md) ·
[Earlier forced-quit recovery proof](../ide-uxr-ff03/README.md)

Owner manual macOS and physical Retina acceptance remain open. Windows
runtime, native Wayland and alternate project renderer performance are
untested here. Confirm launch and quit icon, native dialogs, window
geometry, offline reopen and both Designer modes on the exact candidate.
The candidate is ready for owner review. Hold publication until manual
acceptance passes and the owner tags the reviewed main revision.
[Owner manual release checks](../../RELEASE.md#final-acceptance)
