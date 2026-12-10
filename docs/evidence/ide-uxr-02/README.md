# IDE-UXR-02 · Reviewed project toolchains

[Issue #11](https://github.com/papercraftgames/estragon-ide/issues/11) ·
[Approved Toolchains reference](../../design/approved-ux/previews/toolchains.png) ·
[Catalog contract](../../../catalog/README.md) ·
[ADR 0016](../../DECISIONS.md#adr-0016--reviewed-project-toolchain-compatibility)

Candidate branch `ide-uxr-02-toolchains`, implementation commit `7729b0a`.
The acceptance gate is owner review and merge.

## Exact inputs

Linux x86-64, Debian 12, X11 with Xvfb and Openbox, Mesa 22.3.6 llvmpipe,
Node 24.22.2. The host uses the official Godot 4.7 editor
`4.7.stable.official.5b4e0cb0f` and Estragon `v0.1.0-beta.61`. The project
editor was acquired separately in an empty IDE cache during the proof.

| Artifact | SHA-256 |
| --- | --- |
| Linux Godot 4.7 editor executable | `f85bbc6b15e22416c7d797cd60b63286dd67b9cb13498847056c18520ae55a75` |
| Linux Godot 4.7 editor ZIP | `0b1a6c54c2c619c12e169fe9241edda4b81080b519451cec2984bf0d2c6cb73c` |
| Estragon beta.61 ZIP | `5faea000da4c10a7f1fbdb35758ec4a2beacc92dde1a9a6652669a6f47bd3fb3` |
| Estragon beta.62 ZIP | `af3b7ea9b2cf4311833a18bb29125212a0e02d8af7beff9f1d8599b5cc995353` |

[Official Godot 4.7 assets](https://github.com/godotengine/godot-builds/releases/tag/4.7-stable) ·
[Official beta.61 assets](https://github.com/papercraftgames/Estragon/releases/tag/v0.1.0-beta.61) ·
[Official beta.62 assets](https://github.com/papercraftgames/Estragon/releases/tag/v0.1.0-beta.62)

## Reproduction

Use disposable absolute paths. The first run prepares a revision-1 seed
containing the already reviewed beta.61 pair from the candidate seed. It
hashes the host editor, compiled workspace and independently pinned host
SDK before launching the same host for all four runs. The revision-2
fixture wraps the exact proposed catalog in a GitHub Contents envelope with
the correct Git blob ID. The native probe passes it through the production
HTTP completion and compatibility validator. The rate-limit response is
also a fixture. The editor and both SDKs use real official HTTPS downloads
and the normal native acquisition paths.

```bash
engine=/pins/native/Godot_v4.7-stable_linux.x86_64
sdk=/pins/native/estragon-0.1.0-beta.61.zip
stage=/tmp/uxr02-final
profile=/tmp/uxr02-proof-b
node --experimental-strip-types tools/bootstrap.ts "$engine" "$sdk" \
  "$sdk.sha256" "$stage" --build-only
for mode in full offline visual tampered; do
  xvfb-run -a -s '-screen 0 1600x1024x24' bash \
    docs/evidence/ide-uxr-02/replay.sh "$mode" "$profile" "$stage" "$engine"
done
```

The canonical catalog URL can return 404 before the owner publishes the
file on main. End-to-end retrieval of that published revision is pending
the merge. The production catalog supports a single reviewed Godot release
per seeded platform. The current engine cache retains the existing 4.7
location. The released host engine, host SDK, export templates and project
runtime platforms retain their independent pins. Source-only Open still
requires a separate trust action before Build, Run, or Preview.

## Verification

| Check | Result |
| --- | --- |
| Pinned Linux bootstrap | PASS. The released host compiler validated 33 authored scripts. |
| Cold Create and cache reuse | PASS. Native setup acquired and checked the official editor and beta.61 SDK, then reused the editor for beta.62. A later Create reused both cached artifacts. |
| Data-only update | PASS with the proposed Contents fixture. The same compiled host resolved beta.62 from revision 2. Binary and host SDK SHA-256 checks stayed identical. |
| Cancellation and retry | PASS. Cancellation removed the owned transfer stage and left the project destination unused. The next automatic setup succeeded. An injected HTTP 429 displayed the retry interval and a subsequent real download succeeded. |
| Integrity and policy | PASS. Invalid Git blob, unknown catalog envelope and unreviewed version were rejected. An older revision was ineligible. Corrupt SDK and engine archives were rejected. Offline and disabled-download policies stopped missing-artifact setup without creating a project. |
| Exact switch and rollback | PASS. Real native builds switched between beta.61 and beta.62 after explicit trust. A malformed authored file caused the next switch to fail and the previous lock, addon and generated output hashes were retained. |
| Restart and manual setup | PASS. Both projects reopened with their exact locks offline. A local official SDK ZIP and matching checksum worked offline. Opening source launched no project worker. Explicitly trusted Run used beta.62 and Stop ended the process. |
| Cached catalog integrity | PASS. The reviewed catalog survived restart. An edited cache record failed authentication and the seed supplied compatibility. |
| Local packaging | PASS. The Linux, Windows and macOS archives contained the seed and passed package, renderer and checksum inspection using the pinned Linux tools. |
| Canonical catalog publication | BLOCKED pending owner merge. The code checks the production endpoint, and the candidate response was replayed locally. |
| Windows and macOS runtime | UNTESTED. Host and project archive verification does not require native runtime execution on those platforms. |
| Other Godot versions and simultaneous cold downloads from multiple IDE processes | UNTESTED. The seed contains one engine release. Cache publication rechecks a matching destination if another process published it first. |

[Full Linux log](native-full.log) · [Offline, visual and integrity log](native-followups.log) ·
[Pack inspection and archive hashes](package.log)

Packaging used a clean checkout of the implementation commit with the
official Godot 4.7 export template archive (SHA-256
`9714459dc071907c0f3d5f17d608faf69e7cda21331fc5d39c4503ffa4e99eec`).
The archives were built locally for inspection.

```bash
node --experimental-strip-types tools/package-linux.ts "$engine" "$sdk" \
  "$sdk.sha256" /pins/templates/Godot_v4.7-stable_export_templates.tpz \
  /tmp/uxr02-dist --all --preview-version ide-v0.1.0-beta.5
(cd /tmp/uxr02-dist && sha256sum --check SHA256SUMS)
```

### Native captures

The 1440 × 900 captures use 100% scale. The 1024 × 768 captures use 125%.
Toolchains follows the reference section order with native controls and
live component identities. The view adds a visible offline control and
catalog status, and scrolls for the smaller window. The proof compares
real rows and controls with the approved screenshot.

| View | Light | Dark |
| --- | --- | --- |
| Installed, 1440 × 900 | [Capture](toolchains-light.png) | [Capture](toolchains-dark.png) |
| Installed, 1024 × 768 at 125% | [Capture](toolchains-light-smaller.png) | [Capture](toolchains-dark-smaller.png) |
| Available, 1024 × 768 at 125% | [Capture](toolchains-available-light.png) | |
| Toolchains policy, 1024 × 768 at 125% | [Capture](policy-light-smaller.png) | |
