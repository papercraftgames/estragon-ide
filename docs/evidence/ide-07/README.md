# IDE-07 Linux release readiness

The proof uses Debian 12 x86-64 in Docker Desktop on an Intel Core i7-9750H
with Xvfb at 1280×900×24, Openbox, Mesa 22.3.6 llvmpipe, Node 24.22.2 and
Yarn 1.22.22. The final replays use an unprivileged account and fresh XDG
homes on the container's Linux filesystem. Export replays launch without
an editor argument and with only system utilities on the application's
PATH. The desktop libraries were already installed.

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
dir=/tmp/estragon-ide07-proof
engine="$dir/godot"
engine_zip=/old/Godot_v4.7-stable_linux.x86_64.zip
sdk61=/old/estragon-0.1.0-beta.61.zip
sdk62=/proof/estragon-0.1.0-beta.62.zip
tpz=/old/Godot_v4.7-stable_export_templates.tpz
seed='/proof/export-proof-h/Export Workshop'
baseline=/proof/portable-h/Estragon-IDE-linux-x86_64.tar.gz
package="$dir/portable-clean"
archive="$package/Estragon-IDE-linux-x86_64.tar.gz"

native() {
  LIBGL_ALWAYS_SOFTWARE=1 LP_NUM_THREADS=2 xvfb-run -a -s '-screen 0 1280x900x24' bash -c '
    openbox >/tmp/estragon-readiness-openbox.log 2>&1 &
    exec corepack yarn@1.22.22 node --experimental-strip-types "$@"
  ' bash "$@"
}
for output in "$package" "$dir/portable-clean-repeat"; do
  corepack yarn@1.22.22 node --experimental-strip-types tools/package-linux.ts \
    "$engine" "$sdk61" "$sdk61.sha256" "$tpz" "$output"
done
cmp "$archive" "$dir/portable-clean-repeat/Estragon-IDE-linux-x86_64.tar.gz"

native tools/prove-export.ts "$archive" "$dir/export-clean-61" "$engine_zip" "$sdk61" "$tpz"
native tools/prove-export.ts "$archive" "$dir/export-clean-62" "$engine_zip" "$sdk62" "$tpz"
native tools/prove-readiness.ts "$baseline" "$dir/baseline-local" "$engine" "$sdk61" "$seed"
ESTRAGON_READINESS_KEYS=1 native tools/prove-readiness.ts \
  "$archive" "$dir/candidate-complete" "$engine" "$sdk61" "$seed"

host=/proof/readiness-build-b
corepack yarn@1.22.22 node --experimental-strip-types tools/bootstrap.ts \
  "$engine" "$sdk61" "$sdk61.sha256" "$host" --build-only
native tools/prove-live.ts "$engine" "$host" "$sdk62" --isolation "$seed"
```

The `godot` executable in the Linux scratch directory is a copy of the
verified editor binary. The IDE-06 baseline comes from merged main
`a9da1418acb84070cf89357c268a1441e539c1d7`. The measurement harness restores
owner read permission on its extracted baseline payload when necessary.

The two final packages match byte for byte from clean source commit
`09ea24f8d94a3d7e0778001d9d98cef401be2c61`. The native texture UID and
generated host root node ID are stable across packages. Tar entries have
normalized timestamps, owner, group and modes. The archive is 29,520,672
bytes. [Provenance](portable-provenance.json) ·
[Archive checksum](Estragon-IDE-linux-x86_64.tar.gz.sha256)

Separate CLI Release exports from copies of the built beta.61 and beta.62
projects also passed the pinned native pack checker. A second beta.62
Release export with the development exclusion removed reached the checker
with the entry, script, asset and SDK runtime present and was rejected
for retaining development files. Both release executables displayed the
edited title and incremented the Counter with actual pointer input.
[Release pack evidence](release-packs.log) · [Release launch](release-launch.log)

## Native results

| Check | Result |
| --- | --- |
| Two clean portable packages with byte-identical output, normalized modes, launch from a fresh account and verified provenance | PASS · [Archive checksum](Estragon-IDE-linux-x86_64.tar.gz.sha256) · [Provenance](portable-provenance.json) |
| beta.61 portable workflow, exact toolchain acquisition, local TPZ, trusted Build/Run, Debug export, real Counter input and source-only regeneration | PASS · [Replay](export-beta61.log) · [Pack validation](export-beta61-pack.log) · [Artifact](export-beta61.json) · [Exported Counter](exported-beta61.png) |
| beta.62 portable workflow with the same checks and verified removal of the SDK development directory | PASS · [Replay](export-beta62.log) · [Pack validation](export-beta62-pack.log) · [Artifact](export-beta62.json) · [Exported Counter](exported-beta62.png) |
| Wrong engine, asset overwrite, missing templates and existing export preset refused. Cancelled export cleaned up its output and preset | PASS · [beta.61 replay](export-beta61.log) · [beta.62 replay](export-beta62.log) |
| Release export and live Counter on both pins, with a deliberately unfiltered beta.62 development directory rejected | PASS · [Release pack evidence](release-packs.log) · [Release launch](release-launch.log) |
| Retained beta.62 title edit, invalid-source rollback, native preflight rejection, rapid saves, external conflict, restart, owned game and worker crash cleanup, unrelated project isolation | PASS · [Live replay](live.log) |
| Linux picker and Tools keyboard flow | PASS · [Picker replay](keyboard-picker.log) |
| Keyboard project open, source focus, scale, mapped diagnostics, native undo, dirty recovery after SIGKILL, and a trusted Build of all 181 sources | PASS · [Replay](readiness.log) · [Mapped diagnostic](mapped-problem.png) · [Recovered draft](recovery.png) |
| Publication prerequisite for an absent upstream tag | PASS · Verification refused the unpublished tag |

## Measurements

| Operation | IDE-06 baseline | IDE-07 portable review build |
| --- | ---: | ---: |
| Cold startup | 15,115 ms | 4,532 ms |
| Warm startup | 13,603 ms | 3,749 ms |
| Project open | 3,619 ms | 1,511 ms |
| Editor open | 3,569 ms | 2,235 ms |
| Typing to durable draft | 287 ms | 42 ms |
| Completion to SDK reply over four requests | 5,047 / 2,839 / 2,483 / 2,604 ms | 2,782 / 1,627 / 1,624 / 1,624 ms |
| Recovery startup | 5,713 ms | 3,439 ms |
| Trusted 181-source Build | 47,897 ms | 21,235 ms |
| Idle CPU and RSS | 12.98% of one core, 247,724 KiB | 4.79% of one core, 251,576 KiB |

The baseline rewrites the full source mirror for every completion. The
candidate wrote 181 files in 75.9 ms on the first request and zero files
in under 1 ms on each unchanged repeat. The target language process still
runs per request. Other wall times are individual observations with
different levels of concurrent VM work.
[Baseline](baseline.json) · [Candidate](measurements.json) · [Profile](profile.jsonl) ·
[Native completion](completion.png)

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
modal restoration, and focuses the actual Tools tab bar. The Linux picker
replay still logged one missing `focus_entered` disconnect when closing
Godot's embedded FileDialog. Tab, Enter and Escape opened and closed that
picker successfully. Alt+T opened Tools, and Shift+Tab and Enter closed
it. Both portable export replays logged zero duplicate or missing parent
connections. [Keyboard picker](keyboard-picker.log) · [IDE-06 replay](../ide-06/portable-replay.log) ·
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
