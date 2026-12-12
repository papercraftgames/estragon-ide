# Revised #100 implementation

[Owner directive](https://github.com/papercraftgames/estragon-ide/issues/100) ·
branch `ide-final-03` · reviewed baseline
`55d5c1bc35f737b2187343762807e462d4b3e2c5` (owner-merged PR #101).

## Native workbench

A diagnostic copy of the pinned beta.64 compositor measured how much
Build transition time went to named signal validation. One baseline
transition spent 2.45 s in two drains with 689 preflighted elements.
The native handler lookups accounted for 2.00 s of that interval. Each
lookup obtains the target's full method list. The probe used a
disposable copy of the SDK and left the shipped upstream runtime intact.

The Workspace and EditorPane now connect their retained controls once
during native setup. GGX still owns layout and bound properties. Project
Settings and Export load their script on Godot’s resource thread and
mount their native controls on first use. The live controls are retained
when switching away. [Godot ResourceLoader](https://docs.godotengine.org/en/4.7/classes/class_resourceloader.html) The Output view receives its own
transcript, and Build rereads open documents for conflicts without
rebuilding the file tree for each check. Authorization, source saving,
snapshot verification and execution remain in the existing Build workflow.

## Exact source tooling

A reviewed restored project with a known pinned editor starts private
SDK preparation as soon as saved session state is loaded. The editor
adopts that service for the same project, payload, cache and binary.
An idle worker can start from the verified mirror without receiving an
obsolete request. The latest source buffers, lock and class index are
checked by the normal request path. The worker reuses the source scope
already discovered for a completion request, and loads format tooling
on demand. Changing project or exact tool context cancels or replaces
the preparation through the existing bounded worker lifecycle.

The explicit editor chooser allows one eight-second version probe after
verifying the reviewed binary digest. Two seconds remain the limit for
automatic discovery. The bounded extension covers the observed four
to five seconds spent starting a fresh pinned copy. Each loop checks
cancellation and signals the owned child when cancelled or timed out.
The previous selection stays available until the replacement verifies.

## Verification policy and linked issues

Batch 4 completed #66's approved export matrix. It can be closed after
owner review. Remaining Linux-host, Windows/Linux target, Apple silicon
and physical device replays are optional. The existing [cumulative
checklist](../cumulative-owner-acceptance.md) carries these checks and
the original #37/#31/#1 scope. Review those trackers against the actual
implementation gaps recorded in #100.

## Pinned local environment

Intel Retina macOS 26.7.3, Godot `4.7.stable.official.5b4e0cb0f`,
binary SHA-256
`445c6f95030e2ca767dd921be1e91bd99e50c3703f91d22a22cd31216c93a80f`,
and Estragon host beta.64 ZIP SHA-256
`cf54f9e48de81ef0653aac8dce00af5bf2b3bffc0353b3a99aa4e5bf373ff292`.
The native host smoke used the existing Mobile renderer and independent
beta.63 project locks. Raw local proof is under `/private/tmp/ide100-revised`.

## Focused observations

A matched 31-file Build command replay measured 18 composition jobs and
689 preflighted elements on the merged host, and seven jobs and 340
elements after the split. The drain fell from 2.27 s to 204 ms. The
acknowledgement frame was 34 ms from dispatch. The candidate completed
Build with Output collapsed, observed 35 native caret draws with a
4.8 ms p95 from delivered input, and left the target stopped. This
sample covers the delivered events, including the ordinary build period.

The first ordinary native GGX completion after offline restore reached the
popup in 1.93 s for Counter and 5.89 s for 31 files, with a real Return
acceptance in both. Five subsequent warm trials on each fixture stayed
inside the previous 200/350 ms goals. These first-edit trials used fresh
application profiles with the exact archives restored into the usual
cache directory. The first edit superseded the in-flight verified
preparation. The replacement request then reused the isolated worker.

A diagnostic worker measured 0.41 s inside the locked SDK candidate call
on Counter and 3.52 s on the 31-file fixture. The latter spent 3.21 s in
the pinned project-component inventory for a GGX property request.
The reviewed SDK resolves the authored alias by consulting the project
inventory before falling back to the exact addon path. Optimizing that
resolver within the SDK would remove the unrelated inventory cost for
an existing verified addon alias. That needs an upstream change and a
reviewed SDK update. Host preparation, revision checks and normal
compiler authority continue to apply.

The first exact editor probe passed with the copied Universal 2 bundle
at a path with spaces and Unicode in 7.36 s including checksum
verification. The test also exercised cancellation and a checksum
mismatch. The existing beta.61–.64 worker proof passed, including
native completion, import planning and Unicode definition. Formatting
also succeeded on beta.63 using its on-demand tool.

The review payload uses the existing approved Mobile renderer. The
two-second startup goal and worker-cold completion in the larger
fixture remain engineering work. After merge, recommend closing #66
and the Build transition work in #76. Keep #56 and #58 as the concrete
performance items in the cumulative #37/#31/#1 review. Optional device
and platform checks are tracked separately.

The matched mobile editor-host baseline reached its restored workspace
at 8.88 s and drew the first delivered edit 1.82 s after the key. The
review-stage replay reached the restored workspace at 6.41 s and drew
the first edit in 73 ms. The prior fixture restored two tabs and the
fresh candidate profile restored its entry tab. The bare pinned Mobile
editor with no IDE scene reached its script at 2.54 s. Loading the host
scene and composing the remaining workbench still add startup time.

Focused commands used the pinned native `build-worker.gd`, then ran
the staged app with `ESTRAGON_IDE_PROFILE=1` and the existing native
input replay. The packaged resource check exported an all-resources PCK
and loaded the deferred Project Settings script from that pack using
Godot's resource loader. Full desktop package and target runtime replays
remain optional under the revised owner directive.
