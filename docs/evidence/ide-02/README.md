# IDE-02 native installation evidence

## Inputs and environment

- Released Estragon `0.1.0-beta.61`, upstream tag commit
  `3c1d975c0062678a8d471bfc5a928497eed8e36f`. Its published ZIP and checksum
  resolved to SHA-256
  `5faea000da4c10a7f1fbdb35758ec4a2beacc92dde1a9a6652669a6f47bd3fb3`.
  [Release assets](https://github.com/papercraftgames/Estragon/releases/tag/v0.1.0-beta.61)
- Official Godot `4.7.stable.official.5b4e0cb0f` Linux x86-64 editor
  executable SHA-256 `f85bbc6b15e22416c7d797cd60b63286dd67b9cb13498847056c18520ae55a75`.
  Its archive SHA-256 is
  `0b1a6c54c2c619c12e169fe9241edda4b81080b519451cec2984bf0d2c6cb73c`.
  [Godot release](https://github.com/godotengine/godot-builds/releases/tag/4.7-stable)
- Debian 12 x86-64 under Docker Desktop LinuxKit 6.12.76, UID 501, Node
  24.22.2 and Yarn 1.22.22. Rendered proof ran under Xvfb at 1280×900×24
  with Openbox and Mesa 22.3.6 llvmpipe. The app used native Godot controls.
  The end-to-end run applied a 230 ms egress delay with `tc netem` on the
  disposable container interface. This kept the real public ZIP transfer
  active long enough to cancel through the UI.

## Commands

The [README](../../../README.md) specifies bootstrap and proof dependencies.
The local proof ran these commands in the isolated Linux environment:

```sh
corepack yarn@1.22.22 node --experimental-strip-types tools/bootstrap.ts \
  /old/Godot_v4.7-stable_linux.x86_64 \
  /old/estragon-0.1.0-beta.61.zip \
  /old/estragon-0.1.0-beta.61.zip.sha256 /proof/ide-02-accept --build-only

ESTRAGON_PROOF_SLOW_NETWORK=1 LIBGL_ALWAYS_SOFTWARE=1 \
  xvfb-run -a -s '-screen 0 1280x900x24' bash -c '
    openbox >"$2/openbox.log" 2>&1 &
    corepack yarn@1.22.22 node --experimental-strip-types tools/prove.ts "$1" "$2" --install-only
  ' bash /old/Godot_v4.7-stable_linux.x86_64 /proof/ide-02-accept
```

The optional `ESTRAGON_PROOF_SLOW_NETWORK` flag runs the cancellation
scenario on a deliberately delayed network. The actual delay was set before
the proof with `tc qdisc add dev eth0 root netem delay 230ms` inside the
disposable test container. It is a contributor proof setting. Full UI and
per-request logs were written under `/proof/ide-02-accept/evidence` and
`/proof/ide-02-accept/data/godot/app_userdata/Estragon IDE Proof/requests`.

A separate runtime restart used Docker `--network none`, a copy of the
saved user preferences and recents, and the same verified cache. Reopen from
Recent projects, run the cached Counter, then switch online and refresh.
The refresh failed with the network disabled and retained the last-good
catalog. [Offline reopen](offline-reopened.png) · [Network fallback](network-fallback.png)

## Acceptance

| Gate | Result |
| --- | --- |
| Public catalog, explicit prerelease, verified download and exact local SDK | PASS · [Catalog summary](catalog-summary.json) and [installed project](network-install.png) |
| Active ZIP transfer cancellation | PASS · [Download](download-in-progress.png) and [cancelled state](cancelled-download.png) |
| Separate native game and existing project worker | PASS · [Counter pointer input](counter-network-run.png), [build receipt](downloaded-counter-build.json) and [runtime log](downloaded-counter-run.log) |
| Offline install, exact lock and source-only reopen | PASS · [Cached lock excerpt](offline-lock.json), [stable generated hashes](generated.sha256) and [regression log](regression.log) |
| Corrupt and incomplete ZIP, wrong or absent checksum, traversal, symlink, unmanaged and conflicting paths, publication contention | PASS · [Negative regression results](regression.log) |
| Toolchain change and failed-candidate rollback | PASS · [Confirmation](toolchain-warning.png), [mapped rejection](toolchain-rejection.json) and [rollback](toolchain-rollback.png) |

An early cancellation test raced a fast public download and completed its
disposable installation before the click. The delayed-network run confirmed
the download stage visually and stopped the actual ZIP request. The
[regression log](regression.log) records the final acceptance run.

## Coverage

The public catalog returned 60 releases across three pages. Beta.61 was the
only release in that catalog with the published ZIP pair. Beta.60 was a real
unavailable release, and no alternate SDK was installed for the proof.
Two project roots independently used the same reviewed SDK and engine.
Both were checked against the release ZIP and the IDE host addon stayed
byte-identical. The failed toolchain change used the same release from a
different source and an intentionally invalid Gogo edit to force real native
validation failure. Cross-version switching, other engine builds, physical
desktop input and an actual GitHub rate-limit response are untested.

Selected-scene export remains tracked in
[Estragon #286](https://github.com/papercraftgames/Estragon/issues/286).
IDE-02 carries the existing worker protocol forward and does not rerun the
IDE-01 export proof. Automatic engine installation is queued with IDE-06.
