# Final engineering acceptance

[Assignment #96](https://github.com/papercraftgames/estragon-ide/issues/96) · [Owner workflow checklist](../cumulative-owner-acceptance.md) · [33-issue ledger](issue-ledger.md)

This is the record at PR #97. The subsequent [desktop QA follow-up](../ide-qa-01/README.md)
supersedes the chooser decision and tracks the four owner observations.

The review branch starts at the owner merge of PR #95, `5678d8a3f04f77180892d3dabfeba98fcc3a589d`. The integration source commit is `5694d35e0ea39ccc01ddd14918253bb11d963825`. The candidate uses the independent beta.64 host SDK, with Godot 4.7 pins unchanged. It opens existing projects with their recorded locks. Choose **Project → Project toolchain** to test an explicit upgrade or create a new disposable Counter with the recommended pair.

## Verified release

The signed registry provenance names the official package, tag workflow and merge commit `a77e88282a4d530224782634b2650340fce5017a`. The published tag resolved to that merge. Both release workflows passed on that revision. [Upstream merge](https://github.com/papercraftgames/Estragon/pull/299) · [Release](https://github.com/papercraftgames/Estragon/releases/tag/v0.1.0-beta.64) · [Standalone workflow](https://github.com/papercraftgames/Estragon/actions/runs/48965277589) · [npm workflow](https://github.com/papercraftgames/Estragon/actions/runs/48965277570)

| Verified input | SHA-256 |
| --- | --- |
| Published addon ZIP | `cf54f9e48de81ef0653aac8dce00af5bf2b3bffc0353b3a99aa4e5bf373ff292` |
| Published ZIP checksum asset | `4a4996995a1815197bf231b3122f911110814f6888fd24d105d9c00f6f034d41` |
| npm package tarball | `d298576e82c092d4a96afe5273036740c933a53bd6a6235b6e522e68cb4b34c6` |
| Godot `4.7.stable.official.5b4e0cb0f` macOS editor executable | `445c6f95030e2ca767dd921be1e91bd99e50c3703f91d22a22cd31216c93a80f` |
| Same Godot Linux x86-64 editor executable | `f85bbc6b15e22416c7d797cd60b63286dd67b9cb13498847056c18520ae55a75` |
| Official Godot 4.7-stable desktop export templates | `9714459dc071907c0f3d5f17d608faf69e7cda21331fc5d39c4503ffa4e99eec` |

The registry integrity hash and downloaded tarball matched. In an isolated contributor directory, `npm ci --ignore-scripts --no-audit` followed by `npm audit signatures` verified the registry signature and provenance attestation. ZIP and npm addon path and byte inventories match for every runtime/editor/compiler file. The ZIP carries its own README and MIT notice in the addon root. npm carries its packaging README and the same MIT text in the package root. [Upstream SDK evidence and contracts](https://github.com/papercraftgames/Estragon/blob/v0.1.0-beta.64/docs/evidence/SDK_DOGFOOD_03.md)

## Native integration replay

Intel macOS 26.7.3 with AMD Radeon Pro 5300M, the pinned editor in Forward+, and separate disposable app preferences and project roots. `Godot --headless --path "$host" --import --recovery-mode` and `Godot --headless --path "$host" --script "$bootstrap/build-worker.gd" -- src/Workspace.gogo "$receipt"` reported **PASS**, 67 compiled and validated native host sources. Focused native validation also passed for the adjusted Workspace, NativePicker, PreviewRun, EditorPane, ApplicationInventory and LanguageSnapshot scripts. GUI replays use the same built application with Dummy audio for repeatability.

- **PASS** · Cocoa pointer coordinates reached the 2D Preview and selected the unchanged Counter accent, title and both distinct buttons. The same four authored sites and outlines were verified through the host Designer. Four host-input-to-selection samples were 106–117 ms in the initial replay and 151–166 ms in the follow-up. Reciprocal selection, blank click, Interact increment and reset, a source-backed Inspector edit, an accepted Live View change with the same owned PID and a rejected change retaining the prior render were replayed. The old rendered revision could no longer navigate the changed authored file.
- **PASS** · Cocoa delivered F2 for the `increment` handler. For `count`, the replay injected F2 through Godot's native keyboard route after the OS event failed to arrive. The real SDK preview returned five edits for `count`. The handler edit updated the GGX callback and its declaration. Both changes compiled. A real Run window rendered Count 0, 1, then 0 after native pointer input. Grouped revert restored the handler after Save, Build and Run.
- **PASS** · A dirty caller and unopened Unicode/CRLF dependency produced a two-file member rename. The local shadow kept its original name. Save and Build preserved CRLF and grouped revert restored both files. The exact prior AnimationPlayer/NodePath caller was refused with an actionable reason naming the source file. An extra external file and serialized asset inventory were refused with their paths, and a mismatched managed scope was rejected.
- **PASS** · Native pointer input through the IDE chooser delivered folders A and B, released modal ownership after both accepts, and retained B after Cancel and on relaunch. The separate Cocoa system panel remains limited. Its standalone reproduction accepted a path without a terminal callback. [Original folder evidence](../ide-batch-01/review-follow-up/README.md#native-chooser) · [Original multi-file evidence](../ide-batch-04/README.md#acceptance)
- **PASS** · The Assets chooser delivered two raster paths from one native pointer selection. Both files copied and the pinned Godot importer generated both resource sidecars. A duplicate import attempt kept the existing files.
- **PASS** · The mixed fixture mapped a nested declaring file, two separate native occurrences for its repeated child, an overlapping top layer, the visible part of a rotated clipped control, and an ID-less 3D mesh. The point outside the clip returned no authored site. A v1 axis drag changed the exact authored 3D position literal and CodeEdit undo restored the previous source.
- **PASS** · Resizing the running Preview to the Intel Mac minimum window at 200% retained the full 440 × 72 logical canvas. The viewport signal now updates the shell layout after a resize and keeps the Preview controls and frame usable.
- **PASS** · Trusted Build reported success with the bottom pane collapsed and did not launch Run. The source-only Arcade Preview fixture restored its older beta.63 lock and reviewed library offline, then reached an authored Debug breakpoint, returned native monitor samples and loaded the real media and library before Stop. A subsequent ordinary Run connected to Live View with the original beta.63 lock.
- **PASS** · The existing `tools/prove-language.ts` ran with each exact beta.61 through beta.64 archive. Alias imports, property and signal completion, Gogo expressions and Unicode definition all passed.

The Preview target checks the released UTF-32 provenance independently for each committed occurrence. The host checks session, latest selection intent, committed generation, exact source digest and full span before changing the Designer selection. The same literal/property validation governs edits. Beta.64 entry Preview can use opt-in Live View. Preview of a non-entry file uses the selected build's fixed revision. Older locks keep their exact existing tool and provenance fallbacks. [Source provenance contract](https://github.com/papercraftgames/Estragon/blob/v0.1.0-beta.64/docs/SOURCE_PROVENANCE.md)

Application qualification audits the actual project before the worker makes its witness. The mirror contains the exact supported config and canonical launcher as well as all staged source. The worker indexes LF-normalized content for the CodeEdit ranges while Apply and revert verify separate byte digests, overlays and the project inventory. Read-only references remain available for projects with unsupported callers. [Managed application rename contract](https://github.com/papercraftgames/Estragon/blob/v0.1.0-beta.64/docs/SOURCE_QUERIES.md#managed-application-rename)

## Responsiveness

[Matched native measurements](performance.md) record three offline restored launches per host, 16 warm completion trials for each fixture, single cold-worker observations and the trusted 31-file Build. The candidate met both warm popup targets. Cold completion, launch and cold Build draw delay remain open.

## Local candidate

The ad-hoc-signed local macOS candidate is at:

```text
/private/tmp/ide96/macos-delivery/Estragon-IDE-local-macos-universal.zip
SHA-256 ce19f6f7a5d5227e340f69289011d14ad5bf3db6664645d76d98b2d5637cb3ec
```

Verify with `shasum -a 256`, extract the ZIP and open **Estragon IDE 96 Local Candidate.app**. The local name and bundle identifier keep its data separate from the installed IDE. Supply the verified Godot editor using **Toolchains** and use a disposable authored project. Keep the bootstrap and license resources inside the app. The export used the reviewed universal 4.7 template, the existing packaging layout and the existing pack inspection script. `codesign --verify --deep --strict` passed. The executable has both x86-64 and arm64 slices. The pack contains the correct Forward+ launch configuration, raw Tree icon and verified SDK tools. The app includes the exact beta.64 ZIP and Estragon/Godot license notices.

**BLOCKED** · A fresh Linux GUI replay and Linux/Windows portable IDE packages through the standard Linux workflow. The installed Docker Desktop backend started and then exited without retaining its daemon socket. The controlled Linux packaging command requires the reviewed Linux x86-64 execution environment. [Reproducible existing workflow](../../RELEASE.md)

The [Batch 4 integrated fixture and artifact evidence](../ide-batch-04/README.md) tracks the six approved desktop project outputs and Intel macOS target execution. Linux/Windows artifact inspection is distinct from executing those artifacts on their target OS. Apple silicon execution, physical controller capture, audible speaker output, system themes on all hardware and distribution signing are untested here. Keep those dispositions visible in owner review.

## Visual review

The [approved 13-view comparison and all Preferences subsections](../ide-uxr-07/README.md#visual-and-interaction-ledger) and [Batch 4 gallery](../ide-batch-04/README.md) provide the unchanged reference coverage. Current captures focus on Paths and Assets chooser, source backed selection and refactoring. The asset previews and counts come from actual disposable files.

| Current surface | Native capture |
| --- | --- |
| Paths and Assets | [Folder chooser](chooser-Folder-A.jpg), [multi-file selection](assets-chooser-light.jpg), [Assets Light](assets-import-light.jpg), [Assets Dark at 200%](assets-import-dark-compact.jpg) |
| Stock Counter ID-less selection | [Accent](selection-accent.jpg), [title](selection-title.jpg), [Increment](selection-Increment.jpg), [Reset](selection-Reset.jpg), [Dark Preview at minimum size and 200%](preview-dark-compact.jpg) |
| Composed and mixed Preview | [Repeated child in its declaring file](nested-provenance.jpg), [ID-less native 3D mesh](mesh-provenance.jpg) |
| Managed refactoring | [Counter member preview](rename-preview-light.jpg), [renamed Counter in actual Run](renamed-counter-run.jpg) |

[Focused native transcript](native-replay.log) · [Geometry fixture](geometry.gogo.txt) · [Repeated nested tile](tile.gogo.txt)

For the geometry replay, use a disposable beta.64 Counter and copy the geometry fixture to `src/Counter.gogo` and the tile fixture to `src/Tile.gogo`. In 2D, select each teal tile, then the overlap and the visible rotated rectangle. In 3D, select the box mesh, drag the Move endpoint and undo the resulting source literal edit.
