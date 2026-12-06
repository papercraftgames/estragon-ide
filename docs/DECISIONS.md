# Decisions

## ADR 0001 · Source-only launch and project worker

**Proposed for IDE-01 owner review.**

The host and target each own a standard `addons/estragon` installation. The
host is built with the exact beta.61 ZIP and Godot 4.7.0 Linux x86-64 pin.
The target has its own manifest and project path. IDE-01 admits only the
same pinned pair for the target. A later resolver can select an engine binary
and SDK archive by target lock without replacing the running host's SDK.
Neither this proof nor the engine version string certifies another platform.

`estragon.ide.json` schema 1 records `entry`, `sdk` and `engine`.
The companion generated `gogo.config.json` uses Estragon's existing schema
to scope discovery to `src`. The proof accepts the single-root Counter
shape shipped here. The only authored app files are `.gogo`; path-relative
preloads resolve from the emitted script's directory as required by beta.61.
The verified ZIP is installed byte-for-byte with its upstream MIT notice.
Project config, generated GD, maps, UIDs and the launch scene are regenerated
in disposable project directories.

Godot's project entry needs a native loadable scene. The bootstrap provisions
one shared config template and materializes a small SceneTree worker outside
the target. The worker uses `Build.run_build()` and `Build.output_for()` from
the target SDK. On success it obtains the native base from the compiled Script
and writes a deterministic one-node launcher that attaches it. The sidecar is
retained when present or generated from the canonical resource path on cold
build, with a collision check against imported UIDs. The launch artifacts
live under `src/generated`, where Godot can scan and export them.

Cold import invokes the editor-capable executable with `--headless --import
--recovery-mode` so the class cache is populated before the worker validates
the actual target paths. The addon plugin stays disabled. The worker runs
with explicit `--path`, an absolute `--script` path and two user arguments
(entry and report destination). Protocol 1 uses a unique JSON receipt per
attempt carrying upstream diagnostics, mapped source positions, output paths,
artifact digests and build counters. Exit 0 plus a positive receipt is the
launch gate. Native failure and cancellation retain the last valid generated
artifacts. Artifact recovery covers owned worker failures while the host is
alive. An abrupt host shutdown can leave the project lock and may require
inspection or regeneration from the source-only copy.

Opening a project reads its manifest and source presence. Build and Run ask for
trust before project setup and engine processes. The host never loads target
Scripts. Children use separate XDG directories and are created with an argv
array. Godot's native file logger supplies stdout and errors as they reach that
logger. The UI samples logs and process state on a timer while it owns a
child, then stops the timer. Failure before native logging can surface as only
an exit status. Trust grants execution as the current user. Process separation
does not restrict filesystem or network permissions.

Beta.61's build service is callable independently of EditorInterface. The
IDE does not need a new compiler API for this slice. Integration is pinned to
the shipped build service's report/paths. Highlighting and completion still
have stock-editor presentation adapters, and Live View uses EditorDebugger
integration and a running game transport. IDE-03 and IDE-04 should determine
which editor-free entry points are required from upstream based on their own
proofs. There is no upstream code change in IDE-01.

A Linux debug host export using the full resource set rendered with the pinned
templates. Selected-scene export missed required addon preloads, which is
tracked in [Estragon #286](https://github.com/papercraftgames/Estragon/issues/286).
Runtime CLI remains the contributor launch path for IDE-01.
