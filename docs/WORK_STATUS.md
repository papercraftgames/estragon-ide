# Work status

**IDE-SDK-DISCOVERY-02 · Owner review.** Branch `ide-sdk-discovery-124`
starts at `90a90481ae5154459a0f1fd2555440d5bda8143a`. Implementation
`1ca66660ee35c646007846f305bec4f782effa17` discovers verified publisher
descriptors, limits normal selection to ten versions, and prepares exact
toolchains after a recovered workspace opens. Follow-up
`9c2105d8e1b26ea52f911f9b0ede2c4e918cb6df` resumes diagnostics after cold SDK
hydration.
[Issue #124](https://github.com/papercraftgames/estragon-ide/issues/124) ·
[Evidence](evidence/ide-sdk-discovery-124/README.md) ·
[ADR 0044](DECISIONS.md#adr-0044--publisher-owned-project-sdk-discovery)

**IDE-SDK-CATALOG-01 · Owner-merged PR #123.** Branch `ide-sdk-catalog-122`
starts at `2254af25f1b5b834d17ccf37eb9a3b49bc05a444`.
Commit `63f462a7f7fe3c6e32122dd4eb3410b705594cb5` registers the verified
beta.69 project SDK in catalog revision 10 using the existing contracts.
The published beta.12 client was exercised with a verified local candidate.
Revision 10 now provides the historical fallback for automatic discovery.
[Issue #122](https://github.com/papercraftgames/estragon-ide/issues/122) ·
[Evidence and replay](evidence/ide-sdk-catalog-122/README.md) ·
[ADR 0043](DECISIONS.md#adr-0043--project-sdk-catalog-registration)

**IDE-TOOLCHAIN-01 · Owner-merged PR #121.** Branch `ide-toolchain-120` begins at
`a8750a945c903187c58e63089fea38ad3e87b00c`. Production commit
`8e5f5e422ef9aa4149ea1ebdbf38b7c4972d3cb6` makes Change versions a verified
installation transaction. Live diagnostics follow the committed lock.
`125b26e84acd1331f9287a26d9c4c9eb15666658` keeps analysis scheduled after
a focus refresh while Project Settings is open.
[Issue #120](https://github.com/papercraftgames/estragon-ide/issues/120) ·
[Native evidence](evidence/ide-toolchain-120/README.md) ·
[ADR 0042](DECISIONS.md#adr-0042--exact-toolchain-activation)

**Native startup and restore · In owner review.** Branch `ide-startup-58`
starts from owner-merged PR #104 at
`96c81070ae30c0ca1ee92c6bbbad931312bc07d0`. Launch mounts the initial surface,
prioritizes the active buffer and defers the remaining Explorer work.
On the staged Intel Mac, usable Welcome reached 4.68 s and the next
cached reopen reached 5.15 s. Recommend closing #58 and #37/#31/#1
for their implemented scope after owner merge. [Issue #58](https://github.com/papercraftgames/estragon-ide/issues/58) ·
[Native startup evidence](evidence/ide-startup-58/README.md)

**IDE-PERF · Owner-merged PR #104.** The host and default new-project pair
use released beta.65. Existing project locks retain their exact versions and
capabilities. The 31-file first completion went from 5.76 s to 2.24 s.
[Release verification and native completion](evidence/ide-perf-103/README.md)

**Revised final engineering · Owner-merged PR #102.** The native workbench,
Build transition and verified editor probe are recorded in the
[revised #100 evidence](evidence/ide-final-03/README.md).

**Final engineering baseline · Owner-merged PR #101.**
The [engineering evidence](evidence/ide-final-02/README.md) records startup,
completion, Build feedback, editor verification and the remaining desktop
matrix. The [owner checklist](evidence/cumulative-owner-acceptance.md) tracks
final product acceptance.
[Assignment #100](https://github.com/papercraftgames/estragon-ide/issues/100)

**IDE-QA-01 · Merged by owner in PR #99.** The
[desktop QA evidence](evidence/ide-qa-01/README.md) tracks the four owner
observations and the stock Godot native FileDialog in ADR 0032.
[Assignment #98](https://github.com/papercraftgames/estragon-ide/issues/98)

**IDE Final Engineering Acceptance · Merged by owner in PR #97.** The
[integration evidence](evidence/ide-final-acceptance/README.md) and
[cumulative owner checklist](evidence/cumulative-owner-acceptance.md)
track beta.64 and the outstanding engineering checks.
[Assignment #96](https://github.com/papercraftgames/estragon-ide/issues/96)

**IDE-BATCH-04 · Merged by owner in PR #95.** Project Toolchain, runtime settings and Input Map, integrated Assets, verified runtime library and desktop export were reviewed in one PR. The [Batch 4 evidence](evidence/ide-batch-04/README.md) records the matrix and outstanding [whole-product acceptance](evidence/cumulative-owner-acceptance.md). [Assignment #91](https://github.com/papercraftgames/estragon-ide/issues/91)

**IDE-BATCH-03 · Merged by owner in PR #94.** Branch `ide-batch-03-native-authoring`
starts at merged main `6c258a4042c7513028efbc091ca4664634dd4d02`.
The [Batch 3 ledger](evidence/ide-batch-03/README.md) tracks execution,
native Designer, Inspector, debugger and target profiling evidence. The
released SDK's mounted records leave some ID-less GGX sites unresolved.
Final hands-on acceptance remains after Batch 4.
[Assignment #90](https://github.com/papercraftgames/estragon-ide/issues/90)

**IDE-BATCH-02 · Merged by owner in PR #93.** Branch `ide-batch-02-professional-tools`
starts at merged main `ba2f10fbb37e9ba8aaeb50a0fb9e58c5c5cd46a2`.
The [scenario ledger](evidence/ide-batch-02/README.md) records native editing,
search, navigation, Gogo starters, and local Git verification. The
[beta.63 follow-up](evidence/ide-batch-02/beta63/README.md) adds verified usages
and guarded local rename. The [focused PR #93 review](evidence/ide-batch-02/focused-review/README.md)
adds F2 and Shift+F12 defaults and reproduces the member-rename blocker in a
source-only managed application.
ADR 0028 is proposed. Owner hands-on acceptance remains in the
[cumulative ledger](evidence/cumulative-owner-acceptance.md).
[Assignment #89](https://github.com/papercraftgames/estragon-ide/issues/89)

**IDE-BATCH-01 · Merged by owner in PR #92.** Branch `ide-batch-01-core-experience`
starts at merged main `bacbb7606c92cacfc28b697947863a83e5499a40`.
The [scenario ledger](evidence/ide-batch-01/README.md) and
[PR #92 follow-up](evidence/ide-batch-01/review-follow-up/README.md) record
the Linux and native Intel Retina results, the remaining startup and cold
completion targets, and the Cocoa chooser callback blocker. The
[architectural replay](evidence/ide-batch-01/reactivity/README.md) compares
the declarative component boundaries and the two previous implementations.
Owner hands-on checks are tracked in the
[cumulative ledger](evidence/cumulative-owner-acceptance.md) for after Batch 4.
ADR 0027 remains proposed. [Batch 1](https://github.com/papercraftgames/estragon-ide/issues/88)

**IDE-UXR-07 · Candidate acceptance.** The whole-product review includes
native light and dark captures, a 200% compact workflow, measured Designer
and source tools, and portable package inspection. Linux recovery and
compact GTK picker checks passed, and the complete three-platform package
repeat matched all archive hashes and provenance. Owner visual and manual
macOS acceptance remain open.
[Issue #37](https://github.com/papercraftgames/estragon-ide/issues/37) ·
[Evidence](evidence/ide-uxr-07/README.md) ·
[ADR 0026](DECISIONS.md#adr-0026--embedded-preview-demand-and-compact-layout)

**IDE-UXR-06 · Merged.** The owner merged
[PR #53](https://github.com/papercraftgames/estragon-ide/pull/53) at
`174c582ce4bf762d693dfa5de1d0e03847a4028f`. Assets, Project Settings and
Export are separate native workbench views. The project lock owns settings.
The local workspace remembers asset view options and export destinations.
[Issue #36](https://github.com/papercraftgames/estragon-ide/issues/36) ·
[Evidence](evidence/ide-uxr-06/README.md) ·
[ADR 0025](DECISIONS.md#adr-0025--native-project-tools)

**IDE-UXR-FF05 · Merged.** The owner merged
[PR #52](https://github.com/papercraftgames/estragon-ide/pull/52) at
`c0aa28d561d118da9c8149a75e337acd30a13bf5`. The completed native screens
share the approved monochrome roles, clearer selected and focus states,
compact controls and fine workbench dividers. The visual gallery compares the
immutable references with the merged baseline and the candidate.
[Issue #46](https://github.com/papercraftgames/estragon-ide/issues/46) ·
[Evidence](evidence/ide-uxr-ff05/README.md) ·
[ADR 0024](DECISIONS.md#adr-0024--native-visual-fidelity)

**IDE-UXR-FF04 · Merged.** The owner merged
[PR #51](https://github.com/papercraftgames/estragon-ide/pull/51) at
`d1f61a5fda5daa4a917ab92c4c82035f4d556ed5`. Project export resolves the
locked editor and reviewed Linux Debug or Release template. Verified
templates are acquired on demand and cached by editor and archive digest.
[Issue #45](https://github.com/papercraftgames/estragon-ide/issues/45) ·
[Evidence](evidence/ide-uxr-ff04/README.md) ·
[ADR 0023](DECISIONS.md#adr-0023--reviewed-templates-for-the-locked-project-engine)

**IDE-UXR-FF03 · Merged.** The owner merged
[PR #50](https://github.com/papercraftgames/estragon-ide/pull/50) at
`aa1a2681c573f9a7b4b1e47b522faa170b75c80b`. Open Gogo tabs retain
native undo across Save, tab and mode changes. Separate recovery
journals preserve concurrent edits. The workspace offers explicit
recovery and reload when it detects a newer disk version.
[Issue #44](https://github.com/papercraftgames/estragon-ide/issues/44) ·
[Evidence](evidence/ide-uxr-ff03/README.md) ·
[ADR 0022](DECISIONS.md#adr-0022--per-document-native-history-and-recovery)

**IDE-UXR-FF02 · Merged.** The owner merged [PR #49](https://github.com/papercraftgames/estragon-ide/pull/49)
at `331179ec893ce36b196433fe939e9c292193cf8d`. Online refresh waits for
exact setup and native project execution to finish. New project shows
when it will use the local catalog. A newly reviewed lock can reopen
with its original pins, and concurrent SDK downloads use owned stages.
[Issue #43](https://github.com/papercraftgames/estragon-ide/issues/43) ·
[Evidence](evidence/ide-uxr-ff02/README.md) ·
[ADR 0021](DECISIONS.md#adr-0021--reviewed-catalog-refresh-and-exact-lock-recovery)

**IDE-UXR-FF01 · Merged.** The owner merged [PR #48](https://github.com/papercraftgames/estragon-ide/pull/48)
at `c07fc4b827cddd1a68e8da3517978f85640f0489`. The project lock selects the
source analysis worker and Designer projection. The host applies guarded
edit proposals through CodeEdit. Preview builds its authored ID map in
the target process. The focused Linux replay passed for both reviewed
locks, embedded 2D and 3D Preview, beta.62 Live View, cache recovery and
the validated toolchain switch.
[Issue #42](https://github.com/papercraftgames/estragon-ide/issues/42) ·
[Evidence](evidence/ide-uxr-ff01/README.md) ·
[ADR 0020](DECISIONS.md#adr-0020--project-pinned-source-tool-semantics)

**IDE-UXR-05 · Merged.** The owner merged [PR #47](https://github.com/papercraftgames/estragon-ide/pull/47)
at `213681a82014d915af9f86f49b4b448f47d44199`. The Designer uses the existing
source document and splits for the hierarchy, interactive native 2D/3D
preview, and literal inspector. Run and Live View expose the owned
session and its output in the workbench.
[Issue #35](https://github.com/papercraftgames/estragon-ide/issues/35) ·
[Evidence and handoff](evidence/ide-uxr-05/README.md) ·
[ADR 0019](DECISIONS.md#adr-0019--embedded-native-preview-and-owned-run-session)

**IDE-UXR-04 · Merged.** The owner merged [PR #41](https://github.com/papercraftgames/estragon-ide/pull/41)
at `b0c0c718e5b30d963871885254b25dd7d4b7e929`. The native workbench adds a
searchable Explorer, authored Outline, resizable panes, and Problems,
Output and Tasks views. The shared command registry drives menus and
shortcuts. Local workspace records restore each project's document
positions, pane geometry, tree and search state, and Designer context.
[Issue #34](https://github.com/papercraftgames/estragon-ide/issues/34) ·
[Evidence and handoff](evidence/ide-uxr-04/README.md) ·
[ADR 0018](DECISIONS.md#adr-0018--native-workbench-and-per-project-restoration)

**IDE-UXR-03 · Merged.** The owner merged [PR #40](https://github.com/papercraftgames/estragon-ide/pull/40)
at `742ec1a5ec6468a0b278919d4c3fec7c66d872c8`. Welcome lists searchable
recent projects and opens native folder selection. The dedicated New Project
and Setup views share the existing toolchain and staged publication services.
Startup resumes a valid locked project with Gogo tabs and caret state.
Leaving unsaved edits or an owned Run requires confirmation.
[Issue #33](https://github.com/papercraftgames/estragon-ide/issues/33) ·
[Evidence and handoff](evidence/ide-uxr-03/README.md) ·
[ADR 0017](DECISIONS.md#adr-0017--native-project-entry-and-source-only-resume)

**IDE-UXR-02 · Merged.** The owner merged [PR #39](https://github.com/papercraftgames/estragon-ide/pull/39)
at `ea6161a7aec8440bbadbd1e7a67687f8f73aac14`. New projects resolve a reviewed
exact SDK and Godot pair and acquire missing official dependencies
automatically. Existing projects keep their locks. The standalone host
ships an offline seed and can consume reviewed compatibility updates
without rebuilding. Toolchains and Preferences expose installation state,
policy and provenance. This phase includes two SDKs and a single reviewed
Godot version. The canonical GitHub Contents endpoint serves the merged seed.
[Issue #11](https://github.com/papercraftgames/estragon-ide/issues/11) ·
[Evidence and handoff](evidence/ide-uxr-02/README.md) ·
[ADR 0016](DECISIONS.md#adr-0016--reviewed-project-toolchain-compatibility)

**IDE-UXR-01 · Merged.** The owner merged the native theme, picker, startup
and Preferences work at `bd6fc5d1ca56585ef310f379e2f28f7e6a8469f5`.
Linux verified the portal chooser, startup, preferences migration,
recovery, Build/Run/Stop, export and portable launch. The Windows and
macOS packages passed static inspection.
[PR #38](https://github.com/papercraftgames/estragon-ide/pull/38) ·
[Evidence and handoff](evidence/ide-uxr-01/README.md) ·
[ADR 0015](DECISIONS.md#adr-0015--native-ide-theme-pickers-and-local-session-state)

**IDE-MAC-01 · Released window verified, same-path Dock recovery reproduced.** The candidate packages
explicit Retina representations of the original Tree, gives reviewed
macOS builds distinct build numbers and applies the signed bundle icon
to the running Dock tile. The window diagnostics report viewport
stretch. The owner observed correct maximize on a repeat beta.3 launch,
and logged restore returned to its prior bounds. The installed beta.3
copy maximized correctly and reproduced the missing Dock icon.
The owner confirmed the candidate Dock icon. The candidate window gap
persisted with continuous draw and WindowServer reported a smaller
composed window than AppKit. Follow-up controls reached matching
settled bounds, and the owner saw full maximize in Go Do and the same
IDE candidate. Both reports remain tracked in #28.
The installed beta.3 later reproduced the gap after a Spotlight launch.
During title-bar dragging, the AX size stayed fixed while WindowServer
switched between full and reduced coverage. TextEdit and a 2× stock
Godot control reached matching settled bounds in that session.
The owner then reproduced the gap on a second Finder launch after
reinstalling beta.3. Startup comparisons reproduced it with fresh
preferences through Launch Services. The direct launches measured
full coverage, including with the existing maximized profile.
The standalone stock Godot export reproduced the gap in both
Applications and Downloads. The user-operated Downloads trace
also showed the reduction after switching back to the same window.
Both process-local activation-predicate arms measured full bounds
at startup. The owner's exported Basic Godot Demo filled the usable
area on Vulkan Forward+ and reproduced the gap when launched with
native OpenGL Compatibility in the same bundle. The stock idle
fixture reproduced the gap on native OpenGL and ANGLE over Metal.
Its Vulkan override froze during startup. Basic Godot Demo and a
fresh Mobile/Vulkan IDE diagnostic reached matching maximized and
settled normal bounds. The owner confirmed the Mobile diagnostic's
Dock Tree. A genuine Forward+ IDE diagnostic also cleared the gap.
The first launch took about 22 seconds on Mobile and 59 seconds on
Forward+. Relaunches took about 8 seconds on both. The existing
reviewed Compatibility build reproduced the gap again. The owner
selected Forward+ for the macOS host and accepted the observed
first-launch delay. The packager imports that host separately and
leaves driver selection to Godot. The owner confirmed the gap was gone
and the Tree was present in the running Dock tile. Published beta.4
cleared the gap, but the owner saw the stock Godot icon after quit.
The installed beta.4 bundle and a fresh extraction both resolve the
Tree while inactive through AppKit. The pinned Dock tile points to
the installed bundle. Removing and re-pinning that copy reproduced
the same inactive icon. The owner confirmed that the exact released
beta.4 copy showed the Tree at a new path. Both native macOS export
controls also showed the Tree. The owner verified the same signed
package at `/Applications/Estragon IDE.app` before launch, while
running and after quit. The owner also confirmed native editing,
Build, Run and Preview on that copy. At the original path, changing
only modification times allowed a replacement pin to show the Tree
while closed. The release packager now advances the macOS archive
timestamp for each reviewed build.
ADRs 0013 and 0014 record the packaging decisions.
[Assignment](https://github.com/papercraftgames/estragon-ide/issues/28) ·
[Evidence](evidence/ide-mac-01/README.md) ·
[Window isolation](evidence/ide-mac-01/window-isolation/README.md)

**IDE-PROJ-01 and IDE-UX-02 · Merged.** The owner merged [#27](https://github.com/papercraftgames/estragon-ide/pull/27)
at `fc0aed5410603aa93a3f3b79d35ffbefcafe15e0`. It adds explicit folder
creation, engine verification feedback and the Linux-verified focus
fix. Mac first-run verification remains pending. #28 tracks the
remaining gap.
[Project assignment](https://github.com/papercraftgames/estragon-ide/issues/26) ·
[Focus and macOS gap](https://github.com/papercraftgames/estragon-ide/issues/25) ·
[Project proof](evidence/ide-proj-01/README.md) ·
[Window proof](evidence/ide-ux-02/README.md)

**IDE-BRAND-01 · Accepted.** The owner merged [#24](https://github.com/papercraftgames/estragon-ide/pull/24)
at `45c9b391500f3cfab49095c7ca0fcf379ecae28c`. ADR 0011 records the verified
packaging and native Linux icon. Windows shell appearance remains untested.
[Icon evidence](evidence/ide-brand-01/README.md) ·
[Merged-main CI](https://github.com/papercraftgames/estragon-ide/actions/runs/48004134675)

**IDE-UX-01 · Accepted.** The owner merged [#22](https://github.com/papercraftgames/estragon-ide/pull/22)
at `41b836fbc488b37b3620998855f8aeb653b1f591`. ADR 0010 applies to the
verified X11 scale and geometry workflow. Candidate macOS and Windows
runtime remain untested.
[Desktop window evidence](evidence/ide-ux-01/README.md) ·
[Merged-main CI](https://github.com/papercraftgames/estragon-ide/actions/runs/47990707358)

**IDE-DIST-01 · Accepted.** The owner merged [#20](https://github.com/papercraftgames/estragon-ide/pull/20)
at `2cebc80d47d141fce8242a2f4d24f39c42ab6e` and published beta.1. The owner
launched its Universal 2 package on an Intel Retina Mac and recorded the
desktop behavior in #21. ADR 0009 applies to distribution.
[Release](https://github.com/papercraftgames/estragon-ide/releases/tag/ide-v0.1.0-beta.1) ·
[Distribution evidence](evidence/ide-dist-01/README.md)

**IDE-07 · Accepted.** The owner merged [#18](https://github.com/papercraftgames/estragon-ide/pull/18)
at `554a7c06cbbda04252f2d1ac7bda4d42a2595461`. ADR 0008 applies to
the pinned Linux readiness, export, performance, recovery and keyboard checks.
[Issue #8](https://github.com/papercraftgames/estragon-ide/issues/8) ·
[Readiness evidence](evidence/ide-07/README.md) ·
[Merged-main CI](https://github.com/papercraftgames/estragon-ide/actions/runs/47977884528)

**IDE-06 · Accepted.** The owner merged [#17](https://github.com/papercraftgames/estragon-ide/pull/17)
at `a9da1418acb84070cf89357c268a1441e539c1d7`. ADR 0007 applies to the
verified beta.61 project workflow.
[Native evidence](evidence/ide-06/README.md) ·
[Merged-main CI](https://github.com/papercraftgames/estragon-ide/actions/runs/47973832624)

**IDE-05 · Accepted.** The owner merged [#16](https://github.com/papercraftgames/estragon-ide/pull/16)
at `32b8fa11307bd7b99b96a44f94950b222650496d`. ADR 0006 records the
source outline, inspector and native preview.
[Issue #6](https://github.com/papercraftgames/estragon-ide/issues/6) ·
[Native evidence](evidence/ide-05/README.md) ·
[Merged-main CI](https://github.com/papercraftgames/estragon-ide/actions/runs/47970721386)

**IDE-04B · Accepted.** The owner merged
[#15](https://github.com/papercraftgames/estragon-ide/pull/15) at
`dd37c4b3d119b60d62c8073dc0be562876bbc4c1`. ADR 0005 records the released beta.62
Live View SDK integration within its verified pair.
[Follow-up #13](https://github.com/papercraftgames/estragon-ide/issues/13) ·
[Native evidence](evidence/ide-04b/README.md) ·
[Merged-main CI](https://github.com/papercraftgames/estragon-ide/actions/runs/47750456255)

**IDE-04 · Build and Run accepted.** The owner merged
[#14](https://github.com/papercraftgames/estragon-ide/pull/14) at
`019facf98e7a0c9bc9816c4eed77d697dd565e04`. ADR 0004 is accepted for the
beta.61 process and build slice. Retained Live View acceptance is tracked in
IDE-04B. [Merged-main CI](https://github.com/papercraftgames/estragon-ide/actions/runs/47699863003)

**IDE-03 · Done.** The owner merged [#12](https://github.com/papercraftgames/estragon-ide/pull/12)
at `8e65b3e612e9d63ca145a884d050446ef04542d6`. ADR 0003 is accepted
within the pinned beta.61/Linux Godot 4.7.0 proof.
[Merged-main CI](https://github.com/papercraftgames/estragon-ide/actions/runs/47697908864) ·
[Native evidence](evidence/ide-03/README.md)

**IDE-02 · Done.** The owner merged [#10](https://github.com/papercraftgames/estragon-ide/pull/10)
at `664be3e3b27b40063fce4d288379687bfe31cbf6`.
[Merged-main CI](https://github.com/papercraftgames/estragon-ide/actions/runs/47613204649) passed.
ADR 0002 is accepted within its beta.61 and Linux 4.7.0 scope.
[Installation evidence](evidence/ide-02/README.md)

**IDE-01 · Done.** The owner merged [#9](https://github.com/papercraftgames/estragon-ide/pull/9)
at `b2ccb55fa5dc24680ee33c67bac1a160f41a125d`. Merged-main CI passed.
ADR 0001 is accepted. [Native launch evidence](evidence/ide-01/README.md)

The independently updateable compatibility catalog [#11](https://github.com/papercraftgames/estragon-ide/issues/11) remains queued.

## IDE-QA-02 · Consolidated native QA

[#106](https://github.com/papercraftgames/estragon-ide/issues/106) adopts the
released beta.66 SDK and addresses the reopened startup branding, 3D
transform and editor layout reports in one branch. The
[evidence ledger](evidence/ide-qa-02/README.md) records pins, native checks
and discretionary platform follow-ups. Owner review controls merge and
issue disposition.

## Released beta.67 SDK

[#108](https://github.com/papercraftgames/estragon-ide/issues/108) adopts
observable native component IDs through the standalone release and reviewed
catalog. The [evidence ledger](evidence/ide-sdk-108/README.md) tracks the
host, new project and explicit toolchain change, locked completion, and
native Run replay. Owner review controls merge and publication.

## IDE-BATCH-05 · Editor, Designer and application icons

[#114](https://github.com/papercraftgames/estragon-ide/issues/114) uses
`ide-batch-05-editor-designer-icons` from `1e22be663133f644ae6699981bddc4f725949d93`.
The [evidence ledger](evidence/ide-batch-05/README.md) records the four
constituent requirements and distinguishes verification from owner review.

## IDE-DIAGNOSTICS-02 · Released beta.68 and live semantic diagnostics

[#116](https://github.com/papercraftgames/estragon-ide/issues/116) adopts the
reviewed beta.68 archive for the host and new projects. The locked project
worker negotiates the SDK diagnostics API, checks authored snapshots off the
editor thread and publishes current findings and coverage through Code and
Problems. Existing locks use the explicit Change versions workflow. Branch
`ide-diagnostics-116` starts at `76d90912f23e1405d62afd27a98dd4236197547d`.
The [evidence ledger](evidence/ide-diagnostics-116/README.md) records exact
pins, native proofs, timings, captures and coverage limits. ADR 0040 is
proposed for owner review.

## Workspace header startup and spacing

[#118](https://github.com/papercraftgames/estragon-ide/issues/118) uses
`ide-header-118` from owner-merged main
`b59e3d724da045a785b00a864e7cc1d6b2a5f6c1`. The native container places
the `IDE` suffix on the wordmark baseline on the first visible workspace
frame. Local divider margins expand both gaps and adapt to narrow layouts.
The [first-frame evidence](evidence/ide-header-118/README.md) records the
pinned native checks, matched captures and pending platform coverage.
