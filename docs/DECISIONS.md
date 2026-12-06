# Decisions

## ADR 0001 · Source-only launch and project worker

**Accepted through the owner merge of [IDE-01 #9](https://github.com/papercraftgames/estragon-ide/pull/9).**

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
IDE-01 proved the runtime CLI contributor launch path.

## ADR 0002 · Project toolchain selection and transactions

**Proposed for IDE-02 owner review.**

Project schema 2 stores the name and Gogo entry together with the exact SDK
tag, SHA-256, official asset URL, acquisition method, layout and relative byte
inventory. It also records the Godot version, platform and executable digest.
The executable path is a user preference and can be changed to another copy
of the same binary. The host SDK and runtime stay independently pinned. The
only verified project combination is Estragon beta.61 and the official pinned
Linux x86-64 Godot 4.7.0 editor executable. Engine acquisition and distribution
are deferred to IDE-06.

The manager lists published GitHub releases across bounded pages and stores a
last-good catalog. SemVer precedes other explicit tags in the list. A published
release must have both canonical ZIP assets before the online route is offered.
The current compatibility entry identifies a visible prerelease and requires
explicit selection. Drafts and releases outside the known compatibility set
cannot be installed. Public downloads carry no authorization header.

A content-addressed cache under the native OS cache directory stores verified
archives. Offline and local acquisition use the same checks as the public
download route. Archive validation checks the upstream stored ZIP layout,
central and local headers, bounded lengths, member names, ordinary file mode,
required metadata, UID relationships, MIT notice and exact reviewed digest.
Godot's ZIPReader reads the member bytes. The installer creates regular files
in a private stage and checks their hashes before publication. Cached archives
are rechecked against the project lock before trusted builds. Generated config
and the local installed SDK can be restored from the exact cache on a
source-only reopen.

New project creation reserves an absent child directory, prepares a sibling
stage and publishes by rename. Existing directories and addon conflicts are
rejected. Opening reads the manifest without running the engine or changing
the project. The IDE-01 proof manifest is reported as legacy. Preferences and
recent projects live in user data outside the project.

An explicit toolchain change shows the old and candidate toolchains and requires
trust to compile. The manager refuses to start a change while it owns a running
worker or game. During a change it retains the old addon, Godot cache, lockfile
and generated outputs. It validates the candidate in the real project using
the unchanged worker protocol before replacing the manifest. Failure restores
the previous managed files. If recovery fails or the host is killed during
publication, the project transaction directory can contain backups and blocks
another operation for inspection. This proof has one compatible released SDK,
so replacement and rollback were exercised with the same beta through
different acquisition routes. Cross-version upgrades remain unverified.
