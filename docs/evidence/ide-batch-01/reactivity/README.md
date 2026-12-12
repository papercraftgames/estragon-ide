# PR #92 architectural follow-up

[#88](https://github.com/papercraftgames/estragon-ide/issues/88) compares the monolithic declarative review head A (`265cb39`), the direct-property review head B (`cf3dc3a`), and candidate C. The [earlier ledger](../review-follow-up/README.md) has the full 20-trial A/B runs and remaining native limitations. The [cumulative ledger](../../cumulative-owner-acceptance.md) carries hands-on acceptance to the end of Batch 4.

## Ownership audit

| Change reviewed | Authority in candidate C |
| --- | --- |
| Cursor text, general status text and tooltip in Workspace | The independently composed StatusStrip owns its bindable cursor and message. Workspace routes events to those fields and reads the current message through its existing status API. The Project Tools view receives the notice through its own bindable input while open. Parent markup supplies structural context, project label and version. |
| Welcome readiness setter | The existing WelcomePane owns its bindable readiness. Workspace computes the result from the verified tools and assigns it directly to that child. |
| Source header and Outline document state | The existing editor transaction computes the state once in a stable SourcePresentation model. SourceHeader and SourceOutline read it in their own GGX views. The header keeps its recovery/reload signals and native margin footprint. |
| Problems and Symbols empty views and list visibility | ProblemsPane and SourceOutline declare empty text and visibility using their own counts and the model's authority string. The retained native ItemLists own item payloads, metadata, selection, sizing and focus. EditorPane still validates and supplies the underlying source data. |
| Designer availability and diagnostics | The Designer-specific bindable projections are updated while the Designer is active. Source-only authority updates go through the model and do not invalidate EditorPane. |
| Startup visibility and engine input | The root owns native geometry, frame ordering and the startup overlay lifecycle. Hiding the overlay is the only visibility writer. Engine path text initializes a native editable field, which continues to own the live user input. |
| Chooser, CodeEdit and language requests | The previous changes are native focus/dialog lifecycle, actual text/caret/undo/completion operations, and optional diagnostics. These are retained. |

The StatusStrip remains a native PanelContainer. Source presentation views refer to retained Godot widgets, with child render completion used only to ensure named native lists exist before workspace setup. No SDK changes were used. [Pinned reactivity contract](https://github.com/papercraftgames/Estragon/blob/v0.1.0-beta.61/docs/CORE01_REACTIVITY.md) · [Named components and lifecycle](https://github.com/papercraftgames/Estragon/blob/v0.1.0-beta.61/docs/COMPONENT_IDS.md)

## Same-pin comparison

The fixture is authored in [Fixture.gogo](Fixture.gogo) and [FixtureStatus.gogo](FixtureStatus.gogo). It mounts 240 retained rows and alternates presentation of one changing label. Each variant gets the same 30 updates. The fixed row descriptions are cached in the monolithic case. The profiler counts actual realized work in the pinned runtime. Layout counts come from the observed native containers' `sort_children` signals.

| Fixture variant | Parent / child commits | Normalized / preflighted / reconciled elements | GGX property writes | Observed layout passes | X11 median update → draw | Cocoa median update → draw |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| A · monolithic binding | 30 / 0 | 7,350 / 7,350 / 7,350 | 30 | 1 | 84.0 ms | 79.5 ms |
| B · native setter | 0 / 0 | 0 / 0 / 0 | 0 | 1 | 5.4 ms | 0.5 ms |
| C · independent GGX view | 0 / 30 | 30 / 30 / 30 | 30 | 2 | 7.5 ms | 1.8 ms |

The zero in B counts GGX work. The native label still changed on all 30 updates. A's median computation time was 77–78 ms with about 0.2–0.3 ms in view evaluation. C's median computation time was 1.2–1.3 ms with about 0.1 ms in view evaluation. The runtime exposes element counts and total computation and view times. It does not expose separate elapsed clocks for normalization, preflight and reconciliation. The fixture checked exact text, row and label identity, and no additional work during five idle frames.
[X11 fixture](fixture-x11.log) · [Cocoa fixture](fixture-cocoa.log)

Reentry retained the same label and row container in all three X11 variants
and applied the next update. A separate alternating-width series observed
native sort notifications at median wall times of 121.5 ms for A, 0.29 ms for
B and 2.27 ms for C. This interval includes native scheduling and composition.
[X11 reentry and layout replay](fixture-layout-x11.log) ·
[Cocoa reentry and layout replay](fixture-layout-cocoa.log)

### IDE composition and input

The IDE scope replay starts after exact source analysis and quiet host
frames. It delivers 20 cursor reports through the real Workspace handler.
The same native label survives all 20 updates.

| IDE variant | Workspace / EditorPane / StatusStrip commits | Normalized / preflighted / reconciled elements | X11 cursor draw p50 / p95 | Cocoa cursor draw p50 / p95 |
| --- | ---: | ---: | ---: | ---: |
| A | 20 / 0 / — | 2,900 / 2,900 / 2,900 | 709 / 814 ms | 588 / 680 ms |
| B | 0 / 0 / — | 0 / 0 / 0 | 34 / 43 ms | 1.8 / 3.9 ms |
| C | 0 / 0 / 20 | 140 / 140 / 140 | 38 / 45 ms | 6.2 / 9.1 ms |

On both hosts, changing the shared document state and source authority
in C committed SourceHeader, SourceOutline and Problems once each. It
preflighted 32 elements and made five property writes with no Workspace,
EditorPane or StatusStrip commit. The rendered labels agreed with the
model and both native lists retained identity.
[X11 A/B](ide-x11-ab.log) · [X11 C](ide-x11-c.log) ·
[Cocoa A/B](ide-cocoa-ab.log) · [Cocoa C](ide-cocoa-scope.log)

In the separate three-trial X11 profiling replay, each warm edit through
Return on A ran three views and processed 435 elements. B made no GGX
commits in the sampled interval. C ran two to three child views and processed
14–21 elements across the sampled Counter and 31-file trials. Profile snapshots retain the
per-trial render cache, preflight, reconciliation and property-write
counters. The 20-trial timings below ran with that profiler disabled.

| Native automatic completion | A popup p95 | B popup p95 | C popup p50 / p95 / max | C Return → edit draw p95 | C worker-cold |
| --- | ---: | ---: | ---: | ---: | ---: |
| X11 Counter | 833 ms | 155 ms | 139 / 152 / 152 ms | 97 ms | 3.84 s |
| X11 31 files | 774 ms | 161 ms | 162 / 186 / 223 ms | 132 ms | 8.77 s |
| Cocoa Counter | 1,254 ms | 134 ms | 101 / 123 / 133 ms | 91 ms | 4.70 s |
| Cocoa 31 files | 882 ms | 152 ms | 147 / 159 / 166 ms | 123 ms | 12.82 s |

All 40 warm C trials on each host displayed the authoritative suggestion
and accepted it with Return. X11 also delivered the complete 16-key burst
and native wheel movement in both fixtures. These warm figures preserve
the 200/350 ms popup goals. Worker-cold performance remains a separate
limitation. The software-rendered X11 editing and input bursts still have
draws above 50 ms. [Cocoa completion](ide-cocoa-completion.log) · [X11 completion](ide-x11-c.log)

Two alternating Cocoa warm seven-tab resumes drew the editor in 8.84 and
8.72 s on B and 9.13 and 8.40 s on C. C drew the first edit 42 and 39 ms
after receiving the key. The small sample shows no consistent startup
shift. The two-second startup target and time between visible editor and
first delivered input remain open. The earlier unpaired C repeat reached
the editor at 11.83 s and is kept as a separate observation.
[Paired Cocoa startup](ide-cocoa-startup-paired.log) ·
[Separate Cocoa repeat](ide-cocoa-resume.log)

The final native build validated all 45 authored host sources. The focused
Linux replay passed 83 workbench, keyboard, geometry, context-menu and
GTK chooser checks. The separate X11 resume opened seven tabs and drew
the first edit with the project process stopped. A forced quit and fresh native
process recovered an unsaved buffer and preserved its authored file. The known Cocoa
accepted-selection callback failure remains an engineering gate. Final
hands-on coverage is in the cumulative ledger.
[Focused Linux replay](x11-regressions.log) · [Draft recovery](x11-recovery.log) · [Cocoa chooser blocker](../review-follow-up/README.md#native-chooser)

## Upstream disposition

Candidate C uses the existing independent-host contract. The fixture still shows a cost when an application must keep a large view in one host. Dirtying one nested render helper reaches the host, and cached row descriptions still go through normalization, preflight and reconciliation. The IDE can place its frequent presentation updates in independent hosts without requiring a runtime change for this path. The [upstream proposal](upstream-proposal.md) records the narrower optimization opportunity for owner disposition. No upstream issue, patch, pin change or release is required for this candidate.

## Reproduction

Use the exact [reviewed pins and environments](../review-follow-up/README.md#environment). The native build worker is the same entry point as the existing bootstrap. Preserve the original A and B compiled stages and use fresh fixture directories and disposable profiles per completion case.

1. Copy a staged host's reviewed Estragon addon and `gogo.config.json` into a new disposable Godot project. Put the fixture's two `.gogo` files in `src`. Copy the [fixture probe](fixture-probe.gd.txt) to an absolute `.gd` path. On Cocoa set `renderer/rendering_method="forward_plus"` and an isolated test application name. On X11 use Compatibility under Xvfb.
2. Compile the fixture with the pinned native engine using `"$engine" --headless --path "$fixture" --script "$stage/bootstrap/build-worker.gd" -- src/Fixture.gogo "$receipt"`. Run the compiled project with `"$engine" --path "$fixture" --audio-driver Dummy --script "$probe"`. The fixture's reports include retained identities and idle counters.
3. Compile each IDE revision using the [native bootstrap commands](../README.md#environment-and-procedure). Copy the [IDE probe](ide-probe.gd.txt) to an absolute `.gd` path. Use the [pinned native replay setup](../review-follow-up/README.md#reproduction) with `BATCH_MODE=completion BATCH_TRIALS=20`. Run the scope probe with `BATCH_MODE=scope` after seeding the disposable 31-file resume profile. It waits for settled analysis and quiet host frames, then changes only the cursor and, in C, the source presentation model. Use `ARCH_PROFILE=1 BATCH_TRIALS=3` in a separate completion run for whole-path counters. Run `node ../review-follow-up/summarize.mjs <log>` for nearest-rank timings.
4. Compare the focused `workbench`, `keys` and `paths` native replays using the existing [Batch 1 command](../README.md#environment-and-procedure). Run the existing [forced-quit and recovery modes](../../ide-uxr-07/README.md) against a copy of the warmed fixture. The local harness copy pointed its Counter path at `Batch 88 Counter`. The Linux CI job retains its reviewed timeout and pins.
