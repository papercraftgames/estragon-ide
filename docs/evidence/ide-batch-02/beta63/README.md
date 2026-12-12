# Beta.63 adoption and semantic refactoring

Continuation of [IDE #89](https://github.com/papercraftgames/estragon-ide/issues/89)
on [PR #93](https://github.com/papercraftgames/estragon-ide/pull/93).
Previous review head `f0ff9bd3c66e7cce134011df12b638093020a713`.
Implementation `16c7b26341e6baeab5c8814e0327fb5347107df3`.
Merged IDE main `ba2f10fbb37e9ba8aaeb50a0fb9e58c5c5cd46a2`.

## Release identity

The published tag resolves to the verified GitHub merge
`5011045b3bd197407b20f333604a9d3c6ffd356b`, including upstream PRs #293 and
#295. The npm provenance subject matched the tarball's SHA-512 and resolved
to that commit and tag. Its invocation matched the npm release run. The ZIP
matched both GitHub's asset digest and the published checksum sidecar. The
two archive layouts contain the same addon runtime and compiler bytes. The
ZIP additionally carries addon-local copies of the MIT license and README.
The tagged source comparison found the expected plugin-version stamping.
Yarn 1.22.22 installed the tarball offline with scripts disabled. The
pinned native editor returned exact rename ranges from that installation.

| Verified input | SHA-256 |
| --- | --- |
| Standalone SDK beta.63 ZIP | `3a950676949e0e5050657ba801393eff0ced1d628fa382dba389f8a96765ce22` |
| Standalone ZIP checksum sidecar | `5601d4c957cf5e99ffca8f9340b86f7792877459ce12fedbebc27c3d2b8c4fe2` |
| npm beta.63 tarball | `e7e27bbe5ea2ba9082b11bd47dce5c59ebe6f77b41e43801ef7f8ff1f60554cf` |
| Linux editor `4.7.stable.official.5b4e0cb0f` | `f85bbc6b15e22416c7d797cd60b63286dd67b9cb13498847056c18520ae55a75` |
| macOS editor `4.7.stable.official.5b4e0cb0f` | `445c6f95030e2ca767dd921be1e91bd99e50c3703f91d22a22cd31216c93a80f` |

[Release](https://github.com/papercraftgames/Estragon/releases/tag/v0.1.0-beta.63) ·
[ZIP workflow](https://github.com/papercraftgames/Estragon/actions/runs/48929362987) ·
[npm workflow](https://github.com/papercraftgames/Estragon/actions/runs/48929362970) ·
[Tagged native acceptance](https://github.com/papercraftgames/Estragon/actions/runs/48929205082) ·
[Registry provenance](https://registry.npmjs.org/-/npm/v1/attestations/@papercraftgames%2festragon@0.1.0-beta.63)

Catalog revision 4 adds beta.63 and source-query v1 and keeps the earlier
SDK and engine identities. The IDE host takes the independently reviewed
beta.63 pin and keeps its engine. Linux bootstrap and portable packaging
use that host pin. Existing project locks stay in place. New projects
can select beta.63 through normal recommendation. Existing projects use
**Change toolchain** for an explicit upgrade. The worker negotiates
capability from its own installed project SDK.

## Scope and checks

- **PASS** · The native Refactor pane presents verified compiler references,
  labels incomplete sets, and navigates to exact source. A CRLF model's
  reference was found in the dirty Counter while the compiler kept a
  same-named member in another file separate. The released SDK resolved
  GGX handler and bindable references.
- **PASS** · Local rename previewed exact before/after tokens, wrote a
  recoverable unsaved draft, and restored the prior dirty revision through
  grouped revert. An unrelated external source change and an intervening
  dirty edit each rejected the preview. The renamed Counter built and ran.
  The target-side replay pressed the native retained button and observed
  the count advance through the renamed local.
- **PASS** · The standalone worker replay exercised beta.61 and beta.62
  fallback and their completion and definition results. Beta.63 rejected
  collision, invalid name, comment/string and native read-only targets.
  The SDK reported ambiguous duplicate component names and dynamic
  dispatch limitations.
- **BLOCKED** · The IDE supplies an open-world inventory. Member, bindable,
  handler and component-alias rename can depend on serialized or external
  callers. The pane explains the SDK refusal and still shows verified
  references. Closed-world application rename, source moves and extraction
  remain outside this follow-up. The Edit commands are configurable in
  Keyboard preferences. F2 and Shift+F12 remain unassigned defaults pending
  shortcut approval.
- **UNTESTED** · Windows runtime, large semantic inventories and physical
  keyboard or IME coverage. Local Linux GUI replay was blocked because
  Docker Desktop did not start its engine. The existing Linux build
  workflow and preceding X11 evidence are separate from the new Cocoa replay.

The worker submits a bounded authored inventory and dirty overlays. The
semantic API uses LF-normalized CodeEdit text and UTF-32 code-point positions.
Disk byte hashes protect CRLF and external changes. Diagnostic source maps
keep their existing coordinates. An inventory digest identifies the semantic
snapshot. Before publication, Apply checks the toolchain, complete captured
disk inventory, overlays and expected source slices. Save and trusted native
execution use the existing workbench.

## Reproduction

The local replay used macOS 26.7.3 Intel, Godot Forward+ for the IDE, the
exact engine above, Node 24.16.0 and Yarn 1.22.22. Use a physical absolute
stage path and a new disposable directory whose basename begins with
`batch63-`. Copy the verified SDK ZIP into the profile's `cache` directory
as its SHA-256 plus `.zip`. Use a unique Cocoa proof application-data name
with offline preferences. The driver uses native controls and workbench
commands. Completion mode injects Godot input events into CodeEdit.

```sh
node --experimental-strip-types tools/prove-source-queries.ts "$engine" \
  "$stage/bootstrap/language-worker.gd" "$new_sandbox" "$sdk61" "$sdk62" "$sdk63"

"$engine" --headless --path "$stage/IDE host" --script "$stage/bootstrap/build-worker.gd" \
  -- src/Workspace.gogo "$stage/host-build.json"
BATCH63_FIXTURE="$profile" BATCH63_MODE=semantic "$engine" --path "$stage/IDE host" \
  --audio-driver Dummy --script "$profile/native.gd" -- "$stage/bootstrap" "$engine"
BATCH63_FIXTURE="$profile" "$engine" --path "$profile/Semantic Counter" \
  --audio-driver Dummy --script "$profile/counter.gd"
```

Copy the [native driver](native.gd.txt) and [target replay](counter.gd.txt)
to the indicated `.gd` paths. Use `completion` or `live` as the mode with
another fresh profile. The [ambiguity driver](ambiguous.gd.txt) runs in a
disposable project containing the verified addon. The direct native IDE
build validated 54 authored Gogo sources. Cocoa shutdown logged the
DesktopWindow timer warning also seen in the preceding Batch 2 replay.

[Published source query API](https://github.com/papercraftgames/Estragon/blob/v0.1.0-beta.63/docs/SOURCE_QUERIES.md) ·
[SDK proof](https://github.com/papercraftgames/Estragon/blob/v0.1.0-beta.63/docs/evidence/SDK_DOGFOOD_01.md) ·
[Release readiness](https://github.com/papercraftgames/Estragon/blob/v0.1.0-beta.63/docs/evidence/SDK_PRE_RELEASE_02.md) ·
[Selected-resource export recipe for later work](https://github.com/papercraftgames/Estragon/blob/v0.1.0-beta.63/docs/SELECTED_SCENE_EXPORT.md)

## Native regressions and timing

Both beta.63 Live View processes connected. A saved edit reported one
retained view and one native property write and kept the same target PID.
The explicit Stop closed the owned session. The Cocoa completion replay
accepted all five warm trials in each fixture using injected Godot input.
The Counter measured 134 ms median and 136 ms maximum from final key to
draw. The 31-file fixture measured 169 ms median and 185 ms maximum.
The single worker-cold samples were 3.93 s and 3.76 s. These are fixture
samples with the new host and project pin. They leave the existing cold
startup, system chooser and physical-input checks open.

[Native host build](host-build-cocoa.log) · [Semantic workbench](semantic-cocoa.log) ·
[Find Usages](usages.png) · [Rename preview](rename.png) ·
[Renamed Counter](counter-cocoa.log) · [Live View](live-cocoa.log) ·
[Completion timing](completion-cocoa.log) · [Worker contract](source-worker.log) ·
[Ambiguous tag](ambiguous.log) · [npm consumer](npm-native.log) ·
[Completion and definition on all three locks](locked-completion-definition.log)
