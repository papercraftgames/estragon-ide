# Batch 1 core experience

[Assignment #88](https://github.com/papercraftgames/estragon-ide/issues/88) ·
Baseline `bacbb7606c92cacfc28b697947863a83e5499a40` ·
Branch `ide-batch-01-core-experience` · Implementation `c624e6df72431e54f5b429d6da7e1140b06d1423` · ADR 0027 proposed

The [PR #92 review follow-up](review-follow-up/README.md) reports the later
Linux and native Intel Retina results for #56, #57, #58 and #74. The measurements
and statuses below record the original review submission.
The [architectural follow-up](reactivity/README.md) records the subsequent
component-boundary comparison. The [owner verification policy](../cumulative-owner-acceptance.md)
carries outstanding hands-on checks to the end of Batch 4.

## Environment and procedure

The December 11 native replays used Debian 12 x86-64 in Docker Desktop on an
Intel Mac, Linux 6.12.76-linuxkit, Node 24.22.2, Xvfb at 1600×1024,
Openbox, X11 and Mesa 22.3.6 llvmpipe. The Paths probe additionally uses
the GTK portal with D-Bus. The installed macOS Forward+ renderer, physical Retina scaling,
Wayland and Windows remain owner verification.
The exact dependency hashes were checked before use. The pinned compiler
validated 38 baseline sources and all 40 candidate sources.

| Dependency | SHA-256 |
| --- | --- |
| Godot Linux editor `4.7.stable.official.5b4e0cb0f` | `f85bbc6b15e22416c7d797cd60b63286dd67b9cb13498847056c18520ae55a75` |
| Host and reviewed project SDK `v0.1.0-beta.61` | `5faea000da4c10a7f1fbdb35758ec4a2beacc92dde1a9a6652669a6f47bd3fb3` |
| Reviewed project SDK `v0.1.0-beta.62` | `af3b7ea9b2cf4311833a18bb29125212a0e02d8af7beff9f1d8599b5cc995353` |

For comparable native timings, put the stage, profile and exact-tool cache
on the Linux filesystem. The cache contains the beta.62 ZIP under its
SHA-256 name. Build each revision with the existing smoke entry point.

```sh
node --experimental-strip-types tools/bootstrap.ts "$engine" "$sdk" \
  "$sdk.sha256" "$stage" --build-only
replay=docs/evidence/ide-batch-01/replay.sh.txt
bash "$replay" "$completion_profile" "$stage" "$engine" "$cache" completion
bash "$replay" "$completion_profile" "$stage" "$engine" "$cache" startup restore
bash "$replay" "$workbench_profile" "$stage" "$engine" "$cache" workbench
bash "$replay" "$paths_profile" "$stage" "$engine" "$cache" paths
bash "$replay" "$keys_profile" "$stage" "$engine" "$cache" keys
node --experimental-strip-types tools/prove-language.ts "$engine" \
  "$stage/bootstrap" "$proof61"
node --experimental-strip-types tools/prove-language.ts "$engine" \
  "$stage/bootstrap" "$proof62" "$sdk62" 0.1.0-beta.62
```

The final local `bootstrap.ts --build-only` attempt hit its existing
120-second compiler timeout in the Intel VM. The same imported stage and
pins passed the native build worker directly under a 260-second local
process limit. That receipt verified protocol 1 and
`src/generated/Workspace.gd`. The filtered CI job retains its existing
wrapper and limit.

```sh
timeout 260 "$engine" --headless --path "$stage/IDE host" \
  --script "$stage/bootstrap/build-worker.gd" --log-file "$stage/final-build.log" \
  -- src/Workspace.gogo "$stage/host-build.json"
```

The native Counter completion probe leaves a space before the next GGX
attribute, types `hei` through X11, checks the visible completion options,
captures a rendered frame and accepts `height` with Return. After the
Counter trials it adds 30 authored code-only Gogo modules and opens six
additional tabs. Automatic and fallback Ctrl + Space trials are reported
individually. When the automatic result is missing, the reported time
includes the explicit fallback. Engine startup and input-injection delays
are included in the elapsed time reported by the replay. The opt-in journal
also reports actual input-to-options and source-worker stages independently.
All source buffers and profiles belong to disposable proof projects.

## Measured results

[Timing transcript](native-timings.log) · [Rendered GGX completion](completion-height.png) ·
[GTK screenshot](gtk-chooser.png) · [Chooser and SDK transcript](chooser-and-worker.log)

[Workbench replay](workbench.log) · [2D hierarchy](hierarchy-2d.png) ·
[Keyboard in Dark](keyboard-dark.png) · [Keymap replay](keymap.log) · [Source form](new-source-form.png) ·
[Trusted Run and Live View replay](live-view.log) · [Forced-quit recovery](recovery.log)

| Native scenario | Baseline | Candidate |
| --- | --- | --- |
| Counter `hei` to rendered popup, from observed input | 6.61–6.73 s in three trials, including fallback to Ctrl + Space | 3.99 s cold, 0.870–0.871 s in two warm automatic trials |
| 31-file project `hei` to rendered popup | No returned popup within the probe windows in three trials | 6.80 s including fallback on the first trial, 0.863–0.892 s in two warm automatic trials |
| Counter warm source-service stage | Earlier native replay returned an actual worker completion in 2.49 s | 79–94 ms on two warm source-service requests. The native interaction remained substantially longer. |
| Warm offline auto-resume with seven tabs | 9.40 s process to rendered editor and 0.95 s editor to first effect | 10.95 s process to rendered editor and 0.89 s editor to first effect |

Warm completion targets of 200 ms and 350 ms and the proposed two-second
startup target were missed in this environment. The two warm trials per
fixture and single auto-resume trial per revision do not support a general
p95 estimate. Both auto-resume trials accepted input on the first attempt with an editable
buffer at the sampled frame. The measurements show a prompt warm worker reply, with additional
delay in cold initialization and the native interaction path. The baseline
performance replay additionally observed a 304 ms maximum no-preview frame
gap and 299 ms moving-2D maximum frame gap. A comparable final host
CPU/memory and full frame-gap distribution remains open.

The theme's configured Light/Dark text contrast ratios for paper, hover,
selected, disabled and primary roles are respectively 17.58/15.02,
14.75/11.27, 13.96/10.02, 5.21/7.24 and 17.58/15.02. These calculations
cover configured solid color pairs. Visual proof of focus, indicator and
composited states remains an owner check.

## Acceptance

| Issue | Native scenarios and remaining review |
| --- | --- |
| [#56 responsiveness](https://github.com/papercraftgames/estragon-ide/issues/56) | **PASS** the native GGX Counter and 31-file probes displayed and accepted `height`. **FAIL** the early local-filesystem warm samples remained above the 200/350 ms goals. **UNTESTED** owner Retina timings, representative warm p95 on hardware, and the complete CPU, memory, cancelled requests, sustained typing, save and preview timing matrix. |
| [#58 startup](https://github.com/papercraftgames/estragon-ide/issues/58) | Source restoration starts independently of the exact-tool operation, which continues to gate trusted execution. **PASS** baseline and candidate reopened seven tabs and accepted real input with no project process. **FAIL** the sampled candidate did not improve total launch time. **UNTESTED** broad cold/missing/corrupt/network matrix and owner timing. |
| [#57 logo and geometry](https://github.com/papercraftgames/estragon-ide/issues/57) | The in-app native center container owns logo placement before restoring geometry. **UNTESTED** original Cocoa displaced frame, Retina monitor transitions and installed package visual acceptance. |
| [#64 shared controls](https://github.com/papercraftgames/estragon-ide/issues/64) | **PASS** real compact New Gogo file prompt retained malformed input for correction and created a file on Enter. The candidate supplies role-driven colors and glyphs, grouped menus, read-only header context and project back controls. **UNTESTED** owner Light/Dark/System visual comparison across all states, especially inactive focus, disabled Apply, Grid/List, hover-checked Live View, Run/Restart and compact menu layout. The export glyph choice remains an owner design decision. |
| [#60 panels](https://github.com/papercraftgames/estragon-ide/issues/60) | **PASS** native pointer drags on all three workbench splitters in Code, 2D and 3D, and both Run splitters. The real Designer hierarchy expanded, and five Code double-click cycles restored mixed visibility. **UNTESTED** owner Retina, large/compact transition and persisted pane-dimension matrix. |
| [#69 commands and zoom](https://github.com/papercraftgames/estragon-ide/issues/69) | **PASS** Ctrl + I toggles Outline on X11. Ctrl + Equals and Ctrl + 0 changed native Code metrics while preserving the text and interface scale. **UNTESTED** macOS Cmd + I and Ctrl + Space/IME, Command + Space remaining reserved, high DPI and extended key variant matrix. |
| [#73 context menus](https://github.com/papercraftgames/estragon-ide/issues/73) | **PASS** native pointer and Shift + F10 placement on X11. Pointer anchor and popup both measured (183, 324). With the pointer elsewhere, keyboard anchored to the selected row at (60, 338). Empty tree space does not target a stale row. **UNTESTED** Retina, secondary display, maximized/moved windows, Wayland and complete scale matrix. |
| [#74 chooser](https://github.com/papercraftgames/estragon-ide/issues/74) | **PASS** five GTK portal invocations selected two different folders and cancelled three times, beginning with Cancel. The field, saved profile and effective new-project parent agreed. **BLOCKED** Cocoa callback-loss root cause still requires the installed macOS replay. **UNTESTED** all platform backends, malformed and late callbacks, and full shared-caller matrix. |
| [#75 section resets](https://github.com/papercraftgames/estragon-ide/issues/75) | **PASS** real Paths reset while Dark and offline retained, compared in the saved preferences JSON. Native Keyboard reset restored the default chord and retained the clamped footer position. **UNTESTED** exhaustive native per-section, write-failure, inactive control and compact-reflow matrix. |
| [#82 keyboard](https://github.com/papercraftgames/estragon-ide/issues/82) | **PASS** native Outline and completion rebinds, updated effective labels, new-key dispatch, old-key suppression, a conflict, Escape, persisted JSON, Remove, individual reset and Keyboard-only reset. **UNTESTED** relaunch dispatch and macOS physical input-source combinations. |

The existing IDE-UXR-07 `live`, `crash` and `recovered` modes were replayed
with the same pinned engine and prepared profile. The copied recovery harness
was pointed at the disposable `Design and Run` folder from the completion
probe. The real native Run and Live View retained state, rejected invalid and
stale candidates, restarted and reaped the owned child. The forced-quit
replay recovered the latest buffer without overwriting authored source.

## Findings and owner verification

- Merged main starts a fresh Godot process for each source request and
  reads the tree and SDK ZIP on the UI thread. The candidate retains a
  source-only process, stages changed buffers by digest and checks disk
  snapshots on worker threads. It keeps the owned synchronous recovery
  journal. The worker rebuilds SDK completion state when its dependency
  digest changes. The language service design follows documented use of
  versioned text snapshots and native-safe threading.
  [Language Server Protocol](https://microsoft.github.io/language-server-protocol/) ·
  [Godot thread-safe APIs](https://docs.godotengine.org/en/4.7/tutorials/performance/thread_safe_apis.html)
- Open a disposable Counter and a larger Gogo project in the owner-built
  macOS candidate from this exact branch. Run the compatibility-approved
  project engine and the Forward+ IDE host with default drivers. Enable
  `ESTRAGON_IDE_PROFILE=1` and `ESTRAGON_IDE_WINDOW_DIAGNOSTICS=1`. Compare
  the elapsed times in `performance-<pid>.jsonl` in the Godot user-data
  folder with a screen recording of typing, caret and scroll movement,
  completion, tab changes and Return acceptance. Try a cold launch, a warm
  auto-resume, active/covered/closed Preview, and a missing- or corrupt-tool
  case using only copies. Force-quit after rapid input in the disposable
  project and confirm the recovered text and original source.
- Record opening from fresh preferences, saved windowed and saved maximized
  geometry. Include the native boot frame until the active document accepts
  input. Repeat after moving screens or changing scale. Check that native
  maximize and normal-frame restore work. Repeat Code/2D/3D splitters, Run
  splitters, mixed pane visibility and five Code double-click cycles.
- In normal, narrow and 200% windows, compare pointer and Shift + F10
  context menus near top/bottom Explorer rows with the pointer parked away.
  Verify menu navigation and safe row targeting. Use native Light, Dark and
  System to inspect toolbar rest/hover/pressed/focused/disabled states,
  selected Grid/List and Live View, popup accelerator alignment, the source
  dialogs and repeated project-tools Back actions.
- In Preferences, select valid folder A and B with the native chooser,
  including selecting a row and using the current directory where supported.
  Repeat at least five times and alternate Cancel. Check the field and JSON,
  relaunch, and compare Remember last project location both ways. The
  journal records invocation, terminal receipt and queued focus restoration
  without recording filesystem paths. Check each section's reset with other
  sections set to nondefaults, including offline mode, and compare scroll,
  focus and persisted JSON. The folder field uses the saved preference or the
  existing remembered/system fallback.
- Rebind Toggle Outline and Complete code, exercise those keys from the
  editor and related panes, then test Remove, Escape, conflict, individual
  reset, Keyboard reset and relaunch. Ctrl + Space is a physical Control
  binding, and the OS may reserve it for input-source switching.
  [Apple keyboard shortcuts](https://support.apple.com/en-sg/102650) ·
  [Godot PopupMenu](https://docs.godotengine.org/en/4.7/classes/class_popupmenu.html)
