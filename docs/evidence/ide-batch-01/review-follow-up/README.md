# PR #92 review follow-up

This replay compares the original review head `265cb39982356963bbc4eb9fa52e50ea9c41cc12` and the follow-up on `ide-batch-01-core-experience`. The [initial matrix](../README.md) retains the observations against merged main and the remaining owner checks. The fixtures and profiles used here are disposable.

## Environment

| Component | Exact environment |
| --- | --- |
| macOS | macOS 26.7.3 (25G342), Intel x86-64, built-in 3072 × 1920 Retina LCD, AMD Radeon Pro 5300M, Cocoa, Vulkan 1.2.334 Forward+ |
| macOS Godot | `4.7.stable.official.5b4e0cb0f`, SHA-256 `445c6f95030e2ca767dd921be1e91bd99e50c3703f91d22a22cd31216c93a80f` |
| Linux | Debian 12 x86-64 in Docker Desktop on the same Intel Mac, X11/Xvfb 1600 × 1024, Openbox, Mesa 22.3.6 llvmpipe Compatibility |
| Linux Godot | `4.7.stable.official.5b4e0cb0f`, SHA-256 `f85bbc6b15e22416c7d797cd60b63286dd67b9cb13498847056c18520ae55a75` |
| Host SDK | Estragon `v0.1.0-beta.61`, SHA-256 `5faea000da4c10a7f1fbdb35758ec4a2beacc92dde1a9a6652669a6f47bd3fb3` |
| Project SDK | Estragon `v0.1.0-beta.62`, SHA-256 `af3b7ea9b2cf4311833a18bb29125212a0e02d8af7beff9f1d8599b5cc995353` |

The Mac runs use the real pinned CLI editor in the native graphical session with compiled host Gogo sources and the shipping host renderer flag. The copied stage uses a unique app-data name and a separate SDK cache. The installed IDE application and ordinary profile were outside the replay. Linux uses the same native compiler, bootstrap, engine verification and source worker as the existing smoke path.

## Completion and ordinary input

The probe types `hei` as native key events in a real Counter GGX attribute. It records the final native key, observed buffer change, option publication, first `frame_post_draw` with options, native Return, insertion and first draw with the edit. It sends no explicit Complete command. Each cold trial first stops the disposable language process. The larger fixture uses Counter plus 30 code-only modules and six additional open tabs. The process may have a warm OS file cache in a worker-cold trial. Use the submission-to-key timestamps to inspect automation overhead. The displayed latency begins at the actual key.

The original PR head invalidated the full GGX workspace whenever the cursor status changed. Document state and diagnostics separately invalidated the EditorPane, including on Return. The worker typically returned in tens of milliseconds while the main loop was delayed hundreds of milliseconds before the 45 ms automatic trigger could fire and again before the accepted edit drew. Leaf controls now receive cursor, document state, problems and symbols directly. Designer-specific availability updates when Designer is visible. The draft write, background source snapshot verification, request serials, exact tool identities and native undo remain in the existing path.

| X11 condition | Popup before p50 / p95 / max | Popup after p50 / p95 / max | Return to edit drawn before → after p95 | Worker-cold before → after |
| --- | ---: | ---: | ---: | ---: |
| Counter, 20 warm per revision | 740 / 833 / 928 ms | 150 / 155 / 156 ms | 862 → 95 ms | 3.69 → 3.68 s |
| 31 files, 20 warm per revision | 697 / 774 / 794 ms | 143 / 161 / 176 ms | 751 → 103 ms | 7.17 → 9.33 s |

| Cocoa condition | Popup before p50 / p95 / max | Popup after p50 / p95 / max | Return to edit drawn before → after p95 | Worker-cold before → after |
| --- | ---: | ---: | ---: | ---: |
| Counter, 20 warm per revision | 941 / 1,254 / 1,263 ms | 102 / 134 / 135 ms | 896 → 52 ms | 8.01 → 8.89 s |
| 31 files, 20 warm per revision | 831 / 882 / 892 ms | 150 / 152 / 152 ms | 821 → 118 ms | 9.52 → 11.25 s |

These nearest-rank percentiles are from the logged trials. Linux and Cocoa
met both warm popup targets, with 40/40 correct Return edits on each host
after the change. Multi-second worker-cold times remain. `frame_post_draw`
is the engine draw boundary.
[Cocoa before](cocoa-before-completion.log) · [Cocoa after](cocoa-completion.log)

