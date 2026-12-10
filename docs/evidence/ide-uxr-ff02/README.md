# IDE-UXR-FF02 · Catalog refresh and exact-lock recovery

Branch `ide-uxr-ff02-catalog-recovery` starts at
`c07fc4b827cddd1a68e8da3517978f85640f0489`, the owner merge of PR #48.
Implementation commit `3f069b370ce079b54e37ca818832bffc68786876`.
[Issue #43](https://github.com/papercraftgames/estragon-ide/issues/43) ·
[ADR 0021](../../DECISIONS.md#adr-0021--reviewed-catalog-refresh-and-exact-lock-recovery)

## Baseline and authority

On the merged host, the [baseline probe](baseline.gd.txt) observed an online
auto-resume enter exact setup with `busy=true` and return to the editor.
Three seconds after idle it had started zero catalog requests and still had
no HTTPS receipt. Code review also found that a competing setup cancelled
the active catalog request without recording pending work.

The current host uses one pending refresh around exact setup and native
Run. The scheduler starts on idle, leaves one delayed retry after a
temporary failure, and honours explicit offline and cancel. The automatic
path fetches the reviewed catalog. A manual refresh also discovers upstream
release listings for the toolchain inventory. Pin approval comes from
the reviewed catalog served by the canonical GitHub HTTPS route. It checks
the blob, schema, revision and immutable identities. The profile's HMAC
authenticates local persistence. A valid but unknown pin blocks execution
until a reviewed catalog contains the pair. A known pin with a different
digest is an invalid lock.

The live native checks used the production client and accepted revision 2,
blob `432f38cc0eb7a9bd2157c57f6b242393a5d96518` from GitHub Contents.
The isolated revision 3 fixture simulated protocol-compatible new catalog
data, changed identities, rollback and HTTP failure. Its synthetic stable
and beta tags and Godot pin only exercise selection. No package was
acquired for those fixture identities.
[Canonical contents response](https://api.github.com/repos/papercraftgames/estragon-ide/contents/catalog/toolchains.json?ref=main) ·
[Catalog contract](../../../catalog/README.md)

## Linux setup

Debian 12 Linux x86-64 in Docker with Node 24.22.2, Xvfb, Openbox and Mesa
llvmpipe. Default screenshots use 1440×900 logical pixels. The additional
compact fallback capture requests 880×680 with the Dark theme. The replay
uses the native Gogo host and restores verified input bytes from local caches.
The managed beta.62 creation and the two-instance beta.61 race use the
official SDK download path.

| Input | SHA-256 |
| --- | --- |
| Godot `4.7.stable.official.5b4e0cb0f` Linux editor | `f85bbc6b15e22416c7d797cd60b63286dd67b9cb13498847056c18520ae55a75` |
| Estragon `v0.1.0-beta.61` host and project ZIP | `5faea000da4c10a7f1fbdb35758ec4a2beacc92dde1a9a6652669a6f47bd3fb3` |
| Estragon `v0.1.0-beta.62` project ZIP | `af3b7ea9b2cf4311833a18bb29125212a0e02d8af7beff9f1d8599b5cc995353` |

```bash
engine=/pins/native/Godot_v4.7-stable_linux.x86_64
sdk61=/pins/native/estragon-0.1.0-beta.61.zip
sdk62="$HOME/uxr03-proof-e/cache/estragon-ide/af3b7ea9b2cf4311833a18bb29125212a0e02d8af7beff9f1d8599b5cc995353.zip"
stage=/tmp/ff02-e
work="$HOME/ff02-proof-e"
evidence=docs/evidence/ide-uxr-ff02
node --experimental-strip-types tools/bootstrap.ts "$engine" "$sdk61" \
  "$sdk61.sha256" "$stage" --build-only
bash "$evidence/replay.sh.txt" "$work" "$stage" "$engine" "$sdk61" "$sdk62" suite
bash "$evidence/replay.sh.txt" "$HOME/ff02-race-e" "$stage" "$engine" "$sdk61" "$sdk62" race
```

The suite first launches the unchanged distributed seed. It then copies
the same compiled host and supplies older seed data to simulate a host
shipped before the beta.62 review. Native prints confirm byte-identical
generated Workspace scripts. The [catalog probe](catalog.gd.txt)
drives Welcome, setup and project commands. The [shared-cache probe](shared-cache.gd.txt)
uses two distinct native profiles and one dependency store.

The baseline used the prior native stage `/tmp/ff01-i` with the production
sources from post-#48 main. It ran the pinned engine with
`--path "/tmp/ff01-i/IDE host" --audio-driver Dummy --script "$proof/probe.gd" -- /tmp/ff01-i/bootstrap "$engine"`
inside Xvfb. Its disposable preferences set online, reopen enabled and
`last_project` to the exact beta.61 Counter used for the baseline.

The recorded run used the suite's current and Welcome modes in
`$HOME/ff02-proof-e`. Subsequent modes ran in `$HOME/ff02-followup-e`
with copies of the disposable projects, verified dependency cache and
Welcome profile. They used the same generated host and the older seed.
The visual recapture ran the fixture mode in `$HOME/ff02-fixture-e`.

## Results

| Native check | Result |
| --- | --- |
| Pinned host bootstrap, 37 validated outputs | PASS |
| Authentic HTTPS welcome and auto-resume, one request after exact setup | PASS |
| Refresh interrupted by acquisition, coalescing, explicit cancel and offline cancellation | PASS |
| Both real project locks, cold beta.62 setup, exact beta.61 override and cached offline reopening | PASS |
| Exact unknown-lock recovery and altered known-digest rejection | PASS |
| Stable versus prerelease and SDK-first/engine-second ordering in the controlled revision | PASS |
| Malformed, rollback and modified existing digest rejection, stale fallback and bounded retry | PASS |
| Trusted beta.62 Run and queued refresh after Stop, with an unchanged lock | PASS |
| Two concurrent cold beta.61 SDK acquisitions, competing cancellation, verified winner and clean stages | PASS |
| Engine discovery rejects wrong bytes before probing the executable | PASS |
| Concurrent engine archive publication, Windows and macOS runtime, portable repackaging | UNTESTED |

[Native log](native.log) ·
[Toolchains live revision](catalog-live.png) ·
[Unknown exact lock](unknown-lock.png) ·
[Fallback with controlled catalog data](local-recommendation.png) ·
[Compact dark fallback](local-recommendation-compact.png)
