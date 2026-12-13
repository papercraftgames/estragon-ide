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

**Accepted through the owner merge of [IDE-02 #10](https://github.com/papercraftgames/estragon-ide/pull/10).**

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

The original IDE-02 toolchain change showed the old and candidate toolchains
and required execution trust. [ADR 0042](#adr-0042--exact-toolchain-activation)
supersedes that policy. The manager refused the change while it owned a
running worker or game. During a change it retains the old addon, Godot cache, lockfile
and generated outputs. It validates the candidate in the real project using
the unchanged worker protocol before replacing the manifest. Failure restores
the previous managed files. If recovery fails or the host is killed during
publication, the project transaction directory can contain backups and blocks
another operation for inspection. This proof has one compatible released SDK,
so replacement and rollback were exercised with the same beta through
different acquisition routes. Cross-version upgrades remain unverified.

## ADR 0003 · Authored documents and detached language analysis

**Accepted through the owner merge of [IDE-03 #12](https://github.com/papercraftgames/estragon-ide/pull/12).**

Schema 2 keeps its existing toolchain lock. The entry can name any managed
Gogo file under `src` and is checked against the upstream source inventory
during Build. The workspace checks the entire authored inventory and hashes
all sources before and after a build. Generated files remain beside their
sources under `generated`. The launcher path stays stable. A failed worker,
entry validation, or stale receipt restores the previous generated bytes.
The build service retires stale outputs as part of its transaction.

The native CodeEdit projects one active document from a shared document
service. Recovery drafts live in IDE user data and contain text and the
last known disk digest. Save checks that digest before publishing. Moving
or removing a file is refused while a likely reference or unsaved draft
exists. Cross-folder moves with possible relative imports are refused.
Deletion keeps a recovery copy. Builds require clean buffers.

Syntax feedback reuses the released parser. Highlighting uses the upstream
tolerant lexical context in a runtime SyntaxHighlighter. Formatting uses
the released formatter and native patch adapter. Target completion and
import or definition proposals run on the locked engine and SDK in a
source-only mirror. The mirror contains authored text, vetted class index
metadata when available, and the verified addon. No authored scripts,
autoloads, project configuration or generated application code are loaded
for inspection. The reply identifies protocol, SDK, engine and capabilities.
Target native semantic validation and source-mapped diagnostics still come
from the trusted Build worker.

The proof supports the reviewed beta.61 pair. The runtime adapter leaves
stock ScriptEditor, EditorSettings, native editor-only highlighting and
Live View to their separate integrations. Completion follows the upstream
source-mode bounds. Native GDScript analysis is authoritative at Build.

## ADR 0004 · Project build and process ownership

**Accepted for Build and Run through the owner merge of [IDE-04 #14](https://github.com/papercraftgames/estragon-ide/pull/14).**

Explicit Build, Run and Restart save known buffers and refuse outstanding
conflicts or recovery drafts. The IDE runs the installed SDK's build worker
under the selected project and locked engine. The request identity, selected
entry and source hashes bind the receipt to the attempt. The IDE checks its
source snapshot and the actual generated bytes against the receipt before
launch. A failed or superseded build restores the previous generated output.

An operation lock serializes source writes, build publication and SDK changes.
A separate run marker permits source editing and saving during a game and
prevents a second workspace from publishing or switching toolchains under
that game. On the supported Linux pair, the marker ties the owned PID to its
boot ID and process start time. A later serialized build can remove a dead
marker. Only locally spawned handles are used to signal child processes. An
abrupt IDE exit can leave an operation lock for manual inspection.

Godot creates an independent Linux process session for each child. The IDE
stops the directly owned Godot PID. Processes that trusted project code
chooses to spawn have their own lifecycle. Nonblocking stdout and stderr
capture has a bounded rolling tail. The generated project settings disable
Godot's additional desktop file log. A trusted Build can refresh the exact
previous generated template. The timer runs while a child is owned
and stops when the child is collected. Run diagnostics use the launch
receipt to verify the Estragon map against the accepted generated and
authored bytes. Native logs commonly supply a line only. Navigation points
to the authored range when known and labels missing mappings explicitly.

**Beta.61 supports Restart.** Beta.61's build
service can collect compiler-owned contracts and render fingerprints.
The released editor code keeps dependency barriers, the detached render
fragment emitter and staging orchestration behind an `EditorDebuggerPlugin`.
The released runtime receiver registers through `EngineDebugger` and its
apply entry is private. The standalone IDE uses a single fresh build on
Restart. Saving during Run leaves the running revision in place. Restart
saves first, stops the old game, and launches only after fresh validation.
Ordinary restart begins a new game state.

ADR 0005 records the separate retained Run capability available on beta.62.
Designer Preview reuses the native worker and starts from a fresh build as
described in ADR 0006. The pinned worker and engine cover initial Preview
on beta.61 and beta.62.
[Follow-up #13](https://github.com/papercraftgames/estragon-ide/issues/13) ·
[Upstream HOT-01](https://github.com/papercraftgames/Estragon/issues/259) ·
[Released editor adapter](https://github.com/papercraftgames/Estragon/blob/v0.1.0-beta.61/addons/estragon/editor/live_view.gd) ·
[Released runtime receiver](https://github.com/papercraftgames/Estragon/blob/v0.1.0-beta.61/addons/estragon/runtime/composition/live_view.gd)

## ADR 0005 · SDK-owned Live View in the IDE

**Accepted through the owner merge of [IDE-04B #15](https://github.com/papercraftgames/estragon-ide/pull/15).**

The host stays on beta.61. An explicitly selected beta.62 project uses the
released SDK from `a3279f9bd2d8578939830414bacdae31e9eeca56` and the
existing pinned Linux Godot 4.7.0 binary. Beta.61 targets keep the ordinary
worker. The verified toolchain cache and schema 2 project lock stay in use.

Live View defaults off when opening a project. A trusted opted-in Run owns
the application game and one persistent worker in the target project. The
worker owns the released `live_workspace.gd` instance from the validated
launch baseline through each candidate. A generated development-only
SceneTree bootstrap connects the SDK receiver before loading the same native
launch scene. Both peers negotiate the released protocol and size limits.
The stock editor plugin stays disabled.

The IDE binds an ephemeral loopback port and authenticates the worker and
game independently with per-process credentials. Framing bounds Variant
messages before decoding with objects disabled. The bridge relays the SDK
packet and acknowledgement, while private build receipts carry source
hashes, generated identities and mapped diagnostics. SDK reports and
fragment planning stay inside the target worker. Local transport grants no
security isolation from native project code running as the user.

Save schedules one candidate for the latest successful write. The operation
lock protects the source snapshot, native validation and staging through
the matched game acknowledgement. Typing can continue during publication
and explicit Save requests are queued. Stale or failed builds restore the
previous generated bytes. SDK rejection and deferral remain distinct from
a confirmed native commit. A stale undelivered packet can retire the live
connection after the game stops accepting it, preserving the running view
until Restart. A worker or game disconnect closes its partner and removes
owned staging after the game exits. A forced host crash can leave recovery
state for inspection as documented in ADR 0004.

The runtime side verifies artifacts and commits through Estragon. The IDE
uses the SDK outcome to report restart requirements, failure or application.
First-draw observations correlate with the same SDK serial. There is no
automatic filesystem watch or compile while idle. Owned process and
connection observers run during an opted-in game session.
[Released API](https://github.com/papercraftgames/Estragon/blob/v0.1.0-beta.62/docs/LIVE_VIEW_SDK.md)

## ADR 0006 · Source outline and native Preview

**Accepted through the owner merge of [IDE-05 #16](https://github.com/papercraftgames/estragon-ide/pull/16).**

The released GGX parser supplies tag, attribute and expression ranges for
the active CodeEdit buffer. Its lexer supplies declaration locations. The
IDE derives a transient outline from those ranges. Open the designer
without running or loading project scripts. ClassDB and the shipped host
SDK supply writable metadata for native nodes and recognizable SDK aliases.
The editor accepts quoted strings, booleans, finite numbers, hex colors,
Vector2 and Vector3 literals and supported SDK Length values. It applies
bounded patches inside one native undo operation. GGX expressions, spreads,
custom component properties, layouts and arbitrary function bodies are
read-only in the inspector. The trusted build provides native semantic
validation.

A trusted Preview starts with the same save, source digest, native build,
artifact receipt, run marker and owned PID as Run. It launches a separate
window with a native SubViewport for camera and input controls. Refresh
opens a fresh preview from the saved build. The released runtime mounts
the normal generated entry; the development adapter adds view navigation,
selection and translation handles. There is one owned Run or Preview per
workspace. The stock plugin stays disabled.

The host gives the preview a bounded index of literal GGX IDs in the
accepted source revision. The adapter reads the pinned SDK's published ID
members and internal mounted records to find current native instances and
detect repeated IDs, without changing the SDK or reconciling another scene.
Authenticated local messages carry ID sites, ambiguity counts and bounded
translation requests. The IDE makes source edits only against the matching
buffer and disk digest. Repeat instances, unmanaged nodes and stale or
absent sites cannot produce a handle edit. The text buffer and project lock
stay authoritative. This use of the mounted record shape needs review when
adding another SDK pin.

## ADR 0007 · Native assets, project settings and Linux distribution

**Accepted after the owner merged IDE-06 in [#17](https://github.com/papercraftgames/estragon-ide/pull/17).**

The asset browser reads filenames, native import sidecars and imported
artifact status on the active Assets tab. The explicit Copy action uses a
private project stage and a same-filesystem, no-clobber publish. Native
import runs under the locked Godot executable after trust. Normal project
settings live in the optional schema 2 settings record. Trusted generation
updates the managed name, viewport, renderer and `ide_action` fields
while preserving other settings. The generated launcher remains fixed.

The exact official Linux editor ZIP and template TPZ can be acquired over
HTTPS or from local files. The independent native cache checks archive and
extracted executable hashes against the reviewed 4.7-stable versions.
Templates install separately from the editor and from each project's
Estragon SDK. Downloads stream into a private stage.

Export acquires the project lock, imports assets, validates a fresh
Gogo build, and runs the native Linux CLI using a temporary generated
preset. A separate native check opens the staged PCK to verify the entry,
compiled scripts and assets. It checks the exclusions for authoring and
SDK tools. The IDE checks the project revision again before publishing the
reserved output directory. A failed or cancelled operation removes its
own temporary preset and output stage.

The contributor package uses the official release template to export the
host with its own beta.61 SDK. The portable archive contains the native
runtime, external target-worker payload and upstream notices. Project
engine and templates are acquired independently. Product license and
distribution policy require owner approval.

## ADR 0008 · Pinned Linux release review

**Accepted after the owner merged IDE-07 in [#18](https://github.com/papercraftgames/estragon-ide/pull/18).**

The review target is the native Linux x86-64 portable host running its
beta.61 SDK. Project locks select the known beta.61 or beta.62 SDK with
official Godot 4.7.0. Export verifies the staged pack's runtime and
excludes the SDK editor, compiler and development directories. On X11,
option menus use native popups to avoid the embedded popup parent-focus
lifecycle. The language mirror updates changed authored files, remains
project-scoped and stops its active worker when leaving the Editor.

Versioned release packages come from a clean checkout at a tag on
reviewed main. Package and publish operations are separate. The operator
verifies the upstream tag, provenance, checksum and approved notes before
publication. Release authorization, Windows, macOS, product licensing and
the independently updateable compatibility catalog remain separate owner
decisions.

## ADR 0009 · Owner-triggered portable distribution

**Accepted after the owner merged IDE-DIST-01 in [#20](https://github.com/papercraftgames/estragon-ide/pull/20).**

The owner publishes a GitHub Release for an exact reviewed main tag.
A read-only Linux job assembles the native Linux x86-64, Windows x86-64
and macOS Universal 2 packages. A separate job attaches only a verified,
complete package set, checksums and provenance to the existing release.
The native smoke check is Linux-only and shares verified immutable
dependencies with the release job. Release packaging inspects binary
formats and package contents.

The Windows helper uses Win32 same-volume file publication for the
existing Godot transaction paths. The macOS app includes the bootstrap
inside the resource seal created by Godot's built-in ad-hoc signer.
Windows and macOS are experimental at runtime. Managed project export
remains available on Linux. The owner published beta.1. Product licensing
and any additional platform certification remain owner decisions.

## ADR 0010 · Native desktop scale and window state

**Accepted after the owner merged IDE-UX-01 in [#22](https://github.com/papercraftgames/estragon-ide/pull/22).**

A Gogo window controller applies a single content transform to the IDE root.
The backend determines its base scale. Cocoa reports unified coordinates in
units of the startup maximum backing scale. Win32 supplies effective monitor
DPI, which is divided by 96. Wayland supplies the main surface's fractional
scale. X11 uses a 1.0 baseline. Manual zoom is stored independently. The IDE
coalesces geometry, DPI and focus notifications and sizes its layout in logical
units. On constrained work areas, the workspace and Tools scroll. Embedded
file and confirmation dialogs reduce their own scale only when their native
minimum would push controls outside the visible canvas.

Persist windowed client bounds and the coordinate scale used to save them,
plus the maximized state. Clamp the restored frame to the selected work area,
fall back to a centered default for missing displays or invalid bounds and
use native maximize and restore. Positioning on Wayland remains compositor
controlled. Diagnostic frame bounds describe the native rect, with shadows
and tiling presentation handled by the OS. [Proof and source analysis](evidence/ide-ux-01/README.md)

## ADR 0011 · Estragon Tree application icon

**Accepted after the owner merged IDE-BRAND-01 in [#24](https://github.com/papercraftgames/estragon-ide/pull/24).**

The app mark uses the original upstream Tree vector on a white backing
with transparent corners. The contributor generator produces the PNG set,
ICO and ICNS. Bootstrap adds the raw 256 px PNG to the host-only Godot
project settings. The portable Linux package also ships the PNG for desktop
integration. Managed projects continue to use their own configuration.

The pinned unsigned Windows template has six existing GODOT_ICON leaf
slots. The Linux packager replaces their image bytes and the matching
group entries in place. It preserves the surrounding resource directory,
version, manifest and section geometry. Godot's macOS exporter consumes the
ICNS before ad-hoc signing both Universal 2 slices. The existing archive
pipeline verifies the packaged PNG, PE frames, ICNS, Info.plist and resource
seal. [Asset source and regeneration](ICONS.md) ·
[Package evidence](evidence/ide-brand-01/README.md)

## ADR 0012 · Selected folders and atomic project publication

**Proposed for IDE-PROJ-01 owner review.**

The manager tracks the candidate separately from the active lock. Actions
that operate on a project use the already-opened root. Explicit Create
records the chosen destination, its creation mode, the display name and
the template. The SDK and editor retain their existing reviewed pins.

For an existing empty POSIX directory, Create claims the operation with a
unique empty marker. The marker catches a replaced destination and exposes
intervening files, including hidden files. SDK acquisition and staging
finish before the marker is removed and the sibling stage is published
through one native rename. POSIX refuses replacement of a populated
directory. Failed or cancelled operations remove only their own marker
and stage. A moved directory may retain the marker. Successful publication
uses the same path and preserves POSIX mode bits. Folder identity, custom
ACLs and extended metadata are outside that guarantee.

The Windows helper supports native publication to an unused name.
Windows requires the new-subfolder path because the helper cannot
atomically replace an existing directory. Native Windows and macOS
operation await owner verification. [Proof](evidence/ide-proj-01/README.md)

## ADR 0013 · macOS bundle build identity and Dock icon

**Merged in PR #29. Verified at a fresh Applications path on Intel Retina.**

Keep the existing bundle identifier. Use the numeric tag version as the
short version and the packaged commit's first-parent count as the
numeric macOS build version. Releases built from successive reviewed
commits have distinct build numbers. Packaging the same commit again
gives the same number. The exact release tag and commit remain in
provenance. The release workflow already fetches full history.

Use the existing pixel data for the explicit Retina ICNS slots. At
macOS startup the packaged IDE applies that signed ICNS through Godot's
native icon API, which sets the running Cocoa application icon. Verify
the icon structure, metadata and both signatures after export. The
owner verified the running Dock icon on Intel Retina. Released beta.4
reproduced the previous icon on the inactive Dock tile. AppKit resolves
the Tree from the installed app and a fresh extraction while the IDE
is quit. The owner and Dock captures verified the original Tree
before launch, while running and after quit at a new Applications path.
[Beta.4 icon follow-up](evidence/ide-mac-01/README.md#released-beta4-permanent-icon)

The owner confirmed that a fresh copy of the exact beta.4 archive
showed the Tree at a new path. Native exports with the prebuilt
ICNS and the Godot-generated ICNS also showed the Tree. The
available remedy targets the affected installation path.
[IDE-MAC-01 evidence](evidence/ide-mac-01/README.md)

## ADR 0014 · macOS IDE host renderer

**Merged in PR #29 and verified on Intel Retina.**

Use Forward+ for the macOS IDE host with Godot's default driver
selection. The owner-operated Forward+ diagnostic filled the usable
area on Intel Retina and retained native maximize, restore and drag
behavior. Its first launch took about 59 seconds, with Vulkan pipeline
compilation visible in a process sample. Relaunch took about eight
seconds. The owner accepted the first-launch tradeoff.

The release packager reuses the compiled Gogo output in a clean host
import stage for macOS. Linux and Windows package the Compatibility
host. Managed projects, games, workers and previews retain their own
existing renderer settings. Intel Vulkan was exercised in the
diagnostic. The owner confirmed the released window coverage.
Apple Silicon runtime verification remains open.
[Owner decision](https://github.com/papercraftgames/estragon-ide/issues/28#owner-implementation-decision--december-8-2026) ·
[Renderer evidence](evidence/ide-mac-01/window-isolation/README.md#forward-ide-trial)

## ADR 0015 · Native IDE theme, pickers and local session state

**Accepted in [PR #38](https://github.com/papercraftgames/estragon-ide/pull/38).** The approved
[design snapshot](design/approved-ux/README.md) is the source for the
monochrome and semantic palette, proportions, icon linework and horizontal
logos. The app uses a host-local Godot Theme with system sans and monospace
fonts, and retains the desktop controller as the single HiDPI multiplier.
The early engine boot image is a PNG raster of the approved black SVG.
Godot's boot image is static. The following native startup screen uses
the loaded Light, Dark or System preference. The engine probe reports back
asynchronously before startup resumes an eligible project, and HTTPS
catalog and IDE release checks run independently of startup readiness.

Use DisplayServer's native dialog API with the visible native ancestor as
parent, and return keyboard focus to a surviving opener. A cancel leaves
candidate fields and project data intact. A selection fills candidate
fields. The existing explicit Open, Create, Copy, Install and Export paths
own validation and publication. When the backend cannot open a native
dialog, path fields provide the manual route. DisplayServer owns the
system picker and file manager integration. On experimental macOS, the
existing Finder asset copy route is retained.

Global schema 1 stores preferences, geometry and recent/last locations in
`user://preferences.json`. Load the earlier geometry, zoom, offline flag,
engine path and `recent.json` without rewriting the old recents file.
Debounce writes, publish by same-directory atomic replacement and flush
on normal quit. Older drafts and toolchain caches keep their existing
identity and format. Explicit reset preserves recents, installed paths,
geometry and drafts. The last project opens through the source-only
workspace path. Trust, Live View, Run and Preview require a separate action.

Per-project workspace records use a hash of the validated project path in
`user://workspaces`. The schema reserves ordered tabs, active path, a
path-keyed document record for caret, selection and scroll, expanded tree
paths, pane sizes and visibility, workbench mode, inspector state, bottom
tab and references to local drafts. IDE-UXR-04 owns complete capture and
restoration. Existing digest-checked recovery stays in `user://drafts`.
IDE-UXR-02 owns the automatic compatibility policy. Preferences identify
controls awaiting those phases. [Verification](evidence/ide-uxr-01/README.md)

## ADR 0016 · Reviewed project toolchain compatibility

**Accepted in [PR #39](https://github.com/papercraftgames/estragon-ide/pull/39).** Publish a versioned, additive
catalog through owner-reviewed changes to this repository's main branch.
The host ships an offline seed and fetches the canonical HTTPS GitHub
Contents resource using standard TLS validation with redirects disabled.
The client validates the Git blob and known capabilities before
acceptance. A locally authenticated last-good cache retains compatibility
offline. Exact SDK, editor archive and executable hashes govern acceptance
of dependency bytes. An older revision or rewritten identity leaves the
active catalog intact. [Catalog contract](../catalog/README.md)

Resolve new projects by SDK semantic version, with preference for a stable
SDK, then by newest reviewed compatible Godot for the actual platform.
Fall back to the newest eligible beta. Explicit prereleases and exact
overrides remain available. Open and Build use project locks. Switching
requires trust and a staged native build with verified rollback data.
Browsing, verification and acquisition leave execution in the managed
project worker behind the existing trust boundary.

The IDE updates compatibility data independently of its own executable
and SDK. Official project archives stay in the external digest cache.
Export templates remain separate and on demand. Catalog revision 2
contains two SDKs and one approved Godot release per platform. Linux
proof and archive-only platform coverage are recorded in the handoff.
[Issue #11](https://github.com/papercraftgames/estragon-ide/issues/11)

## ADR 0017 · Native project entry and source-only resume

**Accepted in [PR #40](https://github.com/papercraftgames/estragon-ide/pull/40).** Welcome owns project discovery
and recent-project actions. New Project owns destination validation and
exact toolchain selection. Setup displays stages and byte progress from
the shared acquisition service. The existing project transaction reserves
an exact empty folder on POSIX or stages a new child folder for atomic
publication. The editor opens after publication. Cached dependencies
skip the Setup view. Windows creates a new child folder.

Recent entries use canonical project locations and the last successful
open time. Open validates the native folder selection before entering the
editor. Relocating a project replaces its recent entry after successful
validation. Removing a recent entry only updates application preferences.
The last successful template and project parent remain local preferences.

Startup can reopen the last valid locked project using the source
workspace. Maintain Gogo tabs, active file and caret through the
existing local workspace schema. Recovery drafts retain their canonical
path identity. Moving a project preserves the original recovery data at
its former path. IDE-UXR-04 owns full workbench layout, scroll and
selection restoration. Before navigating away from edits or an owned
Run, require confirmation, persist recovery and stop the owned process.
Build, Run and Preview remain separate trust actions.
[Issue #33](https://github.com/papercraftgames/estragon-ide/issues/33)

## ADR 0018 · Native workbench and per-project restoration

**Accepted through the owner merge of [PR #41](https://github.com/papercraftgames/estragon-ide/pull/41).** Keep one native CodeEdit for the
active document. Document and worker services retain ownership of source,
conflicts, completion, format, and build diagnostics. The Outline uses the
existing Gogo lexical context to list authored declarations. The Explorer
uses the managed source inventory and verified read-only paths. Folder
creation and empty-folder changes use the project lock. Moving a folder
with contents requires individual file edits through the existing
dependency checks.

The shared command registry drives menus, shortcuts, and workbench
actions. Native splitters hold logical pane sizes. Compact windows
temporarily hide panes to keep the editor usable. View commands restore
them and resize them from the keyboard. The mode selector opens the
existing source Designer. Runtime preview and execution continue to use
owned native processes and the existing trust prompt.

Extend the optional fields in the existing local workspace schema.
Debounce writes and flush on project change and quit. Save ordered
document tabs, caret, selection and viewport, plus tree expansion,
selection, filter, inspector context, pane geometry, workbench mode,
search and selected bottom tab. Document and layout restoration are
independent. Skipping a category preserves its saved context. Missing
files are skipped and positions clamp to the current source and desktop.
Recovery drafts remain separately journaled. Undo history survives
ordinary edits, layout and appearance changes in the active buffer.
The history resets when the native buffer is replaced.
[Issue #34](https://github.com/papercraftgames/estragon-ide/issues/34)

## ADR 0019 · Embedded native Preview and owned Run session

**Accepted through the owner merge of [PR #47](https://github.com/papercraftgames/estragon-ide/pull/47).** Use the exact project engine
and existing Preview owner to render the selected, validated Gogo view
in a native SubViewport. The project process draws its own scene and
selection overlay. It presents frames to a native TextureRect in the
IDE and receives resized viewport bounds and interactive input over
the existing authenticated loopback channel. Keep a single outstanding
frame and use bounded, lossless RGB data. Use the stock display mode
API to minimize the renderer's main window. If the display backend
cannot initialize the minimized rendering context, report the failure.

The workbench reuses its CodeEdit, parser-backed ranges, command
registry and project session store. Inspector edits, insertions and
sibling moves use the same source buffer and undo. Retain only numeric
view preferences for the authored document. Launching and refreshing
still require explicit trust. Run and Live View use the existing whole
project launcher and SDK protocol. The session view surfaces the real
process, output and lock without restoring runtime state.

Godot's editor uses platform-specific embedding in native C++.
A general native extension would need a reviewed platform bridge or
new exported engine calls. Direct GPU sharing would additionally
require portable external memory and synchronization across different
project and host renderers. The bounded pixel transfer uses stock Godot
and the existing SDK packages. The host uploads decoded RGB bytes after
renderer readback. Runtime evidence currently covers Linux X11.
[Issue #35](https://github.com/papercraftgames/estragon-ide/issues/35) ·
[Native proof](evidence/ide-uxr-05/README.md)

## ADR 0020 · Project-pinned source tool semantics

**Accepted through the owner merge of [PR #48](https://github.com/papercraftgames/estragon-ide/pull/48).** Run completion and import
planning, definition, parser diagnostics, symbols, formatting, and
Designer projection and validation in the source-only mirror. It
contains verified target SDK files and bounded Gogo snapshots, including
open buffers. Reuse the parser-backed Designer adapter with the worker's
SDK and native ClassDB. Project scripts and their generated output stay
outside the analysis mirror. The host's lexer supplies color cues.

Use protocol 2 for source tooling. The host verifies the lock and tool
files, then checks request identity, source identity, operation, digest,
and capabilities. It checks project inventory and open buffer generation
before applying a reply. Edits use the existing CodeEdit undo history.
When tools are absent or a reply is stale, the source remains editable
and target-derived actions wait for verified analysis.

Preview maps IDs in the trusted target process from the validated source
inventory. Native Build and Live View keep their own mapped validation
and trust boundaries. [Issue #42](https://github.com/papercraftgames/estragon-ide/issues/42)

## ADR 0021 · Reviewed catalog refresh and exact-lock recovery

**Accepted through the owner merge of [PR #49](https://github.com/papercraftgames/estragon-ide/pull/49).** Keep a single pending
catalog request. Startup may open the exact project before starting its
canonical check. Exact setup coalesces interrupted requests. Returning
to idle drains the request, temporary failure can schedule one delayed
retry, and explicit cancel or offline mode clears the queue.

Show whether the recommendation comes from a recent successful live
check or the local catalog. Revalidate the selection before setup and
resolve exact pins for the duration of the operation. Separate lock
shape checks from catalog membership. A newly reviewed pair can reopen
the same lock. A hash that conflicts with a reviewed identity is invalid.

Keep canonical HTTPS and immutable identities as the trust boundary.
Store the authenticated catalog in the profile that owns its HMAC key.
Use private stages for shared SDK and engine acquisitions and accept
only a verified winner on a publication race.
[Issue #43](https://github.com/papercraftgames/estragon-ide/issues/43) ·
[Catalog contract](../catalog/README.md)

## ADR 0022 · Per-document native history and recovery

**Accepted through the owner merge of [PR #50](https://github.com/papercraftgames/estragon-ide/pull/50).** Give each open authored
tab one native CodeEdit within the existing workbench. Inactive editors
stay hidden. Closing a tab or changing projects releases its control.
Use the existing 50-tab workspace limit and Godot's 1,024-operation
native undo limit. Documents still owns snapshots, dirty state and
disk identities. A clean disk reload starts a new history. The local
workspace continues to persist layout and positions independently.

Use native complex operations for Designer, completion plus its import,
and formatter application. Regenerate analysis after undo and redo.
Tab activation advances the source generation even when returning to
the same path. Deferred viewport restoration uses that generation.

Journal drafts by process and path. Preserve legacy drafts and recover
an eligible version from an exited session. Retire only the selected
recovery record after verified adoption or explicit resolution. Keep
the disk version and the draft on a conflict. Edit normalized text in
CodeEdit and preserve uniform CRLF on Save.

Serialize cooperating source operations with the existing project lock.
Stage and recheck source identities before publication. Use the
existing Linux hard-link or Windows publication path for unused file
names. A staged move or delete checks the object actually moved.
External writers do not acquire the IDE lock. Native Save still has a
filesystem race between the last identity check and atomic replacement.
[Issue #44](https://github.com/papercraftgames/estragon-ide/issues/44)

## ADR 0023 · Reviewed templates for the locked project engine

**Accepted through the owner merge of [PR #51](https://github.com/papercraftgames/estragon-ide/pull/51).** Project export resolves a
reviewed SDK/editor lock, native target and export profile through
one service. Optional catalog rows identify template capabilities
independently of the embedded host, with official Godot release URLs
derived from the associated editor. The catalog pins both the complete
TPZ and its extracted Linux Debug and Release members.

Acquire on explicit template setup or trusted export. Stage private
bytes, verify the archive digest, bound native extraction using its
directory and the pinned member sizes, then publish both profiles as
one directory. An existing verified installation can win publication.
Preserve a conflicting or unsafe cache for inspection. Recheck the
selected binary immediately before the native export worker uses it.
Require the emitted executable to match that reviewed binary before
publishing the external resource pack and application.
Prepare project exports from saved authored source and keep the lock
when preflight fails. Generate the Godot notices with the project
editor that verifies the exported pack.

Managed project export proof covers Linux x86-64 only. Each new
engine pair requires review before being advertised. Exact-tag IDE
release builds retain their own dependency pins and workflow.
[Issue #45](https://github.com/papercraftgames/estragon-ide/issues/45) ·
[Catalog contract](../catalog/README.md)

## ADR 0024 · Native visual fidelity

**Accepted through the owner merge of [PR #52](https://github.com/papercraftgames/estragon-ide/pull/52).** Use the approved monochrome
tokens in the shared Godot theme. Use high-contrast mode selection,
separate keyboard focus, compact surface variants and one-pixel workbench
rules with a larger native grab target. Keep the native controls and
the existing command and state bindings. Use independent UI and code
size settings and the same theme across normal and compact layouts.

UI comparison uses the immutable design contract with the browser review
bar excluded. Actual startup, acquisition and project execution supply
the states used for evidence. Embedded Designer frames and the owned
native Run window preserve the project's renderer and appearance.
[Issue #46](https://github.com/papercraftgames/estragon-ide/issues/46) ·
[Native gallery](evidence/ide-uxr-ff05/README.md)

## ADR 0025 · Native project tools

**Accepted through the owner merge of [PR #53](https://github.com/papercraftgames/estragon-ide/pull/53).** Route directly from the workbench
to native Assets, Project Settings and Export controls and keep the editor
in memory. Assets use the managed source and media inventories, native
file selection, serialized folder creation and copies that protect existing
files. Grid thumbnails decode supported raster images from project files.
Other file types use neutral glyphs. macOS native file copying stays
disabled until owner platform verification.

Project Settings commit the managed fields in one atomic lock revision
after checking the original lock and authored entry. The next trusted
operation materializes settings in `project.godot` through the existing
generator and preserves other settings. Change versions uses the
installation transaction described in [ADR 0042](#adr-0042--exact-toolchain-activation).

Export resolves the exact locked Linux editor and profile template, then
uses native import, build, pack verification and staged publication. The
local workspace keeps profile destinations and asset view options.
Existing output directories are protected. Project export and portable
IDE packaging use their existing independent paths.
[Issue #36](https://github.com/papercraftgames/estragon-ide/issues/36) ·
[Evidence](evidence/ide-uxr-06/README.md)

## ADR 0026 · Embedded Preview demand and compact layout

**Proposed for IDE-UXR-07 owner review.** Keep native project rendering in
the isolated pinned Preview child and retain one unacknowledged frame.
Update the native viewports when there is room to send a frame. While the
host hides the canvas, keep a low-rate frame heartbeat and resume promptly
when the canvas returns. Limit this work inside the Preview process.

On narrow workbench layouts, keep the central editing or preview area
available by default. Use a minimum native render target and fit the
resulting texture to the available canvas. Map pointer positions and
deltas through the same scale. Pane commands still restore the Explorer
and Inspector or Outline. The regular product Run uses the owned game
window and its own project settings.

Reuse the sanitized class index only when its input bytes, authored paths
and previously written output still match. Keep exact SDK and engine
checks, full source inventory checks and stale-response rejection.
[Issue #37](https://github.com/papercraftgames/estragon-ide/issues/37) ·
[Acceptance evidence](evidence/ide-uxr-07/README.md)

## ADR 0027 · Source readiness and the native command registry

**Proposed in Batch 1.** Restore native geometry before the first live branded
frame. Keep the logo centered in a native overlay while the workbench is
prepared. Open the active source and its draft before exact-tool repair.
Start automatic repair and network work after the first usable draw.
Restore the remaining tabs in small increments. Existing source transactions
still own Save, project mutations and trusted execution.

Keep one bounded source-only analysis process per workbench and exact tool
identity. The host stages bounded authored snapshots in a private mirror.
It validates the archive, engine and source identities off the UI thread.
Request, reply and completion acceptance use the same revision checks.
The persistent worker retains the target SDK's completion model while other
authored inputs remain identical. The model is rebuilt when its dependency
digest or active source changes. The mirror contains verified SDK files and
authored text. Project-generated scripts and user code execution stay outside
this path. Recovery journals still publish synchronously on every edit.
Compose status, source header, Problems and source Outline independently.
Their views subscribe to local bindable values and the shared source
presentation model. Native CodeEdit operations and list payloads stay in
the actual Godot widgets. Retain the startup overlay as a native lifecycle
transition with one visibility owner. Reconcile Designer availability when
its UI is active. [Reactivity evidence](evidence/ide-batch-01/reactivity/README.md)

The shared command registry uses stable IDs and logical keys with explicit
platform modifiers. Native menus show their accelerator column. The workspace
dispatches shortcuts and the Keyboard page stores overrides for the current
host. Native-edit, Explorer-context and editor-zoom bindings with engine
aliases remain fixed. Code font zoom is a session override relative to the
configured Code font size. Editor-only mode is a temporary Code visibility
override. Ordinary workspace persistence stores each panel's chosen dimensions
and visibility. Preference resets use section-owned keys and the existing
atomic profile write. [Batch 1](https://github.com/papercraftgames/estragon-ide/issues/88)

## ADR 0028 · Native search, navigation, and workspace drafts

**Proposed in Batch 2.** Document Find owns its local presentation in an
independent GGX host and uses retained CodeEdit highlighting. Document and
project search share literal matching and UTF-32 code-point coordinates with
the pinned native whole-word boundary semantics. The Explorer and Quick Open
share a bounded Gogo path inventory. Search reads authoritative drafts or
authored disk source in cooperative batches. A navigation or replace action
checks the applicable source and disk revision. The persistent language
worker supplies declarations from the exact SDK's lexical context.

Workspace replacement validates every candidate and stages a recovery
directory under IDE user data. One directory publication makes the whole
group recoverable before live buffers change. Individual native buffers keep
their undo stack. Group revert uses the same revision checks. Ordinary Save
continues to own disk publication and conflict handling. Format and New
Source keep their existing authorities. Refactoring uses an explicit
unavailable state on the current pins. The proposed SDK references and
prepare-rename contract is tracked in
[Estragon #291](https://github.com/papercraftgames/Estragon/issues/291).

The optional Git pane requires explicit local repository inspection. Use
bounded argument-array invocations of system Git with helpers disabled.
Verify the Git metadata and configuration in scope before operating.
Stage and unstage require the reviewed selected path. A local commit uses
the previewed index snapshot and verified branch parent. Repositories with
commit hooks or mandatory signing use the user's Git client for those
operations. A managed ignore file is created only by explicit action and
preserves any existing file. [Batch 2 evidence](evidence/ide-batch-02/README.md)

The beta.63 continuation keeps Refactor in an independent GGX view and
extends the existing persistent language worker with source-query v1.
Apply checks the captured disk inventory, exact toolchain, dirty overlays
and expected source slices before publishing the existing grouped draft
transaction. IDE projects always use the SDK's open-world scope. Catalog
revision 4 adds beta.63. The independent host pin moves to the reviewed
beta.63 release and existing project locks keep their identities.
[Follow-up evidence](evidence/ide-batch-02/beta63/README.md)

The managed application inventory proves which files the IDE can read and
edit. A native Animation assembled from authored Gogo can still bind to a
member through a runtime property path. The released SDK prepared a rename
that left that caller unchanged when the proof supplied closed-world scope.
Keep the worker open-world pending compiler-owned coverage of those callers
or a compiler-enforced application profile that excludes them. Approved F2
and Shift+F12 defaults yield to saved platform shortcuts.
[PR #93 focused review](evidence/ide-batch-02/focused-review/README.md)

## ADR 0029 · Managed execution and isolated native authoring

**Proposed in Batch 3.** Bind explicit execution grants to the local user
profile and the validated canonical directory identity. Check identity again
at execution boundaries. Keep source analysis isolated from execution and
keep the decision independent of the current tool, source revision, and
ordinary editing. Existing locks continue to select the exact reviewed
target SDK and engine. Prepare and snapshot Builds off the workbench
thread under the cooperating project lock. Keep native process ownership,
result validation, restoration and focus on the existing lifecycle.

Select the native Preview adapter mode explicitly. Match native selection
to compiler-owned authored locations when the mounted SDK record provides
provenance. Require a unique mounted occurrence and exact source revision
for handles and Inspector edits. Publish accepted edits with the shared
workspace draft transaction and preserve native undo. The released SDK
leaves some mounted sites without source provenance.

Run Debug owns a fresh loopback listener and verifies a session challenge
and process ID before launch. Pin the source maps to the validated
execution revision. Use the native debugger's pause, step, stack and
read-only variable protocol. Expose target monitor and script capture by
explicit action. Keep the ordinary Run and Live View path separate.
[Batch 3 evidence](evidence/ide-batch-03/README.md)

## ADR 0030 · Managed project configuration and desktop export

**Proposed in Batch 4.** Reuse project toolchain validation, keep the
application catalog and defaults separate, and return secondary surfaces
to their recorded origin. Index config text without loading user
Variants in the host. Store curated overrides and known applied Input
Map records for source-only regeneration. Preserve native records the
IDE does not manage. Require dedicated architecture approval for
autoloads and global services.

The approved runtime package boundary is one local, checksum-locked
Gogo archive with a reviewed license and exact SDK/engine compatibility.
Keep the installed sources read-only, use the same source compiler and
detached language snapshot, and execute only through the owned target
after approval. Preserve addon conflict detection.

Stage desktop exports outside the project preset file, in a private
runtime mirror. Reuse one build receipt for the selected presets, verify
the exact template and resulting native resources, then publish each
successful artifact independently. Persist local nonsecret presets and
keep distribution signing separately gated. [Batch 4 evidence](evidence/ide-batch-04/README.md)

## ADR 0031 · Released source capabilities and shared path delivery

**Proposed in #96.** Advance the independent IDE host and reviewed catalog
to the published beta.64 archive. Project locks remain explicit. The owned
debug Preview negotiates committed provenance with the locked SDK and maps
an occurrence only when its declaring file, revision and UTF-32 range
match verified authored source. Nested and repeated instances have separate
native identities. Source writes continue through the locked Designer
transaction and its supported literal transform constraints. The same
trusted Live View worker can feed the beta.64 project entry Preview.

Managed application rename uses the exact isolated SDK and requires its
witness over the staged authored snapshot, actual project configuration
and canonical generated launcher. The IDE audits the caller inventory
before qualification, Apply and grouped revert. References and lexical
rename remain available within the locked SDK's separate base capability.

A shared Godot filesystem chooser handles macOS folder and multiple-file
selection in the #96 candidate. ADR 0032 supersedes that route after the
owner's native-dialog counterexample.
[Engineering evidence](evidence/ide-final-acceptance/README.md)

## ADR 0032 · System file panels and shared desktop controls

**Implemented in owner-merged PR #99.** Supersede the file chooser decision in ADR 0031. The
shared picker uses Godot's native FileDialog with filesystem access and zero
options. A native capability check and a real parent window are prerequisites
for popup. The stock dialog is kept alive with separate typed signals for
files, folders, multiple selections and cancellation. The terminal signal is
bound to one request and applied after path validation. The parent owns the
native modal panel and the requesting control regains focus on completion.
The owner demonstrated the stock route on the pinned macOS build. The
ordinary project replay extended that result to all modes. This supersedes
the earlier proposal for a separate macOS OSA adapter.

The shared header aligns the suffix using the unmodified wordmark's
letter baseline and the current UI font's descent. Settings and Designer
source history use shared vector icons. Designer buttons and commands
read availability from the active CodeEdit history.
[Desktop QA evidence](evidence/ide-qa-01/README.md)

## ADR 0033 · macOS host renderer review

**Owner approved in #100 after native verification.** Use Vulkan Mobile
for the packaged macOS IDE host with Godot's platform driver selection.
This supersedes the Forward+ host selection in ADR 0014. The signed
stock control reproduced variable Forward+ startup delays with the exact
template. The Mobile candidate drew the workspace in all three launches,
passed Retina maximize and restore, opened and cancelled a native file
sheet, and rendered both live views of the mixed Arcade Preview fixture.
Project renderer, engine and SDK selection continue to follow the
project. The measured startup still exceeds two seconds.
[Measured startup and platform evidence](evidence/ide-final-02/README.md)

## ADR 0034 · Retained workbench controls and restored source tools

Retained native signals are connected once during component setup. GGX
owns the workbench's layout and bound values. The independent transcript
view receives worker output without recomputing the workbench. Project
Settings and Export load on demand through Godot's resource loader.

The restored project's known editor and SDK prepare the isolated language
mirror while the shell mounts. The editor can adopt that mirror for the
same project and tool context. Requests still stage and verify the current
source revision. The cancellable explicit editor selection uses an
eight-second version deadline after checksum verification, based on
the observed first execution of a valid copied editor.
[Revised #100 evidence](evidence/ide-final-03/README.md)

## ADR 0035 · Released resolved GGX completion

**Proposed in #103.** Pin the independent IDE host to the official beta.65
standalone ZIP and add the same reviewed release to the project catalog.
Keep the beta.61–.64 pairs and their capabilities for existing locks.
New projects use the existing recommendation and verified creation flow.
An existing project adopts beta.65 through its explicit toolchain transaction.

The exact-version isolated project worker uses Estragon's shared completion
service over the current source and the staged project context. Beta.65
resolves explicit GGX property targets directly from their dependencies.
Discovery for tag suggestions and ambiguous bare names remains part of the
SDK's contract. Existing source, revision and process checks continue to
govern result display and acceptance. Automatic completion measures its
existing input interval against a monotonic edit deadline so frame timing
cannot dispatch a partial prefix early.
[Release and replay evidence](evidence/ide-perf-103/README.md)

## ADR 0036 · Initial shell, active source and retained optional views

**Proposed in #58.** Mount the native Welcome shell independently of the
editor. A reviewed restored project can start loading the bundled editor
script while the shell mounts. The New Project flow, Preferences,
Toolchains, Run view and inactive editor surfaces mount on demand and
retain their controls. GGX still describes and reconciles their layouts.
Resource loading and file inventory may run off the main thread. Native
scene mutations stay on it.

Restore the active document from its managed lock and existing recovery
state. Publish Explorer batches only for the current workspace and request.
Keep inactive clean source closed until selected. Exact language, build
and runtime authority continue through the independently locked worker.
[Startup trace and native replay](evidence/ide-startup-58/README.md)

## ADR 0037 · Live startup branding and source-backed 3D handles

**Proposed in #106.** The live native startup overlay owns the approved
wordmark. Godot presents the initial background before the scene is ready.
Its one-time boot image cannot follow the saved window's native transition.
The overlay uses the current client viewport and theme. Native window
restoration and deferred workbench mounting continue on their existing paths.

Use the released beta.66 host and keep exact project locks. Project workers
return the SDK's prefix-filtered completion list within a byte budget.
The native popup offers continuation for a list that exceeds that budget.
Continuation and acceptance use the active source, caret and toolchain checks.

Classify a final direct build view as static when local setup precedes it
at the same function-body indentation. Branches and dynamic children still
use runtime provenance without gaining arbitrary source edits. The verified
unique 3D occurrence supplies its parent transform and native defaults.
Dragging temporarily changes the project worker's native node and release
reuses the Designer draft transaction. The existing editor-only layout
override receives native Code and document-tab double-clicks.
[Evidence](evidence/ide-qa-02/README.md)

## ADR 0038 · Released observable component IDs

**Proposed in #108.** The independent IDE host and the reviewed
recommendation for new projects use the published beta.67 SDK. Existing
locks keep their exact SDK and engine until an explicit Change versions
operation. Keep compiler, reconciliation and source-only completion
authority in the released SDK selected by the project's lock.

The SDK publishes the actual mounted node to the declaring component's
nullable typed ID and signals identity changes. Render expressions can
pass that reference directly to a retained behavior component. Native
transform animation does not change ID identity. Changes to ID
declarations or generated signals follow the existing Live View contract
and require a normal Build and Restart.
[Release and native evidence](evidence/ide-sdk-108/README.md)

## ADR 0039 · Authored native settings and project text

**Proposed in #114.** In a managed project, the saved `project.godot` is
the authority for the effective native settings. The manifest remains
the authority for the Gogo entry, toolchain and dependency locks.
Existing portable manifest settings seed recovery when the native file
is absent. Ordinary draft and disk revision checks apply to the native
file. Graphical settings patch the captured native revision, preserve
unrelated records and comments, and stop on a raw draft or external
edit. The managed launcher, configuration version, autoloads, editor
plugins and alternate native settings files remain protected.
Project-wide replacement excludes `project.godot`. Compile, language
and Designer eligibility still follow the managed Gogo source scope.

## ADR 0040 · Native Preview geometry and application identity

**Proposed in #114.** For 2D Preview, use the project process’s native
Window geometry, stretch transform and logical viewport. Stream a
bounded image of that viewport and map input back to its native layout
coordinates. Fit resets the entry’s canvas transform. 3D keeps the
existing Designer camera. Custom system windows and XR are outside the
single-viewport preview.

The project master is `application/config/icon`. A native platform icon
takes precedence for its target, and a preset’s explicit selection
takes precedence for that export. Blank presets inherit. The isolated
export snapshot carries the original effective asset and bounded raster
artwork for native startup. Godot embeds the Windows and macOS icon
resources. Linux artifacts carry the portable PNG. The export stage
keeps originals intact and checks configured artwork before publication.

[Evidence and remaining checks](evidence/ide-batch-05/README.md)

## ADR 0040 · Released beta.68 semantic diagnostics

**Status:** Proposed for owner review in [#116](https://github.com/papercraftgames/estragon-ide/issues/116).

The host, bootstrap, packaging and recommended new-project pair use
the published beta.68 archive with Godot 4.7. Existing project locks
keep their recorded pair until the user activates another verified pair.

Live analysis keeps one SDK diagnostics service in a dedicated instance
of the exact project language worker. Completion, syntax, formatting and
the Designer use the foreground instance. The semantic instance analyzes
the managed authored snapshot and passes the project's recognized global
classes and warning settings. It stages native dependencies as text and
leaves native closure admission and execution safeguards to the SDK. An
edit supersedes the request and signals the SDK's cancellation callback.
Only verified replies for the current project, SDK and authored revision
reach Code and Problems. The SDK's coverage and source precision are
part of the result, including native details without an authored position.
[Released contract](https://github.com/papercraftgames/Estragon/blob/v0.1.0-beta.68/docs/SEMANTIC_DIAGNOSTICS.md)

## ADR 0041 · Workspace brand layout

**Status:** Proposed for owner review in [#118](https://github.com/papercraftgames/estragon-ide/issues/118).

The workspace brand lays out the authentic SVG and its suffix together in
Godot's native container sort pass. The suffix uses the fitted lettering
baseline and the live theme font descent. Native resize, visibility and
child minimum-size changes queue the sort. A theme notification requests
the same sort for appearance changes. The calculation fits child rectangles
without changing their minimum sizes.

The workspace divider uses two local margin variations based on the
existing narrow-workbench breakpoint. Its GGX visibility follows the
workspace title. The [native replay](evidence/ide-header-118/README.md)
records the first drawn frame, geometry, theme transitions and divider
measurements. [Godot Container](https://docs.godotengine.org/en/stable/classes/class_container.html)

## ADR 0042 · Exact toolchain activation

**Status:** Proposed for owner review in [#120](https://github.com/papercraftgames/estragon-ide/issues/120).

Change versions verifies the selected archive, member inventory and
native engine. The installation uses the same project transaction lock
and Run lease checks as explicit execution. A staged SDK replaces the
old addon, and the transaction retires the old Godot cache, compiled
scripts, source maps and launch scene. It keeps UID sidecars for current
sources. The exact manifest is published last. Installation failure
restores staged moves in reverse order. The private stage keeps the
original manifest and stores backups under their project-relative paths.
A failed recovery leaves the transaction directory for inspection and
blocks another managed operation.

Activation requires resolved drafts and managed ownership. It runs
without application trust. The workbench discards old diagnostics and
restarts source analysis from the committed lock. Explicit Build, Run,
Preview and Export continue through the existing trusted project worker
and its generated-file transaction. Each explicit operation validates
the current source independently of the selected toolchain's installation.

[Native activation evidence](evidence/ide-toolchain-120/README.md)

## ADR 0043 · Project SDK catalog registration

**Status:** Merged in #123. The recurring registration procedure is superseded by ADR 0044.

A compatible project SDK release is an append-only catalog change backed by
its published archive, checksum, tagged source inventory and native protocol
evidence. The owner merge publishes the data to the existing canonical HTTPS
endpoint. The installed client validates the catalog and keeps its
authenticated offline cache. New projects follow the eligible recommendation.
Existing project locks change through explicit activation.

Host SDK adoption requires its own review when the IDE needs host-side
features or changes to its worker contracts. The beta.69 project registration
uses the independent beta.68 host and original seed in the published beta.12
client. [Legacy procedure and native evidence](evidence/ide-sdk-catalog-122/README.md)

## ADR 0044 · Publisher-owned project SDK discovery

**Status:** Proposed in [#124](https://github.com/papercraftgames/estragon-ide/issues/124).

SDK publication attaches a versioned descriptor after the ZIP and
checksum. The IDE authenticates the GitHub release metadata and resolves
the exact tag before caching the descriptor identity. It derives native
pairs by matching the declared protocols and exact engine version against
existing adapters and reviewed Godot pins. The publisher does not control
the IDE host SDK or engine and template hashes.

The ten-version index controls the normal picker. Individually authenticated
exact receipts are retained for historical locks and the exact-tag endpoint
recovers a missing receipt online. A normal refresh preserves earlier
verified identities and setup continues to require exact ZIP validation
and explicit project activation. [Evidence](evidence/ide-sdk-discovery-124/README.md)