The [before replay](x11-before-completion.log) and [final replay](x11-final.log)
preserve all samples and the injection timestamps. A qualifying earlier
[after replay](x11-completion.log) measured warm p95 of 137 and 152 ms.
The [before](x11-before-stages.jsonl) and [after](x11-after-stages.jsonl) stage
journals include native trigger, worker phases, draft persistence and publication. The covered-Preview probe
first received a 720 × 460 frame from the trusted disposable project, then
returned to Code with the Preview process still present. Its six Counter
samples all completed and accepted the edit. Changing the inventory during
that Preview run left six 31-file trials without results in the probe window.
With the larger fixture already present before starting Preview, all six
warm trials completed and accepted the edit, with 185 ms popup p95 and an
11.00 s worker-cold sample.
[Initial covered replay](x11-covered.log) · [Prepared 31-file replay](x11-covered-prepared.log)

In the earlier paired Counter stage traces, the median native key to trigger
fell from 626 to 32 ms. Trigger to dequeue was under 1 ms in both runs.
Dequeue to send was 31 versus 18 ms, send to observed reply was approximately
32 ms in both runs, and reply validation and dispatch were about 17 ms.
Options to the next draw took 30 versus 29 ms. The 31-file key-to-trigger
median fell from 587 to 36 ms. These are medians for each individual stage.

The final [native navigation replay](x11-navigation.log) delivered all
16 burst keys and retained the full text. The original exposed one draw
with the last changed buffer 1.31 s after its latest key. The final run
exposed four draws for the burst at 84–91 ms from each latest key. The
16-step caret trial dropped from 15.16 to 5.36 s under its paced input loop.
Both native wheel events scrolled the document. This small run does not
establish the 50 ms ordinary editing target or a scroll speedup.

The final Counter run on native Cocoa delivered all 16 burst keys, drew
16 buffer snapshots and retained the full text. The latest native key
to frame was 25–29 ms in this run. The Mac caret replay did not dispatch
all synthetic arrow events and does not establish a comparable caret
percentile. The synthetic 31-file typing burst delivered only three
keys in its measurement window, so the pass applies to Counter.

## Startup, tool readiness and geometry

The follow-up prepares the workspace while the native centered logo covers the live client area. Hiding the overlay no longer invalidates the whole shell. Restored Explorer selection reuses mapped rows. The workbench can receive input before automatic tool repair, catalog refresh and update checks begin after the first usable draw. Explicit commands still perform their existing validation.

The [paired X11 replay](x11-startup.log) used the same seven open tabs for both
stages. Three initial paired runs before the final status-label change had
a median first rendered editor time of 10.56 s before and 6.46 s after.
The median first visible edit moved from 11.67 to 10.03 s. The remaining gap
between visible workbench and first dispatched key was measurable.
Missing and corrupt SDK cases accepted input and reported that offline setup
had no verified archive. The final single seven-tab repeat drew at 6.01 s,
received the first key at 8.70 s and drew the edit at 8.75 s. With the target
engine missing, the editor drew at 7.48 s and rendered the first edit 54 ms
after the key arrived. The managed project process stayed stopped.
[Final startup and SDK cases](x11-final.log) · [Missing editor](x11-missing-editor.log)

The [Cocoa geometry replay](cocoa-startup.log) drew the live logo with a zero
center offset in the candidate's windowed and maximized modes at scale 2.0.
The maximized launch observed 24 resize events before the first draw.
Both tests delivered the first edit during exact-tool verification with the
editor unlocked and the project stopped. The warm maximized pair went
from 12.54 to 10.66 s to first editor draw and from 3.13 s to 51 ms from
received key to drawn edit. The windowed pair had different process/renderer
conditions and cannot establish a comparable launch speedup. The slowest
original windowed launch spent 61.87 s before the probe script ran.
A final maximized repeat drew the editor at 7.96 s and the first input
effect at 9.36 s. Actual key to drawn edit was 29 ms during tool
verification. [Final Cocoa startup](cocoa-final-startup.log)

The staged runs measure the live overlay. The native boot image, packaged
launch and secondary-display transitions remain for owner verification.

## Native chooser

