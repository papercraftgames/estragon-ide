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
