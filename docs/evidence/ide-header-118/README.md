# Workspace header startup and spacing

[#118](https://github.com/papercraftgames/estragon-ide/issues/118) was
implemented on `ide-header-118` in `dba8fbfbc2d225af0123f305db52b0a16d292925`
from owner-merged main `b59e3d724da045a785b00a864e7cc1d6b2a5f6c1`.

## Reproduction and correction

On the baseline Mac host, both saved Light and saved Dark opened with
the suffix at y=44 on the first uncovered workspace frame. The SVG
lettering baseline was y=42.384 in that same layout. The wordmark had
already received its 122 × 42 rectangle while hidden. The visibility
trace shows it became visible at the same size and the bottom margin
stayed at zero. The subsequent theme notification applied a two-pixel
inset and moved the suffix to y=42. The first-frame and settled
measurements agreed in both launches.
[Baseline lifecycle and geometry](macos-before-final.log)

The Linux baseline showed the same sequence at scale 1. Its first
normal-width draws put the suffix at y=43 in both palettes, and a
theme change moved it to y=42. The fixed Linux replay used y=42 on
the first and settled normal-width frames. The narrow baseline
already aligned when the initial layout resized the wordmark.
[Linux baseline trace](linux-before.log) · [Linux corrected replay](linux-after.log)

The brand now fits the SVG and the suffix in the same native container
sort. It uses the fitted lettering baseline and the inherited font
descent. The native sort responds to layout changes, and the theme
notification queues that same pass. The divider uses local margins on
both sides, selected by the existing narrow-workbench breakpoint.
[Native container lifecycle](https://docs.godotengine.org/en/stable/classes/class_container.html)

| macOS workspace sample | Suffix baseline | Difference from SVG baseline | Left and right divider gaps |
| --- | ---: | ---: | ---: |
| Baseline Light and Dark startup | 44.000 | +1.616 | 8 / 8 |
| Baseline after theme change | 42.000 | −0.384 | 8 / 8 |
| Fixed Light, Dark and System startup or reopen | 42.000 | −0.384 | 24 / 24 |
| Baseline narrow Dark at 125% | 35.000 | −0.323 | 8 / 8 |
| Fixed narrow Dark at 125% | 35.000 | −0.323 | 16 / 16 |

The normal samples used 960 × 630 logical units at native scale 2.
The narrow samples used 540 × 514.4 logical units at effective scale
2.5, with interface font size 18 and suffix font size 17. Insets and
baseline measurements are in Godot layout units.

[Before Light](captures/before-light-first.png) ·
[Before Dark](captures/before-dark-first.png) ·
[Baseline after a theme change](captures/before-after-theme-switch.png) ·
[Fixed Light first frame](captures/after-light-first.png) ·
[Fixed Dark reopen](captures/after-dark-reopen.png) ·
[Fixed narrow header with title ellipsis](captures/after-narrow-scaled.png)

## Native replay

The driver samples the first uncovered workspace frame through Godot's
rendered-frame signal. After that sample it checks settled geometry,
switches the saved appearance, and starts a new native process with the
saved profile. A separate launch opens the fixture from Welcome,
resizes to the narrow layout and back, opens Preferences, and returns
to the workspace and Welcome. The scaled case checks the long title's
ellipsis and all three header buttons. The captures are unretouched
header crops of the native viewport.

Both pinned native host builds validated 75 Gogo sources. Each
corrected replay completed six native launches and passed 42 assertions.
The disposable replay processes exited successfully. Godot logged
teardown warnings on both the baseline and corrected hosts.
[macOS build](macos-build.log) · [Linux bootstrap build](linux-build.log)

The macOS baseline's two matched normal launches took 3.321–3.323 s
from probe entry to the first workspace frame. Fixed normal restored
launches took 3.074–3.473 s. These individual samples include process
startup and project restoration variance. The fix runs in the native
layout pass and adds no startup wait.
[macOS corrected replay](macos-after.log)

## Environment and commands

| Reviewed input | Exact value |
| --- | --- |
| Estragon standalone SDK | `v0.1.0-beta.68`, release commit `4497e587d1780c97a7e1193b7779142d02b914b8` |
| SDK ZIP SHA-256 | `a588401d6e4a7fc80e7009db0d486e6523a18d0bed96edd1f62b1644c41a1d9f` |
| Godot engine | `4.7.stable.official.5b4e0cb0f` |
| Godot macOS Universal binary SHA-256 | `445c6f95030e2ca767dd921be1e91bd99e50c3703f91d22a22cd31216c93a80f` |
| Godot Linux x86-64 binary SHA-256 | `f85bbc6b15e22416c7d797cd60b63286dd67b9cb13498847056c18520ae55a75` |

Local replays used Node 24.16.0 on Intel macOS 26.7.3 (25G342) with
the AMD Radeon Pro 5300M Compatibility renderer, and Ubuntu 24.04
x86-64 with the Compatibility renderer under Xvfb and Openbox. The
driver checks the engine and archive digests and creates disposable
copies of the staged host, profile and managed fixture.

```sh
# Linux smoke build with the official editor, ZIP and sidecar
node --experimental-strip-types tools/bootstrap.ts \
  "$editor" "$sdk_zip" "$sdk_sidecar" "$new_stage" --build-only

# Native replay in a desktop session. Use --baseline with a staged build of main.
node --experimental-strip-types tools/prove-header.ts \
  "$editor" "$host" "$bootstrap" "$managed_fixture" "$new_output"
```

For the macOS host, stage `shell/src`, the catalog, verified SDK addon
and the normal bootstrap payload in a disposable project. Use the same
headless import and Build worker for that stage.

```sh
"$editor" --headless --path "$host" --import --recovery-mode
"$editor" --headless --path "$host" --script "$bootstrap/build-worker.gd" \
  -- src/Workspace.gogo "$build_receipt"
```

Windows desktop runtime and packaged first launch were unrun for this
change.
