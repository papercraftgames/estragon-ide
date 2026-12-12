# Acceptance disposition by issue

Use the [owner workflow checklist](../cumulative-owner-acceptance.md) for the hands-on session. This ledger records the engineering evidence behind that checklist. A delivered item can be considered for closure after its relevant owner checks. Keep partial, blocked and untested requirements open until the owner reviews the evidence or accepts the specific limit. [Whole-product acceptance #37](https://github.com/papercraftgames/estragon-ide/issues/37)

## Core IDE experience

[Batch #88 and its original acceptance criteria](https://github.com/papercraftgames/estragon-ide/issues/88) · [Merged evidence](../ide-batch-01/README.md) · [Intel Mac and Linux replay](../ide-batch-01/review-follow-up/README.md)

| Issue | Disposition and remaining check |
| --- | --- |
| #56 Editor responsiveness | **Partial.** Persistent exact-SDK completion and native typing replay passed. The cold process cost remains visible. Compare the measured sample with ordinary use on a live project. |
| #57 Startup logo and geometry | **Delivered.** Centered startup, window geometry and maximized restore replayed. Monitor transitions and owner Retina artwork review remain. |
| #58 Startup and restoration | **Partial.** Cached offline and draft recovery are established. First-use timing misses two seconds on the Intel Mac. |
| #60 Resizable workbench | **Delivered.** Splitter drags, retained viewport state and reversible focused editing have native evidence. Check splitter feel on the owner machine. |
| #64 Shared UI | **Delivered.** Native theme, menus, shared control states and secondary navigation reviewed in the gallery. Owner comparison against the immutable design remains. |
| #69 View commands and zoom | **Delivered.** Shared command registry, Outline and completion dispatch, independent font/display zoom and compact view replay. |
| #73 Explorer menu placement | **Delivered.** Pointer and keyboard anchors on scrolled rows were replayed. Different physical displays remain untested. |
| #74 Repeated chooser | **PASS on Intel macOS.** PR #99 uses stock Godot native FileDialog for folders, files, multi-file selection and Save. Native Linux and Windows interaction remain pending. [Stock picker replay](../ide-qa-01/stock-picker/README.md) |
| #75 Preference resets | **Delivered.** Section-local reset, scroll, focus and persisted values covered. |
| #82 Shortcut editing | **Delivered.** Rebind, cancel, conflicts and persistence were replayed. Physical keyboard layouts and IME remain owner checks. |

## Professional development tools

[Batch #89 and its original acceptance criteria](https://github.com/papercraftgames/estragon-ide/issues/89) · [Merged evidence](../ide-batch-02/README.md) · [Beta.63 review follow-up](../ide-batch-02/focused-review/README.md)

| Issue | Disposition and remaining check |
| --- | --- |
| #70 Find | **Delivered.** Native incremental highlight, status/count, wrap and focus replay. |
| #71 Replace and project search | **Delivered.** Guarded transactional preview/apply/revert with dirty and unopened sources and stale conflict coverage. |
| #72 Semantic rename | **Partial.** Verified usages and lexical rename retain their existing scope. Beta.64 adds the bounded managed-application witness. Dynamic, external and serialized callers still require manual changes. See current rename evidence. |
| #80 Navigation | **Delivered.** Duplicate-name lookup, symbols, line and precise back/forward restoration replayed. |
| #81 Editing | **Delivered.** Native Gogo/GGX folds, pairs, comments, undo and compiler-validated formatting replay. |
| #83 Source starters | **Delivered.** 2D, 3D and code-only sources compile, run and regenerate from authored files. |
| #86 Git | **Delivered.** Local status/diff, selected stage/unstage, exact staged-index review and local commit replay. |

## Native authoring and execution

[Batch #90 and its original acceptance criteria](https://github.com/papercraftgames/estragon-ide/issues/90) · [Merged evidence](../ide-batch-03/README.md)

| Issue | Disposition and remaining check |
| --- | --- |
| #55 Project trust | **Delivered.** One durable identity grant, copy/revocation behavior and no launch on open. |
| #59 Execution lifecycle | **Delivered.** Owned Run/Stop and return to Code/Designer were replayed. Natural exit and failed termination remain owner checks. |
| #61 Preview diagnostics | **Delivered.** Real rejected compile, source jump, preserved previous frame and recovery replayed. |
| #62 Native selection | **Partial.** Beta.64 replaces the ID-less mapping shortcut with committed source coordinates. See the current replay for stock Counter, mixed revision and ambiguity coverage. |
| #63 Mixed 3D | **Delivered for the reviewed SDK.** Actual mixed 2D/3D fixture, native camera and 3D picks. Older locks retain their reported limitations. |
| #76 Build progress | **Partial.** Real authorization, next-render scheduling and preflight timings are recorded. Timing on new launches remains dependent on engine rendering and validation. |
| #77 Audio | **Delivered for process behavior.** Dummy/normal drivers and Preview mute/listen lifecycle were established. Audible speaker/device verification remains **untested**. |
| #78 Debugger | **Delivered.** Actual authored breakpoint, stepping, stack/locals and return were replayed with Live View off. |
| #79 Profiling | **Delivered.** Godot monitor and script profile capture on a real workload, with stop and cleanup. |
| #84 Visual authoring | **Delivered within approved literal scope.** Real source transactions and prior 2D/3D handle/undo replay. Current provenance uses the same source edit constraints. |

## Project and distribution

[Batch #91 and its original acceptance criteria](https://github.com/papercraftgames/estragon-ide/issues/91) · [Merged matrix and integrated fixture](../ide-batch-04/README.md)

| Issue | Disposition and remaining check |
| --- | --- |
| #65 Input Map | **Delivered within the approved event model.** Real serialization, capture and runtime Input with injected events. Physical controller remains **untested**. |
| #66 Desktop export | **Implemented.** All six approved outputs passed Batch 4 artifact checks on Intel macOS. Matching macOS outputs ran on Intel. Linux-host export replay, Linux/Windows target execution and Apple silicon runtime remain optional verification. |
| #67 Project toolchains | **Delivered.** Exact validation, rollback, global manager separation and return navigation replayed. |
| #68 Asset import | **Partial.** Safe copies and real Godot import/runtime use passed. The new shared chooser addresses the Cocoa file delivery limit within the IDE. |
| #85 Runtime library | **Delivered.** Verified local runtime ZIP, trusted Run, completion, source-only offline restore, corrupted input rejection and license retention. |
| #87 Runtime settings | **Delivered within approved settings.** Native runtime dimensions, frame and physics values verified. Services and autoloads are separate scope. |

The batch trackers #88–#91 and PRs #92–#95 remain the historical engineering review record. Closure of the product charter #1, UX epic #31 and owner acceptance #37 remains with the owner.
