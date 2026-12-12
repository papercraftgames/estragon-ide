# Batch 3 visual authoring and execution

[Assignment #90](https://github.com/papercraftgames/estragon-ide/issues/90) ·
Branch `ide-batch-03-native-authoring` ·
Baseline `6c258a4042c7513028efbc091ca4664634dd4d02` (owner merge of PR #93) ·
Implementations `c446a985e7e4067505cf790d993df8587ab3fd28` and
`9725c8e8a9270b7aed2ae0ff4c7d56913202eff9`

The owner approved Preview Listen, Inspector Stage A, verified-literal
transform handles in Stage B, and the separate Run Debug and native profiling
workflow. Run Debug keeps the executing source revision fixed and leaves
Live View off for that run. Existing managed locks and the IDE's SDK and engine
pins retain their identities.

## Executable identity and Build

The local IDE preferences store grants by canonical project path with a
filesystem directory stamp. Linux reads the filesystem device, inode and
available birth timestamp. macOS reads the native device, inode and birth
timestamp. The Windows portable helper reads the volume serial, file
identifier and creation time from a non-reparse directory handle. New
projects also receive a stable managed project ID. Existing projects use
their reviewed lock name and keep their current manifest. Paths containing
links are refused. A copied project at another path or a replaced
directory with a different stamp requires its own grant. A grant does not
authenticate the contents of a directory that remains in place. An ordinary
source edit must not revoke consent. The isolated game runs with the local
user's permissions.

Trust is checked again before a prepared worker, target, or Live View update
starts. A separate toolchain-change confirmation authorizes only that
validation. Preview, Build, Run, asset import and supported export use the
same grant. The Project trust action can revoke it and stops an owned running
session before revoking. The implementation reports an unwritable preference
file and permits a grant scoped to the current IDE process.

Project preparation and capture run under the existing project lock off the
workbench thread. Native editor buffers keep their selection, scroll and
history. The preparation and publication stages keep a source mutation lock
because the compiler still consumes a disk snapshot shared with the current
workspace. Build feedback reflects actual stages and the final result.
A live child can be cancelled through the existing process ownership path.

## Runtime source provenance

Beta.63 retains the compiler-emitted source location for some native leaves.
Preview matches that location to the locked parser's exact authored site
and requires a unique mounted occurrence in the matching revision. Existing
explicit IDs still use the SDK's declared owner and mounted node identity.
Transform handles additionally require a static authored literal field,
a supported native parent transform, and the same source revision at commit.

**BLOCKED · #62 unchanged Counter buttons and general nested runtime
provenance.** The exact stock Counter has two rendered Estragon button
records with empty `component_id` and no retained `leaf`. Their authored
locations exist on the emitted Element descriptions, but the released
runtime does not keep that identity on those mounted records. Component
scripts and handlers are outside the retained-leaf optimization. Text, node
names, occurrence order and generated child indices do not prove identity.
Preview offers exact known sites and reports an unavailable selection when
identity cannot be proven. A minimal SDK contract would expose versioned,
read-only declaring source site and mounted occurrence identity for every
committed Gogo/GGX element. It must preserve application IDs and keys and
carry through nested components, reactive reorder and rollback. The IDE
would validate those records against the accepted compiler map and scope.

## Native debugger feasibility

The pinned Godot editor exposes its private native debugger framing over a
loopback socket. The standalone editor-only plugin API requires a running
stock editor and is excluded from the implementation. The IDE launches its
own target and accepts the random challenge and exact process ID before
sending tools commands. The listener closes on authentication. There is no
remote attach or evaluation command in the UI. Variant decoding disables
object instantiation and replies and retained histories are bounded.
The native engine returns the real stack, locals, profiler signatures and
target monitor packets. Authored navigation requires the exact running
source revision. Ambiguous breakpoint lines remain unavailable.
[Godot debugger session](https://docs.godotengine.org/en/stable/classes/class_editordebuggersession.html) ·
[Engine transport at the reviewed pin](https://github.com/godotengine/godot/blob/5b4e0cb0f/core/debugger/remote_debugger_peer.cpp) ·
[Native target monitor contract](https://docs.godotengine.org/en/stable/classes/class_performance.html)

## Local environment

Intel macOS 26.7.3 (25G342), AMD Radeon Pro 5300M, native Cocoa workbench.
Godot `4.7.stable.official.5b4e0cb0f` executable SHA-256
`445c6f95030e2ca767dd921be1e91bd99e50c3703f91d22a22cd31216c93a80f`.
SDK beta.63 ZIP SHA-256
`3a950676949e0e5050657ba801393eff0ced1d628fa382dba389f8a96765ce22`.
SDK beta.62 ZIP SHA-256
`af3b7ea9b2cf4311833a18bb29125212a0e02d8af7beff9f1d8599b5cc995353`.
The synthetic WAV was authored with contributor Node 24.16.0. The native
audio verifier reads Godot's bus meter with CoreAudio. It does not capture
audio or request microphone access. Docker Desktop's engine socket was
unavailable. Owner physical-input and audible verification remain in the
cumulative ledger after Batch 4.

## Scenario ledger

| Issue | Observed result |
| --- | --- |
| [#55](https://github.com/papercraftgames/estragon-ide/issues/55) | **PASS** for first-request cancel, durable approval, subsequent native Build/Run/Preview, copied-project isolation, relaunch without execution, and revocation. [Execution replay](execution-cocoa.log) · [Trust relaunch](trust-resume-cocoa.log). Export and Windows runtime trust were not replayed. |
| [#59](https://github.com/papercraftgames/estragon-ide/issues/59) | **PASS** for stopping the owned ordinary Run and Debug and returning to retained Code. Natural exit, failed termination and all combinations of Live View and Designer mode remain untested in this focused replay. |
| [#76](https://github.com/papercraftgames/estragon-ide/issues/76) | **PASS** for actual Build without launch, retained CodeEdit navigation during preparation, honest terminal feedback, and cancellation before project work followed immediately by a successful Run. The concurrent Cocoa cold sample took 1.68 s from approval to the first observed draw. The injected caret key took 15.6 ms. These are single samples. The first-frame and p95 targets need further verification. [Execution replay](execution-cocoa.log). |
| [#77](https://github.com/papercraftgames/estragon-ide/issues/77) | **PASS** for the imported synthetic WAV through CoreAudio and Preview's native Listen/Mute acknowledgements. Native mixer peaks were −21.4 dB for ordinary playback, −27.5 dB for 2D and −21.4 dB for 3D. Physical listening and unavailable device recovery remain untested. [Audio log](audio-cocoa.log) · [Execution replay](execution-cocoa.log). |
| [#61](https://github.com/papercraftgames/estragon-ide/issues/61) | **PASS** for a real compile rejection in a separate authored source during Refresh. The canvas retained its last frame, the rejected revision never launched, and Go to error opened the mapped Code location. [Replay](designer-cocoa.log) · [Failure screenshot](failed-refresh.png). |
| [#63](https://github.com/papercraftgames/estragon-ide/issues/63) | **PASS** for native mixed 3D and 2D Preview with the unchanged owner Counter source. The real 3D camera responded to zoom. Beta.62 compiled the same source, failed in composition and showed the real runtime error in the IDE. Beta.63 mounted the cube and camera with the unchanged degree values. [Beta.62 trace](mixed-beta62.log) · [Older Preview](older-preview-cocoa.log) · [Beta.63 trace](mixed-beta63.log) · [3D Preview](mixed-3d.png) · [2D Preview](mixed-2d.png). |
| [#62](https://github.com/papercraftgames/estragon-ide/issues/62) | **PASS** for explicit-ID selection and for a retained native ColorRect with no authored ID. The latter click mapped host pixel (108.79, 54.11) to target pixel (99, 127) and exact source offset 382. Selecting its hierarchy row returned the verified site to Preview. **BLOCKED** for general ID-less selection and the stock Counter's buttons. [Leaf click and hierarchy replay](leaf-cocoa.log) · [Zero-ID Counter mounted records](zero-id.log). |
| [#84](https://github.com/papercraftgames/estragon-ide/issues/84) | **PASS** for native Inspector literal edit, reset and undo. Real pointer replay changed only the authored component for free 2D move, resize and rotate and for move, scale and rotate under a rotated, non-uniformly scaled 3D parent. Each gesture took one native undo. Resource values without locked metadata proof are read-only. [Inspector](inspector.png) · [2D handle replay](handles-2d-cocoa.log) · [3D handle replay](handles-3d-cocoa.log) · [2D resize](resize-2d.png) · [3D rotate](rotate-3d.png). |
| [#78](https://github.com/papercraftgames/estragon-ide/issues/78) | **PASS** for a real authored handler breakpoint, local `delta = 7`, stepping into the nested authored model, continue, and owned stop. [Workbench debugger replay](debug-workbench-cocoa.log) · [Pinned transport proof](debug-protocol-cocoa.log). |
| [#79](https://github.com/papercraftgames/estragon-ide/issues/79) | **PASS** for opt-in native target packets and native profiling with a mapped hot function and self/total timings. Within the same target session the fixture reduced the authored loop from 8,000 to 800 iterations and the second capture reported lower self time per call. This was a contended local run. GPU profiling and profiler overhead targets remain untested. [Workload replay](debug-workload-cocoa.log) · [Pinned profiling transport proof](profile-protocol-cocoa.log). |

## Reproduction

Prepare a contributor stage as in the [beta.63 ledger](../ide-batch-02/beta63/README.md)
and place the compiled `DesignSource.gd` next to the worker payload. Copy
the staged preview and debug workers from the repository through the
bootstrap packaging entry point. Use a different app-data name for each
replay and a physical absolute temporary directory ending in `profile`.
Preseed that profile's `cache` with the verified beta.63 ZIP under its
SHA-256. Configure offline IDE preferences. The fixture's parent directory
also contains `owner-mixed.gogo` exactly as authored in [Estragon #289](https://github.com/papercraftgames/Estragon/issues/289),
plus the repository's `Design2D.gogo` and `Design3D.gogo` for the handle
replays. Copy the drivers from their `.gd.txt` files to the temporary
directory with a `.gd` suffix.

```sh
"$engine" --headless --path "$stage/IDE host" --script "$stage/bootstrap/build-worker.gd" \
  -- src/Workspace.gogo "$stage/host-build.json"
ESTRAGON_BATCH3_PROOF="$profile" "$engine" --path "$stage/IDE host" \
  --audio-driver Dummy --script "$driver" -- "$stage/bootstrap" "$engine"
```

The pinned [native host build](host-build-cocoa.log) validated 58 authored
IDE sources for the final implementation.

The inherited Batch 2 completion replay accepted all ten warm completions
on the final host. The one-file median was 151 ms and the maximum was
153 ms. The 31-file median was 185 ms and the maximum was 201.2 ms.
Two 31-file samples exceeded 200 ms while the separate Designer replay
was active. The cold samples took 6.39 s and 5.88 s.
[Warm completion under concurrent native playback](completion-cocoa.log)

The host of the replay uses Dummy to keep its own audio quiet. The
interactive target uses its native driver. For the trust replay, repeat
with the same staged app name and profile and `ESTRAGON_BATCH3_RESUME=1`.
For the handle replays, set `ESTRAGON_BATCH3_MODE` to `2d` or `3d`.
Use separate stages while reproducing comparisons.

For the SDK-only mixed reproduction, extract each exact SDK into a
disposable managed project, use the managed project template and
`gogo.config.json`, and save the owner fixture at `src/Counter.gogo`.
Build with the same build worker using that path as the entry, then run
the pinned editor with `--headless --path "$project" --script mixed-rotation.gd`.
The zero-ID replay follows the same steps with stock `counter/src/Counter.gogo`
and `zero-id.gd`.

For the audio proof, place a synthetic mono 330 Hz, 44.1 kHz RIFF WAV at
`assets/tone.wav` and the proof Gogo source at `src/AudioProof.gogo`.
Run `--headless --path "$project" --import --recovery-mode`, build the
Gogo entry, then execute `"$engine" --path "$project"` with the default
native audio driver. The verifier uses only the target's native bus meters.
