# Cumulative owner application acceptance

The owner will perform hands-on application verification after all four
batches. Between batches, use native automated and replayed evidence for
engineering review. Owner review and merge, explicit scope and upstream
approvals, and authorization to start each successor remain separate gates.
Extend this ledger in each assigned batch and reconcile it in
[Batch 4 #91](https://github.com/papercraftgames/estragon-ide/issues/91)
and the [whole-product acceptance #37](https://github.com/papercraftgames/estragon-ide/issues/37).

## Batch 1 checks carried forward

| Issue | Deferred hands-on coverage |
| --- | --- |
| #56, #58 | Sustained editing feel and first-input responsiveness in the packaged IDE with the owner's regular project sizes and actual keyboard and pointer. Record cold/warm launches, Code and restored Designer workspaces, and visible or covered Preview. |
| #57 | Packaged boot image through the transition to the centered live logo on Retina, saved normal and maximized geometry, monitor moves and different display scales. |
| #64 | Compare approved visuals in Light, Dark and System at normal and narrow widths. Check pointer and keyboard states, disabled/progress/selected controls, menu columns and back navigation. |
| #60, #69, #73 | Physical splitter drags in Code, 2D, 3D and Run, reversible editor-only layout, font zoom versus interface scale, and native Explorer menu placement with scrolling, scaled and secondary displays. |
| #74 | Once the Cocoa result delivery issue is resolved, verify repeated physical A/B selections, cancellation, window focus and relaunch persistence in the packaged IDE. |
| #75, #82 | Section-local resets, scroll/focus and persisted values across relaunch. Verify shortcut capture, conflicts and effective menu labels with actual macOS keyboard layouts, reserved shortcuts and IME. |

## Engineering gates carried separately

- The pinned Cocoa engine can close an accepted folder chooser without a
  result. Replayed recovery restores focus and permits retry. Manual path
  entry persists, and native selection still requires an engineering
  disposition. [Cocoa evidence](ide-batch-01/review-follow-up/README.md#native-chooser)
- Cold completion and the two-second startup target remain open. The native
  timing ledgers preserve environment, cold/warm scope and concrete shortfalls.
  [Performance evidence](ide-batch-01/reactivity/README.md)
- Platform or hardware checks absent from the replays remain untested. The
  [Batch 1 matrix](ide-batch-01/README.md#acceptance) records the detailed
  native scope and the earlier evidence.

## Batch 2 hands-on follow-up

- On the Intel Retina Mac and each available desktop, open the same
  multi-file project. In Light and Dark, type an incremental search into
  Counter without submitting. Verify selected and secondary highlights,
  wrap, focus return and readability at workbench and code zoom. Exercise
  native folds, paired brackets, comment edits, selection and undo in code
  and nested GGX.
- Open two same-named authored files with Quick Open. Jump by declaration
  and line/column, then confirm Back and Forward restore location,
  selection and scroll. Preview a multi-file replacement across an unsaved
  tab and an unopened file, exclude one result, apply, check the drafts,
  revert and repeat with an external conflict.
- Create a reusable 2D component, a 3D component and a code-only model from
  the source form. Insert a compatible component through the Designer and
  check trusted native run and source-only reopening with the same lock.
- In a disposable repository, inspect status/diff/history. Confirm the
  draft marker is separate from the Git disk/index diff. Stage and unstage
  a reviewed managed file, inspect the exact staged index and commit locally.
  Refer to the Batch 2 evidence for unavailable configurations and platform
  coverage.
- On a beta.63 lock, use Shift+F12 (Find Usages) on a bindable and its GGX handler.
  Open a usage from a dirty file. Preview and revert a local rename.
  Confirm that external changes invalidate the preview and that
  open-world member rename explains the unresolved external callers.
  Confirm F2 opens Rename Symbol and previously assigned custom chords take
  precedence. Confirm older locks retain completion and definition.
  [Beta.63 follow-up](ide-batch-02/beta63/README.md)
  [Member-rename blocker and keymap evidence](ide-batch-02/focused-review/README.md)

## Batch 3 visual authoring and execution

- Approve one disposable project's execution on the first explicit request.
  Build, Run and refresh 2D and 3D Preview. Reopen the IDE and confirm the
  project stays idle until an action. Verify copied projects and revocation
  require a fresh grant. Check ordinary Run audio and Preview Listen on the
  target audio device, then Stop and confirm the retained workbench and
  absence of orphan audio.
- Check real Build feedback with the bottom panel collapsed. Browse the
  source while Build runs, cancel a supported stage and inspect the final
  result and Output from the workbench.
- Open the original mixed Counter on beta.63 in both Designer modes. Orbit,
  zoom and inspect the real 3D view. Cause a real compile failure through a
  dependency, verify the last frame and diagnostic, and use Go to error.
  Exercise explicit and verified ID-less selection where documented.
- Use Inspector literals, reset, and grouped native undo. Move, resize and
  rotate a free 2D control. Move, rotate and scale verified 3D geometry under
  a transformed parent. Confirm layout-controlled, bound, stale and
  ambiguous cases refuse edits.
- Run Debug on the authored handler fixture. Verify the paused line,
  stack and local, step to authored source and continue. Start and stop
  native monitors and script capture. Confirm ordinary Run and Live View
  retain their normal behavior.
  [Batch 3 evidence](ide-batch-03/README.md)

## Batch 4 and whole-product reconciliation

The [Batch 4 native matrix](ide-batch-04/README.md) records the current
implementation, evidence and remaining hardware/host coverage. Final
release and owner platform acceptance remain in [#37](https://github.com/papercraftgames/estragon-ide/issues/37).

1. Open the same Gogo fixture in Code, 2D and 3D. From each, open
   Preferences and Manage toolchains, then test visible Back, Escape,
   native dropdown dismissal, retained caret/drafts and project settings
   return. Verify candidate cancellation, rollback, exact pins and
   unrelated projects after changing a global default.
2. Apply runtime and input changes, reopen the project, and run it. Check
   actual window modes, resizing, stretch, renderer, frame limit and
   physics changes. Capture a physical key, a mouse button and a
   controller button and signed axis. Check device IDs, deadzone and
   separation from IDE shortcuts.
3. Use the Assets tab in the three workbenches. Resize its splitter and
   compare Light, Dark and System with the reference at regular and
   narrow widths. Import two actual external files through the OS picker,
   check cancellation and try the IDE filesystem chooser when needed.
   Check selection, copies, import state and path use in Gogo. The earlier
   folder-picker result-delivery gap remains tracked in #74.
4. Install the example reviewed library. Verify authored completion on
   its API, runtime use and source-only restore from the exact local ZIP
   with networking disabled. Recreate the selected export presets and
   run the shipped Linux and Windows output on those target systems.
   On macOS, verify the arm64 slice on Apple silicon and check the
   re-opened ZIP in its intended local test environment.
5. The previous startup/worker-cold completion and Build timing gaps,
   general member rename (#72 / Estragon #296), and general ID-less
   committed provenance (#62 / Estragon #297) remain separately
   documented. Compare the packaged surfaces and interactions against
   the reference before deciding release readiness.

The Batch 4 fixture exercised the actual source-only configuration,
library restore and desktop artifacts. Earlier batch ledgers retain
the focused search/refactoring, Git, debugger/profiler, Preview and
external-draft recovery results. The integrated replay and individual
ledgers do not establish final owner visual, device or release
acceptance for #37.
