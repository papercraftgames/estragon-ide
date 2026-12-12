# Cumulative owner acceptance

Use the reviewed candidate and the exact versions in the
[revised engineering evidence](ide-final-03/README.md). The
[PR #101 handoff](ide-final-02/README.md) retains the earlier signed
package and Mobile renderer evidence. Start with Counter and a
disposable source-only copy of [Arcade Preview](ide-batch-04/fixture).
The [33-issue ledger](ide-final-acceptance/issue-ledger.md) links to the four
merged batches. PR #97 delivered the beta.64 host and guarded application
rename. PR #99 delivered the stock native chooser and desktop visual
corrections. The beta.63 and earlier chooser candidates remain historical
evidence. Projects can retain reviewed beta.61–.64 locks.

1. **Install and reopen offline.** Open the reviewed package and check the startup logo, saved native geometry and time to first editable frame. Use the recommended pair for a new Counter. Reopen an older-lock project and confirm its existing pin. With networking off, reopen Arcade Preview from a source-only copy, restore its reviewed library, and verify recent projects, drafts and cursor positions. Restart after a simulated interruption and recover a draft without overwriting an external change.
2. **Choose files and work comfortably.** In Preferences → Paths choose folder A, folder B, then cancel. Relaunch and check the saved and effective paths. In Assets choose two files and confirm copies, Godot import and use in source. Compare the [native gallery](ide-final-acceptance/README.md#visual-review) to the [approved reference](../design/approved-ux/README.md) in Light and Dark. Check compact 200%, physical monitor moves, panes, workbench zoom, Escape, nested page return and keyboard overrides.
3. **Edit and refactor.** Type `hei` in a GGX property and accept `height` using the keyboard. Check folds, comments, format, incremental search, duplicate-name Quick Open and Back/Forward. Preview a multi-file replacement with a dirty file and an unopened file, then exercise apply, revert and external conflict refusal. In built beta.64 Counter, use Shift+F12 and F2 for `count` and `increment`, examine the actual preview and use grouped revert. Verify scope refusal in a project with dynamic or external callers. Check selected-file Git stage/unstage and the exact index before a local commit.
4. **Select and author.** In beta.64 Counter's 2D Preview, use Select on the accent, title, Increment and Reset. Check the Inspector and outline for each tag. Use Interact to increment and reset. In a composed or mixed fixture click a repeated child and verify the occurrence distinction. Apply a supported Inspector edit and undo it. Repeat a verified literal handle in 2D and 3D. Verify that changed, bound or ambiguous sites do not authorize an unsafe write. Save compatible and invalid source in an opted-in entry Preview and inspect its retained revision and diagnostics.
5. **Validate and run.** Grant trust after the first explicit action. Build with Output/Problems collapsed, inspect success and a deliberate compile failure, and verify the Build leaves the project stopped. Run, stop, restart and return to the workbench with the prior view intact. Run Debug through an authored breakpoint, inspect locals, step and use native monitors and script profiling. Try both Preview Listen and ordinary audio on the actual device.
6. **Configure and export.** Set real input bindings and runtime options. Verify a physical keyboard and controller action, signed axis and deadzone in the game. Apply Reviewed Linux x86-64 and Windows x86-64 Debug/Release presets on supported hosts, and macOS universal Debug/Release on macOS. Verify assets, license notices and the same approved build revision. Run artifacts on their target OS and distinguish Intel from Apple silicon execution.

## Owner observations after PR #97

| [#98](https://github.com/papercraftgames/estragon-ide/issues/98) observation | Engineering acceptance |
| --- | --- |
| Godot filesystem browser in Preferences Paths and Open Project | **PASS** stock Godot FileDialog with system panels on Intel macOS, including A/B persistence, cancellation, focus, filtered multiple-file import and Save. The ordinary Node2D and IDE replays supersede the earlier OSA candidate. **BLOCKED** local Linux GUI replay. **UNTESTED** Windows and Apple silicon desktop interaction. [Native chooser evidence](ide-qa-01/stock-picker/README.md) |
| IDE suffix elevated above the wordmark | **PASS** shared baseline on the Intel Retina candidate through Welcome, Code, 2D, 3D, Preferences and Toolchains at normal and narrow widths and 200% zoom. [Before and after](ide-qa-01/README.md#acceptance-evidence) |
| Malformed Preferences icon | **PASS** shared, scalable settings cog with a centered hub in Light and Dark and compact Retina rendering. [Header and menu evidence](ide-qa-01/README.md#acceptance-evidence) |
| Thin Designer Undo and Redo glyphs | **PASS** grouped source Undo/Redo through the toolbar and keyboard, followed by an updated native render after each saved revision. The compact toolbar retains accessible icon-only controls. [Source history replay](ide-qa-01/README.md#designer-source-history) |

The revised [owner policy in #100](https://github.com/papercraftgames/estragon-ide/issues/100)
tracks implementation and optional owner verification separately. The owner
can close completed implementation trackers after review and choose when
to run the checklist below. The remaining implementation disposition for
[#37](https://github.com/papercraftgames/estragon-ide/issues/37),
[#31](https://github.com/papercraftgames/estragon-ide/issues/31) and
[#1](https://github.com/papercraftgames/estragon-ide/issues/1) follows the
[native startup evidence for #58](ide-startup-58/README.md). After owner
merge, recommend closing #58 and #37/#31/#1 for their implemented scope.
The [beta.65 integration](ide-perf-103/README.md) delivered #56 and the owner
closed #100. Batch 4 delivered the approved desktop export matrix in #66.

## Outstanding physical and platform checks

- Verify first editable frame and normal restart on the owner's usual
  monitors, including an actual monitor move, Retina scaling, geometry,
  and physical keyboard and IME input. Confirm the chooser on Linux and
  Windows and check native cancellation, rollback and draft recovery.
- Replay audible game and Preview audio on the actual output device and
  controller input on a physical controller. Use the approved reference
  for visual comparison in the owner's layouts.
- Verify Linux and Windows target execution and Apple silicon on native
  hosts. Use the remaining package and export matrix in the
  [engineering evidence](ide-final-02/README.md).
