# Native startup and workspace restoration

[Issue #58](https://github.com/papercraftgames/estragon-ide/issues/58) · branch
`ide-startup-58` · owner-merged beta.65 baseline
`96c81070ae30c0ca1ee92c6bbbad931312bc07d0`.

## Startup path

The startup shell shows Welcome or restores the active source workspace.
The restored project can request the editor resource while the shell mounts.
The New Project flow, Preferences, Toolchains and Run view mount when
requested and retain their nodes when hidden. The Code workbench mounts its
Designer controls, Assets, Git and navigation picker on demand. Saved layouts
still restore the selected view. Commands continue routing through the
workspace command table. Godot loads the bundled scripts and Estragon
composes the controls.

Active document restoration uses the exact managed lock and restores its
source, recovery buffer and position first. The Explorer collects a bounded
listing on a native thread. The main thread publishes only the current
project's result and batches large trees across frames. Inactive clean tabs
keep their saved positions and read source when selected. Recovery drafts
keep the existing bounded background restore and are collected before
Save All and Build. The editor keeps the existing exact project worker,
explicit trust and tool-specific readiness. Toolchains checks each unique
editor digest off the main thread and publishes the results through its
existing inventory view.

## Evidence

The staged editor host used Intel macOS 26.7.3, AMD Radeon Pro 5300M,
Vulkan Mobile, and the pinned official editor
`4.7.stable.official.5b4e0cb0f` with binary SHA-256
`445c6f95030e2ca767dd921be1e91bd99e50c3703f91d22a22cd31216c93a80f`.
The host and locked project used published beta.65 ZIP SHA-256
`c52158d467dd0d479ec568314b8c572d4d41dba263fca89cd9941003ff1f224b`.
The exact candidate compiled and validated 68 sources using
`Godot --headless --path "$host" --import --recovery-mode` and
`Godot --headless --path "$host" --script "$bootstrap/build-worker.gd" -- src/Workspace.gogo "$receipt"`.

For the comparison, each side used its own offline profile, the same
31-file project and its exact archive cache, and the same native key
probe. The cached reopen reused the profile from the previous successful
restore. Startup numbers are single matched samples from native process
entry to a drawn, usable surface. Input time starts at the delivered
key. A native Return opened New Project from Welcome. A native
keystroke edited Code after restore, followed by undo.

| Staged native path | Main | Candidate | First delivered input, main → candidate |
| --- | ---: | ---: | ---: |
| Welcome | 6.25 s | 4.68 s | 114 → 152 ms to New Project |
| Initial cached-dependency restore | 6.51 s | 5.65 s | 84 → 59 ms to edited Code |
| Next cached reopen | 6.08 s | 5.15 s | 85 → 56 ms to edited Code |

Welcome mounted 119 nodes, down from 600, and its GGX drain fell from
1,002 ms to 160 ms. Native preflight within those drains fell from 653 ms
to 75 ms. On the cached reopen the mounted count fell from 600 to 256.
Its composition drain fell from 1,188 ms to 575 ms and preflight from
780 ms to 330 ms. The staged scene resource load took 1.39–1.43 s on the
candidate and 2.01–2.09 s on main. The candidate's two restored samples
waited 406–557 ms for the editor script after it had started loading,
mounted it in 222–264 ms, and restored the active source in 7–10 ms.
The background Explorer scan took 14 ms in each restored sample and
published the small tree in 3–4 ms.

The previously measured bare pinned Mobile editor took 2.54 s to reach
script entry on this Intel Mac. That engine control and the staged IDE
timings use different entry points. The original two-second total
remains aspirational. These measurements cover editor-host launches.
[Prior engine and staged-host evidence](../ide-final-03/README.md)

## Stock threaded loader at process exit

The restored candidate logs a single zero-reference ObjectDB warning
on exit. A separate headless probe reproduced zero-reference warnings
with the same bundled `EditorPane.gd` resource using
`load_threaded_request`, status polling and `load_threaded_get`.
Loading that same resource with `ResourceLoader.load` in a fresh
process finished without the warnings. A small synthetic script chain
also exited cleanly. The probe used the stock editor and required no
Workspace scene, project worker, or IDE thread.

A source-level follow-up for Godot should trace LoadToken ownership at
the two normal worker release sites in `ResourceLoader::_run_load_task`
and the token cleanup in `clear_thread_load_tasks`. Those paths call
`unreference()` without acting on a true last-release result.
`load_threaded_get` already deletes the token when its user-side
release is last. Balance the worker and shutdown releases and schedule
last-reference deletion after the task has stopped using its token,
with coverage for nested loads and immediate process exit. The observed
warning and code review identify the lifetime path to test. The exact
allocation still needs engine-side instrumentation. [Godot 4.7 ResourceLoader source](https://github.com/godotengine/godot/blob/5b4e0cb0fd279832bbdd69fed5354d4e5ad26f88/core/io/resource_loader.cpp#L488)

## Focused native checks

- An offline reopen restored the unsaved Counter draft, its caret and
  both tabs in order. An ordinary native key drew the next edit in 54 ms
  while the project tool check was busy. The source edit guard remained
  open.
- A disposable offline project with no cached SDK ZIP and an unavailable
  recorded editor accepted ordinary input in 55 ms. It reported that the
  exact ZIP and checksum were needed, and the target stayed stopped.
- The native workbench mounted Preferences, Toolchains, Quick Open,
  Assets, Git, the 2D Designer and the Run view through the normal command
  or navigation paths. The retained panes survived returning to Code
  and switching secondary surfaces. Build prompted for trust and passed
  with the project stopped. Run launched the owned target and Stop ended it.
  The follow-up EditorPane compile and native Quick Open probe verified
  that a listing published while the picker is open populates its choices.
- A saved 2D workspace reopened in Designer on its active Counter source.
  The locked beta.65 worker returned the current-source GGX property in
  a separate 31-file replay. The first visible completion took 2.43 s.
  All three subsequent suggestions appeared in 151–186 ms and were
  accepted with native Return.
- Exporting a test PCK with the existing all-resources packaging layout
  preserved the loadable Workspace, EditorPane, PreferencesPane,
  ToolchainsPane, RunPane and ProjectToolsPane scripts.

The staged comparisons ran with
`ESTRAGON_IDE_PROFILE=1 Godot --path "$host" --audio-driver Dummy --rendering-method mobile --script /private/tmp/estragon58/measure.gd -- "$bootstrap" "$engine"`.
The input driver injected native macOS events. The replay scripts,
compilation receipts, timing journals, loader probes and package resource
logs are in `/private/tmp/estragon58`. Signed package launch, Windows,
Apple silicon and physical device checks remain optional and were unrun.

After owner merge, recommend closing #58 and the cumulative #37, #31 and
#1 trackers for their implemented scope. Discretionary device and desktop
checks remain in the [owner checklist](../cumulative-owner-acceptance.md).
