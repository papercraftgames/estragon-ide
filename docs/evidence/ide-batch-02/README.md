# Batch 2 professional development tools

[Assignment #89](https://github.com/papercraftgames/estragon-ide/issues/89) ·
Baseline `ba2f10fbb37e9ba8aaeb50a0fb9e58c5c5cd46a2` ·
Branch `ide-batch-02-professional-tools` · Implementation `e3c1a699c63b43274f5f665f73cfb161049d0be8` · ADR 0028 proposed

The owner approved the Find in Files and Format shortcut changes, selected
managed-file staging and local commit after a read-only proof, and the 2D,
3D and RefCounted starters. Stage C dependency-aware moves and stage D
extraction remain proposals after verified reference identity. The owner
hands-on review takes place after Batch 4.
[Cumulative ledger](../cumulative-owner-acceptance.md)

The [beta.63 continuation](beta63/README.md) supersedes the historical
semantic gate below for versioned Find Usages and local rename.
The [focused review](focused-review/README.md) records the approved keymap
and the native caller coverage still required for member rename.

## Exact environment

The local Linux runs used Debian 12 x86-64 in Docker Desktop on an Intel Mac,
Node 24.22.2, Xvfb at 1600×1024, Openbox and Mesa 22.3.6 llvmpipe.
System Git in that environment was 2.39.5. The Cocoa host used Darwin 25.6.0
x86-64, Forward+ through Vulkan 1.2.334 and an AMD Radeon Pro 5300M.
The test harness uses its own Counter projects and synthetic Git identity.

| Dependency | SHA-256 |
| --- | --- |
| Godot Linux editor `4.7.stable.official.5b4e0cb0f` | `f85bbc6b15e22416c7d797cd60b63286dd67b9cb13498847056c18520ae55a75` |
| Godot macOS editor executable `4.7.stable.official.5b4e0cb0f` | `445c6f95030e2ca767dd921be1e91bd99e50c3703f91d22a22cd31216c93a80f` |
| Host SDK and alternate project SDK `v0.1.0-beta.61` ZIP | `5faea000da4c10a7f1fbdb35758ec4a2beacc92dde1a9a6652669a6f47bd3fb3` |
| Managed Counter project SDK `v0.1.0-beta.62` ZIP | `af3b7ea9b2cf4311833a18bb29125212a0e02d8af7beff9f1d8599b5cc995353` |

Use the existing bootstrap with the reviewed dependency cache. The local
stages reused the verified imports and reran the existing native SDK build
worker after copying the candidate authored sources. The focused replay
copies one GDScript driver to a disposable absolute path. The driver sends
X11 keyboard events for document Find, and invokes the actual native
workbench controls and existing application commands for the remaining
scenarios.

```sh
node --experimental-strip-types tools/bootstrap.ts "$engine" "$sdk61" \
  "$sdk61.sha256" "$stage" --build-only
"$engine" --headless --path "$stage/IDE host" \
  --script "$stage/bootstrap/build-worker.gd" -- src/Workspace.gogo "$stage/batch2-build.json"
node --experimental-strip-types tools/prove-language.ts "$engine" \
  "$stage/bootstrap" "$language61" "$sdk61" 0.1.0-beta.61
node --experimental-strip-types tools/prove-language.ts "$engine" \
  "$stage/bootstrap" "$language62" "$sdk62" 0.1.0-beta.62

replay=docs/evidence/ide-batch-02/replay.sh.txt
bash "$replay" "$stage" "$editor_profile" "$engine" "$cache" editor
bash "$replay" "$stage" "$git_profile" "$engine" "$cache" git
bash "$replay" "$stage" "$recovery_profile" "$engine" "$cache" crash
bash "$replay" "$stage" "$recovery_profile" "$engine" "$cache" recover

prior=docs/evidence/ide-batch-01/replay.sh.txt
bash "$prior" "$workbench_profile" "$stage" "$engine" "$cache" workbench
bash "$prior" "$keyboard_profile" "$stage" "$engine" "$cache" keys
```

The profile names for the Batch 2 harness start with `batch2-` and point to
disposable absolute directories. `BATCH2_CAPTURE` can point to an existing
disposable screenshot directory. The crash mode terminates the owned IDE
process after publishing a dirty two-file draft group. Its exit code is 137.
The Mac replay uses the same driver with Godot event injection, a unique
application-data name, forward-plus rendering and physical absolute paths.
The earlier raw Cocoa input injection did not deliver Find events to the
replay. Use the Godot event run as native-renderer and control evidence.
Physical keyboard and IME behavior remain in the cumulative owner ledger.

## Acceptance matrix

| Requirement | Recorded result |
| --- | --- |
| [#81](https://github.com/papercraftgames/estragon-ide/issues/81) native editing | **PASS** real CodeEdit retained native undo for Replace All and comment toggle, folded/unfolded a real code-only function and kept four-space indentation. Exact SDK completion/imports, native signal/property suggestions and Unicode definition passed on both locks. **UNTESTED** full mixed-GGX comment, multi-caret and input-method matrix, parameter-info and on-device selection/clipboard parity. |
| [#70](https://github.com/papercraftgames/estragon-ide/issues/70) incremental Find | **PASS** X11 input typed seven characters without submitting, selected the first of seven matches in Counter, retained input focus and kept the source revision. Return and Shift+Return moved the native selection. Escape cleared highlighting and restored Code focus. Before the change, X11 typed the same query and kept the caret at the prior word with no selected match. **UNTESTED** exhaustive wrap, large-file and input-method cases. |
| [#71](https://github.com/papercraftgames/estragon-ide/issues/71) text replacement | **PASS** the native panel found four matches in two nested files including dirty and unopened source. A grouped unsaved replacement preserved authored disk, and reverting kept the pre-existing draft and CRLF bytes. A forced quit and fresh process recovered the published group with disk unchanged. An external revision rejected the entire preview. **UNTESTED** large inventory cancellation, exhaustive path-exclusion and filesystem fault injection. Matching is literal, single-line, and bounded. |
| [#80](https://github.com/papercraftgames/estragon-ide/issues/80) navigation | **PASS** Quick Open disambiguated same-named nested sources, Go to Line used one-based coordinates, Back and Forward restored the expected path and caret, and the exact persistent worker supplied nested project declarations. **UNTESTED** full selection/scroll round-trip, native key-only picker interaction on Cocoa and long-history performance. |
| [#72](https://github.com/papercraftgames/estragon-ide/issues/72) semantic refactoring | **BLOCKED** both reviewed SDK archives and upstream main `a3279f9bd2d8578939830414bacdae31e9eeca56` lack the required authored identity, complete reference and exact edit range contract. Diagnostic source maps can collapse a generated span to its authored start. The IDE offers a capability explanation and uses the existing conservative move checks. The upstream proposal stages references, prepare rename, coordinated move and extraction. [Estragon #291](https://github.com/papercraftgames/Estragon/issues/291) |
| [#83](https://github.com/papercraftgames/estragon-ide/issues/83) reusable sources | **PASS** the native source form created the three nested starters without entry mutation. The fixture imported all three from their generated resource paths, built under the exact lock and ran in the owned target. An exact SDK component-discovery request returned the nested 2D component and excluded the 3D and RefCounted sources in 2D mode. **UNTESTED** larger class hierarchies, final Designer insertion/preview replay and export inclusion. |
| [#86](https://github.com/papercraftgames/estragon-ide/issues/86) Git | **PASS** native status rendered the actual Git status. The live adapter previewed diffs, staged and unstaged managed files through the actual index, previewed identity and staged content, committed locally, rejected an active hook, and showed the commit in history. Source-only archive and trusted regeneration succeeded. **UNTESTED** GUI review and confirmation end-to-end, rename/conflict and unusual-path matrix, Cocoa Git application replay and concurrent Git operations. Linked worktrees, helper configuration and Windows are outside the verified adapter scope. |

## Build and replay evidence

The final Linux compiler receipt validated 52 authored sources. Its direct
worker reported approximately 166 seconds of compilation and 21 seconds of
dependency ordering on the local VM with concurrent native jobs. The
120-second bootstrap wrapper uses the existing timeout. The direct worker
result verifies the build; the GitHub runner remains separately tracked in
the PR. The near-final Intel Mac build also validated 52 sources and the
Cocoa control replay finished with 37 passing checks. The replay logged
the existing DesktopWindow timer warning during shutdown.

[Final Linux build](final-build-linux.log) · [Final X11 replay](native-x11.log) · [Cocoa build](native-build-cocoa.log) ·
[Cocoa replay](native-cocoa.log) · [X11 Git and source-only rebuild](git-x11.log) ·
[X11 forced quit](recovery-x11.log) · [X11 conflict](conflict-x11.log) ·
[Locked language service](locked-language-linux.log) ·
[Exact component discovery](components-linux.log) ·
[Batch 1 regression replay](batch-01-regression-x11.log)

## Presentation and timing

The final pinned GGX profile measured two document Find host commits and
zero Workspace and EditorPane commits in the sampled Find typing burst.
It counted 44 normalized elements and eight property writes across the
affected views. The burst took 320 ms from injection to observed draw,
including the 20 ms inter-key intervals and software rendering. A previous
concurrent-build sample recorded 401 ms, one Find host commit, 29 normalized
elements and seven property writes. These samples measure a typing burst. Search and Git publish through
independent GGX views. Godot
owns the editor highlights, selection, editable controls and result payloads.

[Baseline Find](find-baseline.png) · [Light Find](find-light.png) ·
[Dark Find](find-dark.png) · [Project replacement](project-replace.png)

The Batch 1 workbench and keymap replay verified native split handles and
pointer interaction, context menus, code zoom and authoritative rebound
completion. The final Linux candidate also ran Batch 1's architecture replay
with `BATCH_MODE=completion BATCH_TRIALS=5`. All five warm trials per fixture
accepted the authoritative completion. Counter median key-to-draw was
137.1 ms and its slowest sample was 202.4 ms, above the 200 ms goal.
The 31-file fixture measured 140.0 ms median and 140.7 ms maximum against
350 ms. Cold samples were 3.04 s and 7.86 s. The native 16-key bursts
delivered every character in both fixtures. The five-trial results do
not establish a population percentile. Startup, worker-cold performance
and the pinned Cocoa chooser issue remain open.
[Completion timings](warm-completion-x11.log) · [Batch 1 baseline](../ide-batch-01/reactivity/README.md)