On the pinned Cocoa backend, Cancel yielded the normal callback. Open on the reopened panel returned focus to the parent with no result. This also happened in a standalone Godot SceneTree with no Estragon code, using the plain and options APIs and an unattached panel. The focus handback recovery recognizes the parent becoming key after its attached sheet closes, waits for the normal completion handler, then releases the request and displays the existing contextual feedback if no result arrived. Request identity prevents a late handler from applying to a different request. The shared service keeps native dialogs and the manual location field. [Pinned Cocoa implementation](https://github.com/godotengine/godot/blob/5b4e0cb0f/platform/macos/display_server_macos.mm#L867)

Five native invocations in the disposable app released the request and
restored field focus. The three Cancel events followed the normal callback.
The two Open events followed recovery and preserved the old value. Both
valid directories then applied through the manual field, invalid input kept
the last valid value, and relaunch loaded the persisted second directory.
The new-project parent used the remembered location while that setting was
enabled and switched to the persisted default when disabled.
[Application replay](cocoa-recovery.log) · [Callback events](cocoa-events.jsonl) ·
[Relaunch](cocoa-relaunch.log) · [Standalone Godot replay](cocoa-repro.log) ·
[Standalone Return replay](cocoa-repro-return.log)

| Issue | Follow-up disposition |
| --- | --- |
| [#56](https://github.com/papercraftgames/estragon-ide/issues/56) | **PASS** warm X11 and Cocoa popup targets and native Return in Counter and 31 files. **PASS** native Preview frame and warm covered Code completion on an already prepared fixture. **FAIL** multi-second worker-cold latency and the covered run while the fixture inventory changed. |
| [#57](https://github.com/papercraftgames/estragon-ide/issues/57) | **PASS** live Cocoa logo centered in the captured native windowed and maximized Retina frames. **UNTESTED** packaged boot frames, other displays and owner visual comparison. |
| [#58](https://github.com/papercraftgames/estragon-ide/issues/58) | **PASS** earlier rendered seven-tab restore in the paired X11 runs, editing during Mac exact-tool verification, and source editing with a missing engine or missing/corrupt offline SDKs. **FAIL** absolute two-second startup and residual post-draw waiting. **UNTESTED** offline network interruption on a cached online launch and restored Designer startup. |
| [#74](https://github.com/papercraftgames/estragon-ide/issues/74) | **PASS** repeated Cocoa request release, cancel, field focus, manual paths, relaunch and Linux GTK A/B selections. **BLOCKED** applying an accepted native Cocoa selection when the pinned engine delivers no result. |
| [#60, #64, #69, #73, #75, #82](../README.md#acceptance) | The [focused X11 replay](x11-regressions.log) records 83 checks covering the workbench, shortcuts, chooser and adjacent behavior. The owner visual and physical keyboard checks in the original ledger remain open. |

## Reproduction

The final local native build validated all 40 authored files. The
[focused regression run](x11-regressions.log) completed 83 checks on
the preceding startup/chooser stage. The final stage repeated the
completion, startup, missing-tool and prepared Preview cases.

1. Build the original head and follow-up with the [existing native bootstrap command](../README.md#environment-and-procedure). Verify each engine and SDK hash first. The Intel VM runs the same native build worker under a longer **local** timeout.
2. Copy `native-probe.gd.txt` to a disposable absolute `measure.gd` path. Set `BATCH_PROFILE` to a new writable fixture folder, `BATCH_MODE` to `completion`, `BATCH_TRIALS=20`, and `ESTRAGON_IDE_PROFILE=1`. The completion replay creates or modifies its disposable Counter. Preserve each output and the app's `performance-<pid>.jsonl`.
3. On Linux set XDG data, cache and config roots to fresh disposable directories, seed the cache by the reviewed SDK hash, and launch under `xvfb-run -a -s '-screen 0 1600x1024x24'` with Openbox. On macOS set Forward+ on the copied host, name it `Estragon Batch88 Followup Disposable`, and point the copied generated ReleaseClient at a disposable SDK cache before import. Copy [the key helper](native-keys.swift.txt) and [the chooser helper](native-picker.swift.txt) to disposable `.swift` files. Build them with `swiftc`, set the absolute `BATCH_KEYS` and `BATCH_PICKER` paths, and run only against the foreground stage PID. The helpers are replay tooling.
4. Launch the pinned engine using `"$engine" --path "$stage/IDE host" --audio-driver Dummy --script "$probe" -- "$stage/bootstrap" "$engine"`. Use `BATCH_MODE=resume` for a restored-workbench launch, `welcome` with no remembered project, and `paths` for the Cocoa replay. For missing and corrupt cache cases use copies of the disposable saved profile and only modify the cache in those copies. For native geometry compare windowed and maximized entries in the disposable `preferences.json`.
