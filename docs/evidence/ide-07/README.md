# IDE-07 Linux release readiness

The proof uses Debian 12 x86-64 in Docker Desktop with Xvfb at 1280×900×24,
Openbox, Mesa 22.3.6 llvmpipe, Node 24.22.2 and Yarn 1.22.22. Each portable
replay creates fresh XDG homes. Export replays launch without an editor
argument and with only system utilities on the application's PATH.
This is a fresh Linux user environment with the desktop libraries already
installed.

| Input | SHA-256 |
| --- | --- |
| Godot 4.7.0 official Linux x86-64 editor archive | `0b1a6c54c2c619c12e169fe9241edda4b81080b519451cec2984bf0d2c6cb73c` |
| Editor executable `4.7.stable.official.5b4e0cb0f` | `f85bbc6b15e22416c7d797cd60b63286dd67b9cb13498847056c18520ae55a75` |
| Official 4.7-stable export templates TPZ | `9714459dc071907c0f3d5f17d608faf69e7cda21331fc5d39c4503ffa4e99eec` |
| Estragon beta.61 ZIP, portable host and one project lock | `5faea000da4c10a7f1fbdb35758ec4a2beacc92dde1a9a6652669a6f47bd3fb3` |
| Estragon beta.62 ZIP, second project lock | `af3b7ea9b2cf4311833a18bb29125212a0e02d8af7beff9f1d8599b5cc995353` |

[Godot 4.7.0](https://github.com/godotengine/godot-builds/releases/tag/4.7-stable) ·
[Estragon beta.61](https://github.com/papercraftgames/Estragon/releases/tag/v0.1.0-beta.61) ·
[Estragon beta.62](https://github.com/papercraftgames/Estragon/releases/tag/v0.1.0-beta.62)

## Replay

The commands used the review fixture inputs under `/old` and `/proof`.
Use unused directories for each run. The seed project supplies its
verified beta.61 lock. The performance harness creates 181 Gogo files
(1,147,012 bytes), drives the native controls and checks the reply, draft
and trusted build receipts.

```bash
engine=/old/Godot_v4.7-stable_linux.x86_64
engine_zip=/old/Godot_v4.7-stable_linux.x86_64.zip
sdk61=/old/estragon-0.1.0-beta.61.zip
sdk62=/proof/estragon-0.1.0-beta.62.zip
tpz=/old/Godot_v4.7-stable_export_templates.tpz
seed='/proof/export-proof-h/Export Workshop'
baseline=/proof/portable-h/Estragon-IDE-linux-x86_64.tar.gz
package=/proof/readiness-portable-3
archive="$package/Estragon-IDE-linux-x86_64.tar.gz"

native() {
  LIBGL_ALWAYS_SOFTWARE=1 LP_NUM_THREADS=2 xvfb-run -a -s '-screen 0 1280x900x24' bash -c '
    openbox >/tmp/estragon-readiness-openbox.log 2>&1 &
    exec corepack yarn@1.22.22 node --experimental-strip-types "$@"
  ' bash "$@"
}
for output in "$package" /proof/readiness-portable-4; do
  corepack yarn@1.22.22 node --experimental-strip-types tools/package-linux.ts \
    "$engine" "$sdk61" "$sdk61.sha256" "$tpz" "$output"
done
cmp "$archive" /proof/readiness-portable-4/Estragon-IDE-linux-x86_64.tar.gz

native tools/prove-export.ts "$archive" /proof/readiness-final-export-61 "$engine_zip" "$sdk61" "$tpz"
native tools/prove-export.ts "$archive" /proof/readiness-final-export-62 "$engine_zip" "$sdk62" "$tpz"
native tools/prove-readiness.ts "$baseline" /proof/readiness-baseline "$engine" "$sdk61" "$seed"
ESTRAGON_READINESS_KEYS=1 native tools/prove-readiness.ts \
  "$archive" /proof/readiness-candidate-final "$engine" "$sdk61" "$seed"

host=/proof/readiness-build-b
corepack yarn@1.22.22 node --experimental-strip-types tools/bootstrap.ts \
  "$engine" "$sdk61" "$sdk61.sha256" "$host" --build-only
native tools/prove-live.ts "$engine" "$host" "$sdk62" --isolation "$seed"
```

## Method and limits

Startup runs until the usable manager is detected by OCR. Cold uses fresh
XDG caches and warm reuses that home. Project open, editor open and build
end at visible status. Typing ends when the draft is durable. Completion
runs from Ctrl+Space to an SDK reply containing `count`. Idle CPU is
process CPU ticks over five seconds as a percentage of one logical core.
RSS is the portable process memory at the end of that interval. Opt-in
`ESTRAGON_IDE_PROFILE=1` records per-process event names, timings and counts
under the app data directory, with a maximum of 4,000 events per launch.
Hardware GPU and stock editor comparisons are UNTESTED. Wall times include
OCR or filesystem polling and vary with VM load.

A retained title save on beta.62 reached the first native draw in 3,224 ms
and the SDK acknowledgement in 3,374 ms. The ACK recorded 11.751 ms from
render commit to draw, no recreated nodes, and the same game, title,
button and root IDs. [Native lifecycle](live.log) · [Retained receipt](retained.json)

The previous portable replay recorded two duplicate and eight missing
`focus_entered`/`tree_exited` parent connections around dialogs. Godot's
embedded Popup registers those parent callbacks. The IDE switches
OptionButton menus to native X11 popups, defers focus-driven refresh and
modal restoration, and focuses the actual Tools tab bar. [IDE-06 replay](../ide-06/portable-replay.log) ·
[Pinned Godot Popup source](https://github.com/godotengine/godot/blob/5b4e0cb0f/scene/gui/popup.cpp)

Full HTTPS template transfer and physical audio output are UNTESTED. The
official TPZ is exercised from a local file. IDE-06 separately exercised
the official editor ZIP over HTTPS. Xvfb fell back to dummy audio.
Forced host termination during publication, full worker timeout
thresholds, and external edits specifically after staging remain
UNTESTED from IDE-04B. General OS accessibility and IME, physical Linux
desktop audio, other engine versions, Windows and macOS are UNTESTED.
Product licensing, versioned tagging and publication are owner decisions.
[Linux release guide](../../RELEASE.md) · [Live View limits](../ide-04b/README.md)
