# IDE-SDK-DISCOVERY-02 · Automatic project SDK discovery

[Issue #124](https://github.com/papercraftgames/estragon-ide/issues/124) ·
Branch `ide-sdk-discovery-124` · owner-merged base
`90a90481ae5154459a0f1fd2555440d5bda8143a` · implementation
`1ca66660ee35c646007846f305bec4f782effa17` · final cold-open diagnostics
`9c2105d8e1b26ea52f911f9b0ede2c4e918cb6df`

The IDE consumes the schema 1 descriptor published by SDK #319. The
bundled and legacy catalog is still revision 10 with beta.69 as its last
SDK. The IDE host remains pinned to beta.68.

## Exact inputs

The official beta.70 tag resolved to
`b2fae626b809f50cb52abb8b6b8adf191bb086c7`. Both workflow attachments and
the three official asset bodies were verified against the GitHub release
metadata. [Release](https://github.com/papercraftgames/Estragon/releases/tag/v0.1.0-beta.70) ·
[Tagged contract](https://github.com/papercraftgames/Estragon/blob/v0.1.0-beta.70/docs/SDK_RELEASE_DISCOVERY.md) ·
[Attachment run](https://github.com/papercraftgames/Estragon/actions/runs/49149935275)

| Artifact | SHA-256 |
| --- | --- |
| beta.70 SDK ZIP (1,055,405 bytes) | `696705f07923cc82b26f296ffd3738b1dad7c7a501d7ca29186c0d075f82123f` |
| beta.70 sidecar (93 bytes) | `e4c4cc7a9295fee527a3cc0f52f78ddbe4461ce5f025b38b438736e55f14f2cd` |
| Published beta.70 descriptor (798 bytes) | `60f793d9ea84517276f6011191da8a4e421e762b6b767b97db1dfc83c7bf2acd` |
| Producer beta.69 descriptor preview | `9415bf45acb2bfed0b5ce6460c90995dd342c3b7ed5aa37710f6042be7d60115` |
| beta.69 SDK ZIP | `be7bd8493289cb7fa1e43294d9d6e0b6161d6e2930dcffbe538910cf4ce3d994` |
| beta.69 sidecar | `dc891378558b2892656e3a9e2ee6e52c67de3c09e863b68d09fd093b2aadf55b` |
| beta.68 host SDK ZIP | `a588401d6e4a7fc80e7009db0d486e6523a18d0bed96edd1f62b1644c41a1d9f` |
| beta.68 sidecar | `b007a8ba3181f2def0b68b071a8983a301653ab9990a040a503c38bea08f5f28` |
| Godot Linux x86-64 `4.7.stable.official.5b4e0cb0f` editor | `f85bbc6b15e22416c7d797cd60b63286dd67b9cb13498847056c18520ae55a75` |
| Godot Linux x86-64 release template | `3154bb4465f616e24b811dd576e9230022872cd80f8d5ab854efed2716b926d4` |

The beta.69 descriptor is the [producer-generated preview at the beta.70 tag](https://github.com/papercraftgames/Estragon/blob/v0.1.0-beta.70/tests/compatibility/fixtures/sdk-beta69/estragon-sdk.json).
Its referenced ZIP and checksum are official beta.69 artifacts. The
descriptor itself was used only as a local test response, with no GitHub
release attachment, and beta.69 retains its legacy catalog authority.
The larger simulated inventory uses synthetic metadata to exercise the
picker and caching boundaries. Only the real beta.70 ZIP was installed
through the new live publisher path.

The producer's earlier beta.69 baseline recorded a Godot 4.7 stock-editor
indexing timeout, a current-buffer save assertion on retry, and an X11
hold timing assertion when another repeat occurred between the sample and
mouse-up. Those were separate upstream baseline runs. This IDE replay
samples the actual hold and checks for no activation after the up event.
[Upstream baseline findings](https://github.com/papercraftgames/Estragon/blob/v0.1.0-beta.70/docs/evidence/SDK_DISCOVERY_01.md#native-capability-baseline)

## Replay

Ubuntu 24.04.5 x86-64 under Lima, Node 24.16.0, Xvfb at 1440×1000,
Openbox and software Mesa OpenGL. The graphical replay used xdotool
and a local ALSA null device. The native engine and template were reused
from the exact reviewed caches. Build the host with the existing bootstrap
and supply the native release template to the usual Linux export preset.
The proof version was `0.0.0-discovery-proof`. This was a local packaged
candidate using the production Gogo sources and shipped workers. The
clean native bootstrap validated 76 Gogo files. Its generated scripts and
scenes matched the packaged candidate byte for byte, with generated UID
and source-map sidecars excluded from the comparison. The exported executable's
SHA-256 was `bf65c51e1218f44c17281715220139128b285d5fa80d28fb97d64fb4555bb521`.

## Results

The corrected installed executable started with an empty profile and
discovered the published beta.70 descriptor. Toolchains recommended it
while the reviewed legacy catalog remained at revision 10. The same
executable opened a disposable beta.69 Counter and acquired beta.70
from GitHub through **Change versions**. The source digest matched
before and after. Activation retired old generated output and made
zero application Build requests. An explicit trusted Run rendered the
Counter and advanced it to Count 5 during a real X11 sustained hold.
The executable, beta.68 host ZIP and Linux release template digests
matched again afterward.
[Automatic discovery](captures/auto-discovery.png) ·
[Exact activation](captures/activated.png) · [Held Counter](captures/counter-held.png) ·
[Installed-client log](installed-client.log) · [Native replay log](native-replay.log)

| Scenario | Result |
| --- | --- |
| Canonical beta.70 activation | With the actual downloaded ZIP, all 256 installed member hashes matched the exact lock. Saved invalid Gogo activated with zero application worker phases, zero new Build requests and no execution-trust prompt. The new worker identified the mapped invalid attribute. |
| Native capabilities | Completion offered the Button hold contract. Explicit Build produced a source map. Live View applied a retained update after trusted Run. The native Preview returned the selected Button's authored site. Find Usages and managed rename resolved the handler reference and declaration using beta.70. |
| Storage and exact reopen | The live profile reopened offline with its authenticated receipt and byte-identical lock. A fresh profile fetched the exact beta.70 tag and ZIP, then resumed language analysis without running the application. Workspace opening waits for the editor to mount before preparing source tools. When this hydrates a missing SDK archive, the editor retries diagnostics and retains the active worker mirrors. |
| Local release-response fixtures | Incomplete publication waited for its descriptor. Both real beta.70 metadata and the producer beta.69 preview passed. A two-page inventory with more than ten eligible synthetic releases exercised SemVer ordering, stable/pre-release preferences, cancellation, rate limiting, an aged-out real beta.70 project, and authenticated reload. |
| Integrity rejection | The replay rejected altered descriptor bytes, a moved tag, conflicting archive metadata, unsupported schema and protocol values, unknown engines, a foreign asset URL, a mismatched lock digest, modified sidecar and ZIP bytes, and an edited cache receipt. The real project's lock remained byte-identical. |

An earlier candidate that retired active language mirrors on cold open failed
to resume analysis. The final candidate passed the cold-open replay. Godot
reported an ObjectDB warning at auxiliary replay shutdown. The native Xvfb
driver also reported that changing the V-Sync mode is unsupported. All 56
replay assertions passed across the five recorded scenarios.

## Commands

```sh
gh release download v0.1.0-beta.70 -R papercraftgames/Estragon -D "$fixtures"
(cd "$fixtures" && sha256sum -c estragon-0.1.0-beta.70.zip.sha256)
gh release download v0.1.0-beta.69 -R papercraftgames/Estragon -D "$fixtures"
(cd "$fixtures" && sha256sum -c estragon-0.1.0-beta.69.zip.sha256)
git ls-remote https://github.com/papercraftgames/Estragon 'refs/tags/v0.1.0-beta.70*'
gh api 'repos/papercraftgames/Estragon/contents/tests/compatibility/fixtures/sdk-beta69/estragon-sdk.json?ref=v0.1.0-beta.70' \
  -H 'Accept: application/vnd.github.raw+json' > "$fixtures/beta69-preview.json"
cp "$fixtures/estragon-sdk.json" "$fixtures/beta70.json"

node --experimental-strip-types tools/bootstrap.ts \
  "$godot" "$host_sdk" "$host_checksum" "$build" --build-only

host="$build/IDE host"
mkdir "$installed"
cp -R "$build/bootstrap" "$installed/bootstrap"
cat > "$host/export_presets.cfg" <<PRESET
[preset.0]
name="Estragon IDE"
platform="Linux"
runnable=true
export_filter="all_resources"
include_filter="toolchains.json"
exclude_filter="*.gogo,*.gd.map.json,estragon.ide.json,gogo.config.json"

[preset.0.options]
custom_template/release="$linux_release_template"
binary_format/architecture="x86_64"
binary_format/embed_pck=true
PRESET
sed -i '/^config\/name=/a config/version="0.0.0-discovery-proof"' "$host/project.godot"
XDG_DATA_HOME="$build/data" XDG_CONFIG_HOME="$build/config" XDG_CACHE_HOME="$build/cache" \
  "$godot" --headless --path "$host" --export-release "Estragon IDE" "$installed/Estragon-IDE.x86_64"
```

For the canonical smoke, launch the exported `Estragon-IDE.x86_64` under
a fresh XDG profile with its emitted bootstrap payload as the first user
argument and the pinned editor as the second. On Welcome, open
**Toolchains** and verify the SDK catalog contains beta.70. Use
**Refresh catalog** for an immediate repeat and confirm a New project
recommends it. Run the installed binary from the same output directory
throughout. Use a separate profile to test exact-tag open with an
existing beta.70 lock and no prior publisher receipt.

The two probes mount the same packaged application through `--main-pack`
in the pinned editor. The fixture probe routes simulated HTTP responses
through the production parser, verifier and cache. The graphical probe
uses real canonical HTTPS, the actual project workers and native input.

```sh
cp docs/evidence/ide-sdk-discovery-124/catalog-replay.gd.txt "$scratch/catalog-replay.gd"
cp docs/evidence/ide-sdk-discovery-124/live-replay.gd.txt "$scratch/live-replay.gd"

# After the live run, use a fresh disposable XDG profile for this fixture.
ESTRAGON_DISCOVERY_FIXTURES="$fixtures" ESTRAGON_DISCOVERY_PROJECTS="$project_proof" \
  "$godot" --headless --main-pack "$binary" \
  --script "$scratch/catalog-replay.gd"

# In a graphical session with the pinned editor, software GL and xdotool.
# Use the same disposable XDG profile for live and offline. Use a fresh
# profile for exact, keeping ESTRAGON_DISCOVERY_PROJECTS across all three.
mkdir -p "$XDG_CACHE_HOME/estragon-ide"
cp "$fixtures/estragon-0.1.0-beta.69.zip" \
  "$XDG_CACHE_HOME/estragon-ide/be7bd8493289cb7fa1e43294d9d6e0b6161d6e2930dcffbe538910cf4ce3d994.zip"
ESTRAGON_DISCOVERY_PHASE=live ESTRAGON_DISCOVERY_PROJECTS="$project_proof" \
  "$godot" --main-pack "$binary" --audio-driver Dummy --script "$scratch/live-replay.gd" \
  -- "$bootstrap" "$godot"
```

For the historical exact check, run the last command with
`ESTRAGON_DISCOVERY_PHASE=exact` and an empty XDG data directory. For
the offline restart, use `ESTRAGON_DISCOVERY_PHASE=offline` and the live
profile, where the replay saved the offline preference. For authored
source queries and application rename, run phase `rename` in a separate
profile. Run the catalog fixture after the live replay so it can
verify the real beta.70 lock under a simulated index where beta.70 aged out.

## After owner publication

Verify the released IDE archive, executable and provenance using
[the release guide](../../RELEASE.md). Launch it under a fresh profile.
Open **Toolchains** and observe discovery of the newest compatible
descriptor-bearing SDK. Save the engine, IDE executable and host SDK
digests. Create a project on the recommendation, or open a disposable
older project and use **Change versions**. Check completion, diagnostics,
an explicit Build and Run, then use **Work offline** and reopen the
same lock. After a later compatible SDK publication, repeat **Refresh
catalog** with those same executable and host SDK bytes. Owner review
controls publication. Runtime verification here is Linux-only.
