# IDE-UXR-01 · Native foundation verification

Implementation branch `ide-uxr-01-native-foundation` began at reviewed main
`49d76b0d1dc6f7dd29186c263526a317f2be6a72`. Linux integration ran on
`84d64596798f9b6b61844117714463d2a02ca8e7`. The follow-up implementation
at `4d1d5e759484fa368284e505a0f665de547f57c3` normalizes persisted UI
and code sizes after JSON decoding. The approved snapshot matches Git tree
`a61eefa075c4f7104d0ed42a1fe0f1f4c7d48b42` from
`4000ba3ae031a56ae4f8d24bacd2542fc8d5047c`, including all 26 files.
[Issue #32](https://github.com/papercraftgames/estragon-ide/issues/32) ·
[Approved design](../../design/approved-ux/README.md)

## Environment and pinned inputs

Debian 12 x86-64 in Docker on an Intel Mac. Native Linux runtime checks used
X11 on Xvfb 21.1.7, Openbox 3.6.1 and Mesa llvmpipe 22.3.6. The GTK file
chooser used xdg-desktop-portal 1.16.0 and xdg-desktop-portal-gtk 1.14.1 on
a fresh D-Bus session. Node was 24.22.2. The portal deployment emitted
nonblocking diagnostics about unavailable FUSE and PipeWire. The file
chooser runs for native local files without either feature in this setup.

| Input | Version or SHA-256 |
| --- | --- |
| Godot Linux editor | `4.7.stable.official.5b4e0cb0f` |
| Editor binary | `f85bbc6b15e22416c7d797cd60b63286dd67b9cb13498847056c18520ae55a75` |
| Estragon IDE host and test project SDK | `v0.1.0-beta.61` |
| SDK ZIP | `5faea000da4c10a7f1fbdb35758ec4a2beacc92dde1a9a6652669a6f47bd3fb3` |
| Godot export template TPZ | `9714459dc071907c0f3d5f17d608faf69e7cda21331fc5d39c4503ffa4e99eec` |

The pinned artifacts came from the previous local distribution proof cache.
Bootstrap and packaging hash the bytes against `tools/dist-pins.ts`.
The smoke build reads the editor and SDK only. The portable build and
managed export checks use the separate template archive.

## Picker inventory

All routes use the same DisplayServer service and retain the existing
explicit operation and validation. Project source and templates are still
managed by the existing worker and transaction code.

| Entry point | Native mode | Selection result |
| --- | --- | --- |
| Open or exact empty project folder | Open directory | Candidate folder. Open and Create remain explicit. |
| Parent for a new subfolder | Open directory | Parent field and derived path. |
| Godot editor | Open file, or open any on macOS | Verified executable. macOS accepts an official app bundle. |
| Local SDK | Open file, ZIP or SHA-256 filter | Candidate ZIP and optional separate checksum. |
| Editor and export template archives | Open file, ZIP or TPZ filter | Candidate archive. Install is explicit. |
| Add project assets | Open multiple files with supported media and resource filters | Candidate files. Copy and native import are explicit. |
| Export destination | Save name | Candidate unused output directory. Publication belongs to Export. |
| Default project location | Open directory | Local preference. |
| Reveal assets or cache | System file manager | Reveal an existing validated path. |

On the tested GTK portal version OpenFile may start in Recent despite the
directory supplied to DisplayServer. A portal without native file chooser
support exposes the path-entry route and a capability message. On macOS,
the existing asset-copy limitation is handled through the system file
manager and the explicit Import assets action.

## Visual comparison

The captures exclude the prototype review bar. They show the native
logical 1440×900 workspace and a 1024×768 client at 125% manual scale with
larger text. The comparison uses the approved startup, Preferences,
Welcome and code workbench captures. The native startup shows the genuine
local restore stage, system window geometry and the package version when
the package has a release version. General preserves the two-column
settings layout, group rules and selected nav state. Later phases own
the revised welcome and full workbench layouts. This phase restyles the
existing project manager and editor and keeps their active controls.

- [Early boot logo](boot-logo.png) · [Light startup](startup-light.png) · [Dark startup at 125%](startup-dark.png)
- [General light](preferences-light.png) · [General dark](preferences-dark.png) · [Appearance dark](appearance-dark.png)
- [1024×768 light at 125%](preferences-light-smaller.png) · [1024×768 dark at 125%](preferences-dark-smaller.png)
- [Project path focus at 200%](manager-200-percent.png)
- [Welcome](welcome-light.png) · [Editor light](editor-light.png) · [Editor dark](editor-dark.png)
- [GTK asset chooser](picker-asset.png) · [GTK export chooser](picker-export.png) · [Portable Linux Preferences](portable-preferences.png)

## Commands

From the repository root on the Linux fixture:

```bash
git diff --exit-code 4000ba3ae031a56ae4f8d24bacd2542fc8d5047c -- docs/design/approved-ux/
git hash-object docs/design/approved-ux/assets/estragon-{black,white}.svg

engine=/pins/native/Godot_v4.7-stable_linux.x86_64
sdk=/pins/native/estragon-0.1.0-beta.61.zip
templates=/pins/templates/Godot_v4.7-stable_export_templates.tpz
node --experimental-strip-types tools/bootstrap.ts \
  "$engine" "$sdk" "$sdk.sha256" /tmp/uxr-verified --build-only
node --experimental-strip-types tools/package-linux.ts \
  "$engine" "$sdk" "$sdk.sha256" "$templates" /tmp/uxr-package-complete \
  --all --preview-version ide-v0.1.0-beta.5
```

The preview version exercises the installed version field. It is a local
artifact without a release or upload. The proof uses disposable XDG dirs,
projects and review packages.

The [native probe](native-probe.gd.txt) operates the bootstrapped Gogo app.
The [portal replay](portal-replay.sh.txt) drives the visible GTK chooser
with X11 input. Copy both to the temporary paths in the examples and use
a fresh directory below the GTK Home folder. `full` creates and runs the
test project and proceeds to assets and export. `tools` can resume at the
asset/export checks afterward. `relaunch` checks the previous session and
restores defaults. The separate `corrupt` mode runs without a D-Bus file
chooser and verifies the unavailable path.

```bash
cp docs/evidence/ide-uxr-01/native-probe.gd.txt /tmp/uxr-native-check.gd
cp docs/evidence/ide-uxr-01/portal-replay.sh.txt /tmp/uxr-portal-check.sh
xvfb-run -a -s "-screen 0 1600x1024x24" dbus-run-session -- \
  bash /tmp/uxr-portal-check.sh "$HOME/uxr-proof-h" full /tmp/uxr-verified
xvfb-run -a -s "-screen 0 1600x1024x24" dbus-run-session -- \
  bash /tmp/uxr-portal-check.sh "$HOME/uxr-proof-h" relaunch /tmp/uxr-verified
xvfb-run -a -s "-screen 0 1280x900x24" \
  bash /tmp/uxr-portal-check.sh "$HOME/uxr-corrupt-c" corrupt /tmp/uxr-verified
```

The [portable replay](portable-replay.sh.txt) launches the extracted
Linux package through its normal launcher, waits for the native
`workspace_ready` event, opens Preferences with Ctrl+, and verifies the
version rendered by the exported app.

## Results

| Status | Check |
| --- | --- |
| PASS | Approved reference tree is byte-identical. The pinned SDK validated all 30 native host outputs. |
| PASS | GTK returned the default, exact and parent locations, pinned Godot executable, SDK ZIP and separate checksum. Cancelling Open preserved the path, active project and focus. Exact-folder selection left the folder empty. |
| PASS | Explicit Create installed the checked SDK. Run displayed a separate native window after trust, and Stop collected the owned process. |
| PASS | Native asset choice left the project unchanged until Copy. Trusted import completed. The native Save chooser selected the export destination, and explicit trusted Export published the verified Linux PCK and executable. |
| PASS | Legacy settings and recents loaded. Debounced writes published schema 1. UI and code sizes changed independently and survived relaunch alongside theme, zoom and the default location. |
| PASS | Relaunch reopened the last managed project and recovered the draft in its buffer. The source file remained intact and no Build, Run, Preview or Live View process started. Reset preserved the draft and recent project. |
| PASS | Corrupt preferences opened Welcome with defaults. The portal-disabled session reported manual path entry and opened no embedded chooser. The focused project path remained visible at 200%. |
| PASS | Linux x86-64, Windows x86-64 and macOS Universal 2 packages built and all three checksums verified. Pack inspection confirmed Compatibility on Linux and Windows, Forward+ on macOS, the existing Tree and the new boot and horizontal logos. The Linux launcher opened Preferences from the packaged app and displayed the embedded version. |
| BLOCKED | The Xvfb backend did not advertise a system appearance signal. |
| UNTESTED | Windows and macOS native runtime, plus Linux Wayland and desktop file manager reveal. |

[Linux native replay log](native-linux.log) · [Relaunch log](relaunch.log) ·
[200% focus log](dense.log) · [Portable launch log](portable.log) ·
[Package provenance](package-provenance.json) · [Package checksums](SHA256SUMS)

## Remaining owner gates

macOS and Windows runtime and picker focus require manual owner confirmation.
The Linux Xvfb fixture did not advertise desktop appearance through Godot.
Light and Dark switched live in the fixture. Live OS color changes remain
unverified on a backend that advertises System appearance. The static
package verifies renderer selection, bundled logo assets and Tree icon.
Full tab, selection, scroll, panel,
inspector and designer restoration waits for IDE-UXR-04. Automatic
toolchain policy waits for IDE-UXR-02. Both are identified in Preferences.
