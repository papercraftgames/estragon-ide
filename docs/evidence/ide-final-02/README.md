# Final engineering follow-up

[Assignment #100](https://github.com/papercraftgames/estragon-ide/issues/100) · reviewed baseline `17cb5e0f6c184ead60b0a7db3afded59e5efc6c0` (owner-merged PR #99).

The reproduction host is an Intel Retina Mac with macOS 26.7.3 (25G342),
AMD Radeon Pro 5300M, and the pinned official Godot 4.7 editor and templates.
The host uses Estragon beta.64. Project fixtures retain their recorded SDK locks.

| Input | SHA-256 |
| --- | --- |
| Godot editor `4.7.stable.official.5b4e0cb0f`, Universal 2 binary | `445c6f95030e2ca767dd921be1e91bd99e50c3703f91d22a22cd31216c93a80f` |
| Estragon `0.1.0-beta.64` ZIP | `cf54f9e48de81ef0653aac8dce00af5bf2b3bffc0353b3a99aa4e5bf373ff292` |
| Godot `4.7-stable` export TPZ | `9714459dc071907c0f3d5f17d608faf69e7cda21331fc5d39c4503ffa4e99eec` |
| Official macOS template ZIP within the TPZ | `b9b036261c18dac2c6ade52ffb592e3842cb9b76d8c8d0f55bc7b99ac4dfeae0` |

## Default macOS startup (#58)

**The two-second target remains unmet on this Intel host.** The ad-hoc signed PR #99 IDE and a separate
signed stock control used the same official universal release template.
The control has one native Button and no Estragon code. Its project uses
the default Vulkan Forward+ renderer. The Launch Services harness opened
each app via `NSWorkspace.openApplication`. The direct launch invoked the
bundle executable. The test used disposable app-data profiles and retained
the shader caches after each launch. A copied prior baseline profile was
preserved separately. The harness observed WindowServer windows owned by
the launched PID. An initial timeout supplies a lower bound at 42 seconds.

| App and renderer | Launch Services, new profile | Direct launch, reused profile |
| --- | --- | --- |
| PR #99 IDE, default Vulkan Forward+ | No window at 42.03 s | No window at 42.05 s |
| Stock Button, default Vulkan Forward+ | No window at 42.01 s | No window at 42.02 s |
| Stock Button, Vulkan Mobile diagnostic | Unmeasured | Window at 4.01 s |
| Stock Button, OpenGL Compatibility diagnostic | Unmeasured | Window at 2.22 s |
| PR #99 IDE, OpenGL Compatibility diagnostic | Unmeasured | Window at 3.89 s |

The stock reproduction places the observed delay before IDE workspace
initialization. Both samples showed the main thread waiting in startup
and a Metal compiler connection. Direct verbose logs stopped around
different renderer shader/cache work. A later stock Launch Services
run with reused state exposed a window after 11.65 seconds. These are
variable delays. Exact driver attribution and broader incidence remain open.
The template rejected the diagnostic Metal driver flag, listing Vulkan,
OpenGL, ANGLE and dummy. The latest sample files, verbose logs, scratch
project, launch harness and captured windows are retained in
`/private/tmp/ide100` on the test Mac.

For preflight and background timing, use the opt-in
`ESTRAGON_IDE_PROFILE=1` journal in the application data directory. The native
replay records the entry script, actual scene load, attachment, workspace
draw, first input redraw and toolchain readiness separately. The IDE
coalesces its startup Recent projects refresh and avoids an initial focus
refresh while the restored workspace is still being configured. The active
source, draft recovery and exact toolchain setup retain their normal paths.

Each packaged renderer applies to the IDE host. Project locks, renderer
configuration, workers and exports use the project toolchain. The trial
compared Forward+, Mobile and Compatibility on the official template. [Previous renderer decision](../../DECISIONS.md)
[Godot renderer documentation](https://docs.godotengine.org/en/4.7/tutorials/rendering/renderers.html)
[Godot CLI reference](https://docs.godotengine.org/en/4.7/tutorials/editor/command_line_tutorial.html)

### Signed IDE after window creation

Both local Universal 2 packages used the same native source build and
official template. The launch clock began before the native launch call
and ended when the actual workspace frame was reported. The WindowServer
surface was observed separately.

| Profile and launch | Forward+ surface / workspace | Vulkan Mobile surface / workspace |
| --- | --- | --- |
| Fresh app profile, Launch Services | 63.13 / 69.57 s | 21.58 / 27.77 s |
| Reused profile, direct executable | 79.58 / 85.18 s | 17.39 / 21.09 s |
| Warm profile, Launch Services | 3.58 / 8.46 s | 3.49 / 7.19 s |
| Workspace p50 / p95 / max (three launches per renderer) | 69.57 / 85.18 / 85.18 s | 21.09 / 27.77 / 27.77 s |

The clean Mobile sample overlapped local native proof work. These
observations describe the tested runs. Larger samples would establish long-run
percentiles. With Command+O the last signed Mobile launch opened the
real AppKit chooser. Clicking Cancel closed the sheet. Staged Mobile
checks covered Retina maximize and restore plus both embedded views of
Arcade's mixed project. The owner approved selecting Vulkan Mobile as
the macOS package default after these checks. The packager uses the
same method verified in the signed proof. Warm launch still exceeds
the two-second goal. Compatibility diagnostic startup reached the
workspace in 7.68 s on the Forward+ comparison package, and the prior
Intel geometry trial reproduced the Compatibility gap.
[Native timing excerpts](native-replay.log) · [Prior renderer comparison](../ide-mac-01/README.md)

## Copied editor version verification

The installed editor and both valid copies have the same reviewed binary
digest. All three are Universal 2 and passed signature verification. Direct
`--version` on the installed editor took 0.12 seconds. A fresh copy at a
path containing a space and Unicode took 4.94 seconds on its first direct
invocation and 0.08 seconds on the following headless version invocation.
On a separate fresh copy, the exact IDE probe timed out twice. Whole
digest-plus-probe wall times were 3.34 and 3.72 seconds. The same file then
reported the pinned version in 3.93 seconds on its first completed direct
invocation and 0.08 seconds on the next. Its subsequent IDE probe passed in
1.61 seconds, including the digest. The installed editor passed the IDE
probe in 1.44 seconds in that run.

This reproduces the launch delay outside the picker and outside the IDE.
The fresh direct run spent 0.12 seconds of combined process CPU time across
4.94 seconds of wall clock. The specific operating system service
responsible for the wait is undetermined. The version deadline stays at
two seconds after process start. A timeout tells the user to open the
verified editor normally, retry **Locate**, or select an installed copy.
A start failure, nonzero exit, mismatched version and disk checksum
failure have distinct messages. The advanced project form uses the
existing cancellable setup worker to avoid blocking the native UI during
verification and only commits the selection after a successful check.

## Matched desktop staging

Both sides used the pinned Intel Godot editor with the same Compatibility
diagnostic override, Dummy audio, 2× display backing, offline cache and
two retained tabs in the same 31-file fixture. These are editor-host
measurements. Packaged startup is reported separately.

| Signal | Merged baseline p50 / p95 / max | Candidate p50 / p95 / max |
| --- | --- | --- |
| Script entry, seconds | 2.38 / 2.41 / 2.41 | 2.39 / 2.42 / 2.42 |
| Host scene loaded, seconds | 4.46 / 4.55 / 4.55 | 4.45 / 4.47 / 4.47 |
| Restored workspace draw, seconds | 8.49 / 8.50 / 8.50 | 8.36 / 8.46 / 8.46 |
| First delivered edit to draw, seconds | 1.72 / 1.72 / 1.72 | 1.71 / 1.74 / 1.74 |
| Exact toolchain settled, seconds | 11.41 / 11.48 / 11.48 | 11.40 / 11.58 / 11.58 |

There were three observations on each side. Nearest-rank p95 equals the
maximum at that sample count. A representative baseline trace spent 49 ms
on theme creation, 41 ms on manager setup and 37 ms opening the restored
editor. The major measured intervals were the engine before script entry,
host scene load, then nested native composition before the first draw.
The first keystroke reached the dirty buffer while exact toolchain work
settled. The first edit redraw missed the 50 ms goal, and the startup
remained above two seconds.

## Remaining desktop matrix (#66)

The prior Batch 4 artifacts already established all six approved output
formats from Intel macOS and native Intel execution of both macOS
profiles. Keep those exact [artifact digests](../ide-batch-04/export-artifact-sha256.txt)
and [resource, metadata and rollback results](../ide-batch-04/README.md#observed-scenarios).

| Check | Disposition |
| --- | --- |
| Linux x86-64 host exports to Linux and Windows, Debug and Release | **BLOCKED** No local Docker Desktop daemon socket and no existing Linux VM or native Linux desktop available for this run. |
| Standard Linux x86-64 release packaging for Linux, Windows and macOS | **BLOCKED locally** The existing packaging tool requires a Linux x86-64 host. |
| Linux and Windows portable IDE launch and Linux/Windows target execution | **UNTESTED in this batch** No authorized Linux or Windows desktop was available. |
| Apple silicon portable IDE and macOS Debug/Release target execution | **UNTESTED** Intel testing and bundle architecture inspection establish two different checks. |

On an available Linux x86-64 host, build the existing release packages
locally using reviewed dependencies and a new output directory. The pinned
Linux editor executable SHA-256 is
`f85bbc6b15e22416c7d797cd60b63286dd67b9cb13498847056c18520ae55a75`.
Use the same SDK/TPZ digests above and the [reviewed dependency manifest](../../../tools/dist-pins.ts).

```sh
node --experimental-strip-types tools/package-linux.ts \
  "$engine" "$sdk_zip" "$sdk_checksum" "$template_tpz" "$new_output" --all
```

Extract the verified Linux package and open a disposable local source-only
copy of Arcade Preview with a reviewed Linux toolchain. In **Project
settings → Export**, install the reviewed TPZ, create Linux x86-64 and
Windows x86-64 presets for Debug and Release, and export the four presets
together. Verify preserved source revision and project presets, PCK
inventory and notices, clean ELF/PE binaries, and existing-target
collision and cancellation. On each target's own desktop, start the
matching builds and check visible native frame, input/audio and quit.
Repeat launch and input on Apple silicon for both existing universal
project profiles, and check trusted Open, Build and Run in the IDE.
The [release instructions](../../RELEASE.md) cover package checks and
updates alongside an existing install.

## Completion and editing (#56)

Native input typed `hei` into an authored GGX property, observed the
`height` popup, pressed Return and monitored the accepted edit through a
renderer frame. The ordinary sample used an isolated worker retired
before each cold trial, the Compatibility diagnostic on Intel macOS,
and an unchanged beta.63 project lock. All ten warm trials per fixture
returned the correct option and applied it.

| Fixture | Warm popup p50 / p95 / max | Return to edited frame p50 / p95 / max | Cold popup (one observation) |
| --- | --- | --- | --- |
| Counter | 101 / 118 / 118 ms | 30 / 49 / 49 ms | 4.83 s |
| 31 files | 134 / 154 / 154 ms | 30 / 48 / 48 ms | 6.47 s |

The 16-key native bursts drew correctly. Their maximum observed
key-to-frame delays were 30.6 ms for Counter and 30.1 ms for 31 files.
The replay delivered caret events. Its native wheel event yielded no
measured scroll change, so the scroll latency target remains unverified.
The cold targets remain **FAIL**. In the Counter observation, about
1.19 s elapsed between final key and the completion timer, 1.31 s went
to exact tool verification, and worker launch to reply took 2.02 s.
Reply validation and popup presentation took about 21 ms. A minimal
non-GUI script reached its callback in 0.32–0.33 s across three starts.
That isolates the engine's bare boot from the costs of verified file
preparation, worker script initialization and compiler/index work.
The ordinary replay does not separate worker parse and index costs.

A separate headless replay started real background analysis, queued a
completion while its cold preparation was in flight, and checked both
the revision-checked option and worker close. It exercised the exact
supersession branch and isolated it from native input delivery.

| Fixture | Merged baseline p50 / p95 / max | Candidate p50 / p95 / max |
| --- | --- | --- |
| Counter, three per side | 6.13 / 6.19 / 6.19 s | 4.02 / 4.15 / 4.15 s |
| 31 files, three per side | 9.84 / 10.40 / 10.40 s | 8.50 / 9.02 / 9.02 s |

The new path uses the successful exact-tool preparation to launch the one
isolated server with no obsolete request queued. The replacement
completion still stages the latest text and checks the project lock,
engine stamp, SDK digest, source inventory and response revision. The worker receives the replacement completion first. Canonical class
index changes restart that same owned worker. See `supersession-*.log` and
`completion-candidate-replay.log` in the retained test root.

## Native Build feedback (#76)

The original toolbar update composed the root Workbench and its
dependents before any acknowledgement painted. Estragon's pinned
composition profiler counted 13 jobs and 470 preflighted elements in a
1.52 s drain after authorizing a native Build. Most time was in preflight.
The attempted status move with the same synchronous busy transition still
spent 1.42 s in the drain. The final code uses the small existing status
strip for initial feedback, with the busy guard held for command admission.
After the acknowledgement frame, the normal locked Build transition
prepares and saves the latest authored buffers and acquires its snapshot
lock. The stop shortcut can cancel the pending acknowledgement stage.

In the 31-file fixture, Output was collapsed and a non-entry source tab
was active. Trusted pointer and keyboard Build acknowledgement frames
contained the actual `Preparing build…` label in the visible native
status strip. The pointer sample took 76.2 ms from mouse-down, including
the automation's 45 ms hold. The Command+B sample took 44.3 ms from
the delivered shortcut. Their composition drains took 4.3 and 3.8 ms with
one job and three preflighted elements each. Heavy workbench composition
after acknowledgement can still delay subsequent input. These samples
establish the first-frame change separately from a general input p95.

Project → Build was also exercised from the native menu. The actual
status-strip frame followed mouse-down in 99.3 ms, including the 45 ms
hold. The journal measured 24.8–45.5 ms from the start of authorization
across the three routes. The native keyboard Build received 36 arrow
events in the subsequent burst, with seven coalesced caret draws
at 4.0–10.8 ms. Those observations leave the post-acknowledgement
preflight transition, which still took roughly 1.6 s, outside the
safe-input target.

The existing language proof passed on each exact beta.61, beta.62,
beta.63 and beta.64 archive. It checked SDK and engine identity,
native property and signal completion, import planning and Unicode
definition. The supersession replays checked the one owned worker PID
stopped on close. Idle worker memory and the 90-second natural retirement
were unmeasured in this run.

## Local portable candidate

The final local Intel test package is
`/private/tmp/ide100/mobile-package/Estragon-IDE-local-macos-universal.zip`.
Its SHA-256 is
`111335494aa40ec37617d46d5d76ec316110c3612c77efba755d4eff7ec7587e`.
The official editor compiled all 67 source units and exported the
Universal 2 host. The package contains the exact bootstrap SDK, the
Tree icon, native worker files and Estragon MIT notice. The repository's
`tools/verify-host-pack.gd` passed against the packed Vulkan Mobile
setting, startup scene, icon and SDK tooling. `codesign --verify --deep
--strict` passed on the app with both architecture slices.

```sh
archive=/private/tmp/ide100/mobile-package/Estragon-IDE-local-macos-universal.zip
shasum -a 256 "$archive"
review_dir="$(mktemp -d /private/tmp/estragon-100-review.XXXXXX)"
ditto -x -k "$archive" "$review_dir"
app="$review_dir/Estragon-IDE/Estragon IDE 100 Mobile Candidate.app"
codesign --verify --deep --strict "$app"
open "$app"
```

The local proof uses a distinct application name and bundle identifier
to isolate the candidate's profile on this Mac. The canonical Linux
release tool and packaging names remain in the release instructions.

The compiled Gogo source matches commit
`e974518d349136e4693c4b4d4322d07fd56d0f82`. The disposable host's
authored files matched the checkout byte-for-byte after its native build.
The replay commands and raw traces are retained in `/private/tmp/ide100`.

```sh
engine=/Applications/Godot.app/Contents/MacOS/Godot
stage=/private/tmp/ide100/stage-ack
"$engine" --headless --path "$stage/IDE host" --script "$stage/bootstrap/build-worker.gd" \
  -- src/Workspace.gogo /private/tmp/ide100/new-build-receipt.json
node --experimental-strip-types tools/prove-language.ts "$engine" "$stage/bootstrap" \
  /private/tmp/ide100/new-language-proof
```

An offline dependency replay passed with absent and invalid beta.63 ZIPs.
The restored source was editable, the IDE reported the missing verified
ZIP, and project execution stayed stopped. Restoring the reviewed cache
cleared the warning and retained the original lock and authored bytes.

The malformed source Build produced a genuine compiler rejection and
left the project stopped. The original lock digest matched after the
failure. Restoring the source and invoking Build again passed and left
Run stopped. That failure trial also measured one 302 ms caret redraw,
so the safe-input goal remains partial. [Native replay excerpts](native-replay.log)

Arcade Preview opened from a disposable source-only copy and restored
its beta.63 SDK and runtime library offline. Trusted Build and Run
passed, the owned target displayed its native window and Stop returned
to the workbench. The source and lock digests were preserved. Its
project used its recorded Compatibility renderer during the Mobile IDE
diagnostic. The Retina window geometry check reported the same
`(0, 60, 3584, 2180)` rectangle for the usable desktop and maximized
window and restored the exact original frame at 2× backing scale.

The Mobile IDE received and drew the embedded 720 × 460 target
in both views of the same mixed fixture. [2D view](mobile-preview-2d.png)
· [3D view](mobile-preview-3d.png)
