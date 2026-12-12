# Released beta.65 and cold GGX completion

[Issue #103](https://github.com/papercraftgames/estragon-ide/issues/103) builds
from owner-merged #102 at `22fd29e14a3bfac096bff2716a6a72b8c4fbff26` on
branch `ide-perf-103`.

## Published SDK

The official `v0.1.0-beta.65` tag and the merged upstream PR #301 both
resolve to `976cb0ceaa5465edebe61b4e354b718b9abe4227`. Both upstream release
workflows passed on that commit.
[Release](https://github.com/papercraftgames/Estragon/releases/tag/v0.1.0-beta.65) ·
[Merge](https://github.com/papercraftgames/Estragon/pull/301) ·
[Standalone workflow](https://github.com/papercraftgames/Estragon/actions/runs/49001481597) ·
[npm workflow](https://github.com/papercraftgames/Estragon/actions/runs/49001481596)

| Reviewed artifact | SHA-256 |
| --- | --- |
| Standalone SDK ZIP | `c52158d467dd0d479ec568314b8c572d4d41dba263fca89cd9941003ff1f224b` |
| Standalone SDK checksum file | `17b3f34759a5f80ae5cf339f247d3fb472572fd6299cb36edc978500dd8c146c` |
| Published scoped npm tarball | `db98c78c17e294166ef1922e680e6193f708acb780f193d277c7ded046e0e768` |

Downloaded the ZIP and checksum with `gh release download v0.1.0-beta.65 -R papercraftgames/Estragon`.
`shasum -a 256` matched both GitHub asset digests and the published ZIP
checksum. The downloaded npm tarball matched the registry integrity. In a
disposable contributor directory, `npm ci --ignore-scripts --no-audit` and
`npm audit signatures` verified its registry signature and provenance. The
signed provenance names `@papercraftgames/estragon@0.1.0-beta.65`, the tag,
`.github/workflows/npm-release.yml` and the same merge commit.
`diff -qr` of the extracted addon path and byte inventories found only the
standalone ZIP's addon-root README and LICENSE. `cmp` matched its MIT
notice with the npm package-root notice.

The independent host and the newest reviewed new-project pair use beta.65.
Catalog revision 6 retains every older pair, capability and engine row.
The existing resolver, verified cache, and explicit toolchain transaction
govern existing locks. Project completion improves when the project itself
uses beta.65. The approved macOS Vulkan Mobile host and all Godot/editor/
template pins continue to apply.

## Native evidence

Intel macOS 26.7.3, AMD Radeon Pro 5300M, Vulkan Mobile, and the exact
official Godot editor `4.7.stable.official.5b4e0cb0f` with binary SHA-256
`445c6f95030e2ca767dd921be1e91bd99e50c3703f91d22a22cd31216c93a80f`.
Verified engine and archive bytes before staging. Ran
`Godot --headless --path "$host" --import --recovery-mode` and
`Godot --headless --path "$host" --script "$bootstrap/build-worker.gd" -- src/Workspace.gogo "$receipt"`.
The host built and validated all 68 sources.

In a separate headless probe, the current IDE worker received the same
`<Rect hei` source and caret in each fixture. With the released beta.65
SDK's profiler active only during `model.candidates`, the call took
425 ms for Counter and 434 ms for the 31-file fixture. Both returned
`height`, read two Scripts and indexed three declarations. Both had
zero `completion.project_items` and `completion.project_classification`
calls. This probe measures the candidate call alone. The worker still
checks the authored scope and exact staged source identity.
[Upstream benchmark and contract](https://github.com/papercraftgames/Estragon/blob/v0.1.0-beta.65/docs/EDITOR_PERFORMANCE.md#resolved-ggx-completion) ·
[PR #102 replay](../ide-final-03/README.md)

The first Gogo-only Counter was created through the IDE's automatic
reviewed selection with networking disabled in its profile. Creation
published a beta.65 lock with the reviewed archive digest and left the
project stopped. Build prompted for trust, passed native validation after
approval and left the project stopped. A separate
`node --experimental-strip-types tools/prove-language.ts ENGINE BOOTSTRAP FIXTURE ZIP VERSION`
replay passed on beta.61 through beta.65. It checks exact SDK identity,
aliased tags, native properties and signals, expressions and UTF-32
definition coordinates against each released archive. The final host
also accepted the exact editor at the existing spaced Unicode path,
reported cancellation, and refused the mismatched executable checksum.

## Ordinary input and visible completion

An intermediate replay traced a warm outlier to two requests for one burst
of input. Godot's frame-driven timer fired after about 28–30 ms for the
partial prefix. The resulting request occupied the worker for about
400 ms while the current prefix queued. The editor now checks a monotonic
deadline for the existing 45 ms interval. Manual completion and the
native text and caret paths keep their existing behavior. All staged
source, tool identity and stale-result checks remain in the worker flow.

For the native replay, each process restored a fresh disposable project
containing the lock, project configuration and authored sources. Each
profile began with only its exact SDK in the cache and no prepared
language mirror. The production restore could start its ordinary worker
preparation. The first measured query used macOS key events to type
`hei` into the shipped Counter's explicit `Rect` alias. The larger
fixture adds the same 30 unrelated authored files as the #102 replay.
The harness used native Return to accept `height`, checked the reply's
SDK version and digest against the active buffer, and confirmed that
the project lock remained byte-identical. Warm samples repeated the
same edit in the owned process. Visible timing runs from the delivered
final keystroke to the first popup draw, with Return-to-edit draw
measured separately.

| Native fixture | First popup with beta.64 | First popup with beta.65 | Beta.65 warm popup p95 | Beta.65 warm Return p95 |
| --- | ---: | ---: | ---: | ---: |
| Counter | 2.02 s | 2.20 s | 134 ms | 32 ms |
| 31 authored files | 5.76 s | 2.24 s | 168 ms | 82 ms |

Both SDKs ran in the same final IDE build. Each first measurement is one
cold process per row and SDK. Beta.65 shows the same order of cold latency
on both fixture sizes. Two beta.65 warm series returned and accepted all
20 suggestions each. Delivered final-key-to-buffer-change p95 was 11 ms
on Counter and 10 ms on the 31-file fixture. The beta.65 Counter first
request took about 25 ms to prepare and send after the automatic trigger.
The roughly 2.09 s from send to reply includes the still-starting owned
process and the query. The separate candidate profile above isolates the
SDK's own work.

The staged native driver ran with
`ESTRAGON_IDE_PROFILE=1 Godot --path "$host" --audio-driver Dummy --rendering-method mobile --script /private/tmp/estragon103/replay.gd -- "$bootstrap" "$engine"`.
Raw commands, ZIP/provenance records, receipts, journals and input logs
are in `/private/tmp/estragon103`. No packaged Windows or Apple silicon
runtime replay was performed for this change.

## Owner disposition

After merge, recommend closing #56 and the consolidated #100 implementation
tracker. The released worker removes the project-size-dependent cold
classification, and the IDE preserves the warm targets. #102 covers the
earlier Build and editor-probe changes. Keep #58 open for the separate
usable-startup target. The [cumulative checklist](../cumulative-owner-acceptance.md)
continues tracking optional owner verification.
