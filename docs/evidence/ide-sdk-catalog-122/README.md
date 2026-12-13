# IDE-SDK-CATALOG-01 · Project SDK beta.69 on published IDE beta.12

[Issue #122](https://github.com/papercraftgames/estragon-ide/issues/122) ·
Branch `ide-sdk-catalog-122` · Base and published beta.12 tag
`2254af25f1b5b834d17ccf37eb9a3b49bc05a444` · Catalog and registration commit
`63f462a7f7fe3c6e32122dd4eb3410b705594cb5`

Catalog revision 10 appends beta.69 and the three existing Godot 4.7
platform pairs. Candidate Git blob `1d7a465c61b3d18df290ffb01225964edab8c021`.
The beta.12 executable, its embedded revision 9 seed, and its beta.68
host SDK were the original release bytes throughout this proof.

## Reviewed artifacts

The beta.69 tag resolves to
`ae1b9ff7ca158345ff6733693f68b51b664d0118`. The ZIP and sidecar were
downloaded from the published GitHub release and independently matched
the asset sizes, GitHub SHA-256 digests and sidecar content. All 256 ZIP
members match the tagged addon tree with the upstream packer's version
substitution and README and MIT license placement. The IDE verified the
same SHA-256 inventory on installation.
[SDK release](https://github.com/papercraftgames/Estragon/releases/tag/v0.1.0-beta.69) ·
[SDK verification ledger](https://github.com/papercraftgames/Estragon/blob/v0.1.0-beta.69/docs/evidence/SDK_BATCH_01.md) ·
[Release receipt](release-evidence.json)

The maintainer command produced byte-identical catalog, release receipt
and member inventory with direct downloads and reverified cached inputs.
It rejected a one-byte ZIP alteration and a one-byte sidecar alteration
before producing a candidate.

| Artifact | SHA-256 |
| --- | --- |
| beta.69 project SDK ZIP | `be7bd8493289cb7fa1e43294d9d6e0b6161d6e2930dcffbe538910cf4ce3d994` |
| beta.69 ZIP checksum sidecar | `dc891378558b2892656e3a9e2ee6e52c67de3c09e863b68d09fd093b2aadf55b` |
| beta.68 host and baseline project SDK ZIP | `a588401d6e4a7fc80e7009db0d486e6523a18d0bed96edd1f62b1644c41a1d9f` |
| Godot 4.7 Linux editor | `f85bbc6b15e22416c7d797cd60b63286dd67b9cb13498847056c18520ae55a75` |
| IDE beta.12 Linux archive | `a4852459bd8a6648cb7b996b4e277f04041bdf56ddbb428a6230acf80ab0c6e3` |
| IDE beta.12 macOS archive | `852f8972dc694ba9c81f9f7a62c4b886de7fa9a49332a1ede7d5ee37e551a7d0` |
| IDE beta.12 Windows archive | `4f2fc9f06a5f942113f91a6c9eff0a617a9cb37e6aecb6d796c75774206c0f66` |
| Release provenance | `974b610714314934a567e1be34a31bd421f467f6eeabed09d35619a8cb5fc40f` |
| Release SHA256SUMS | `f312e07e75633a3f2f61e2e2db4fd761ff32d67b532756da15a30756007f438f` |

The three executable digests matched release provenance. Linux
`cf308ccdc4a35abf3e88c91d15f805ed337e2a79a9f1c42b98b85b8e71cec692`,
macOS `da180f7b050191ab72334304bf0dbff46ccaf30a3ca317d9976be3fa8907530e`,
Windows `66ee2afc9de0e70c1d98f8f85796c2b61e3fc336629df093073fc3e8ee52e3e0`.
The macOS and Windows checks covered archive and executable identity.
[IDE beta.12 release](https://github.com/papercraftgames/estragon-ide/releases/tag/ide-v0.1.0-beta.12)

## Installed application on Linux

Ubuntu 24.04.5 x86-64 in Lima, Xvfb at 1440×1000, Openbox, Mesa llvmpipe,
Godot `4.7.stable.official.5b4e0cb0f` and Node 24.16.0. A fresh XDG profile
launched the installed IDE and fetched canonical revision 9 over HTTPS.
The native New Project form created the baseline beta.68 Counter. After
closing the client, the local fixture helper supplied the verified
candidate as a GitHub Contents-format response directly to the shipped
catalog validator, using the original embedded project pack via the
pinned editor. The offline cache was written by the shipped
`CatalogStore`. No public endpoint, certificate settings, executable
or bundled seed were modified.

Relaunching the actual published executable in that profile let
**Project → Project toolchain → Change versions** download beta.69 from
GitHub with an empty beta.69 SDK cache. Activation left the authored
Counter and exact engine in place. It displayed beta.69 in the project
and beta.12 in the footer. Explicit Run asked for trust and returned a
successful project Build receipt. A real X11 button hold advanced the
visible Counter before mouse-up.
[Activation](captures/activated.png) · [Held Counter](captures/held-with-ide.png)

**Refresh catalog** in the installed client then reached the canonical
endpoint and rejected its still-current revision 9 as a downgrade from
the fixture. **Work offline** followed by a process restart reopened
the exact beta.69 lock. The New Project form recommended beta.69 and
created a second project from the verified cache. Both projects
matched all 256 published member digests. The IDE executable and bundled
beta.68 SDK still matched their original published digests.
[Canonical rollback](captures/catalog-rollback.png) ·
[Offline reopen](captures/offline-reopen.png) ·
[New project recommendation](captures/new-recommendation.png) ·
[Installed-client log](installed-client.log)

## Replay

Use the base commit's catalog with the PR's tools to regenerate the
candidate. This uses a separate scratch directory and the existing
published editor and IDE binaries. Set the paths below to absolute
disposable directories and the exact Godot editor. The guest used a
local ALSA null device for Preview because it had no audio device.

```sh
gh release download v0.1.0-beta.69 -R papercraftgames/Estragon -D "$assets"
gh release download ide-v0.1.0-beta.12 -R papercraftgames/estragon-ide -D "$assets"
(cd "$assets" && sha256sum -c SHA256SUMS && sha256sum -c estragon-0.1.0-beta.69.zip.sha256)
tar -C "$assets" -xzf "$assets/Estragon-IDE-0.1.0-beta.12-linux-x86_64.tar.gz"

mkdir -p "$scratch/registration/tools" "$scratch/registration/catalog"
cp tools/prepare-project-sdk.ts "$scratch/registration/tools/"
git show ide-v0.1.0-beta.12:catalog/toolchains.json > "$scratch/registration/catalog/toolchains.json"
corepack yarn@1.22.22 node --experimental-strip-types "$scratch/registration/tools/prepare-project-sdk.ts" \
  v0.1.0-beta.69 v0.1.0-beta.68 "$candidate" "$assets"

printf 'pcm.!default { type null }\n' > "$scratch/asound.conf"
ALSA_CONFIG_PATH="$scratch/asound.conf" LIBGL_ALWAYS_SOFTWARE=1 LP_NUM_THREADS=2 \
  xvfb-run -a -s '-screen 0 1440x1000x24' \
  bash -c 'openbox > /tmp/estragon-catalog-openbox.log 2>&1 & exec "$@"' bash \
  corepack yarn@1.22.22 node --experimental-strip-types tools/prove-project-sdk.ts \
  "$assets/Estragon-IDE/Estragon-IDE.x86_64" "$godot" "$candidate" \
  "$assets/estragon-0.1.0-beta.69.zip" "$new_proof"
```

The auxiliary replay uses the pinned editor's `--main-pack` to load the
original beta.12 pack from its verified executable, with a test SceneTree
driver. It exercises the shipped application controls and workers inside
the pack. The separate installed-client procedure above uses the actual
portable runtime as its process. The final acceptance and fresh-process
restart passed all 46 checks. [Native replay log](native-replay.log)

| Native check | Observed result |
| --- | --- |
| Catalog guards | The shipped validator rejected malformed JSON, the wrong Git blob digest, a conflicting old SDK digest and unsupported values for each of the seven protocol fields. It accepted the authentic candidate bytes in the local fixture and rejected revision 9 afterward. |
| Activation and artifact checks | Both clean and invalid beta.68 projects switched to the exact beta.69 engine/SDK pair with unchanged source bytes, zero application worker phases, zero new application requests and no execution trust dialog. A wrong ZIP and a wrong sidecar were rejected while preserving the previous installation. Explicit Build required trust, then rejected the invalid source while retaining beta.69. |
| Diagnostic coverage | On the same observable Counter, beta.68 reported the generated `render_complete` and `cube_changed` warnings. Beta.69 reached checked native coverage with an empty diagnostic set. The SDK still mapped the authored unused signal, unused variable and invalid `junk` attribute. The IDE checked the exact worker mirror inventory, SDK digest and engine lock. |
| Build, completion and hold | The trusted Build produced a launcher and authored source map. Code completion offered `auto_repeat`, `repeat_delay`, `repeat_interval`, `button_down` and `button_up` for the explicit Estragon Button import. The native hold logged one down, multiple repeats before the pre-release sample, and one up with no later activation. |
| Live View and Preview | The exact worker and game negotiated Live View and applied revision 1 in the running Counter. Preview negotiated source provenance, rendered a native frame and mapped the selected Button occurrence to its authored tag. |
| Source queries and application rename | A separately built managed Counter returned the handler declaration and verified GGX reference. The rename worker returned a qualified application witness and a two-range preview for the handler declaration and use. |

The managed rename fixture has only supported native tags and a managed
launcher. The SDK correctly refused the mixed Counter with an unsupported
native MeshInstance3D tag and refused a project containing the runtime
sentinel file outside the managed inventory. The Preview replay used the
guest's null audio device after the first pass reported an ALSA error in
the guest. Godot reported one ObjectDB instance at auxiliary process exit.

To stage the candidate for the installed-client procedure, launch the
published client with disposable XDG paths, let the public revision 9
refresh finish and create a beta.68 Counter. Close the client. With the
same disposable paths and no running IDE process, stage the local record
then relaunch the original package from its launcher.

```sh
export XDG_CONFIG_HOME="$scratch/installed-profile/config"
export XDG_DATA_HOME="$scratch/installed-profile/data"
export XDG_CACHE_HOME="$scratch/installed-profile/cache"
cp docs/evidence/ide-sdk-catalog-122/seed-candidate.gd.txt "$scratch/seed-candidate.gd"
ESTRAGON_CANDIDATE="$candidate/toolchains.json" "$godot" --headless \
  --main-pack "$assets/Estragon-IDE/Estragon-IDE.x86_64" \
  --script "$scratch/seed-candidate.gd"
"$assets/Estragon-IDE/estragon-ide" "$godot"
```

Edit the package Counter's explicit Estragon Button import use to
`<Button text="Increment" grow={1} pressed={increment} auto_repeat={true} />`.
For the full metadata and signal replay, the fixture also binds
`button_down` and `button_up` to logging handlers. Select beta.69 and
confirm **Install and activate**, then Run and grant trust. On the
520×310 Counter, `xdotool mousemove --window "$window" 153 229 mousedown 1`
starts the hold. After approximately 0.86 seconds, capture the game
window before `xdotool mouseup 1`. [Released Button contract](https://github.com/papercraftgames/Estragon/blob/v0.1.0-beta.69/docs/BUTTON_IMPORTS.md)

## Post-merge canonical verification

Use a fresh disposable profile with the original beta.12 binary and
bundle. Skip the fixture helper. Check the GitHub Contents API response
at the exact endpoint the client uses.

```sh
gh api 'repos/papercraftgames/estragon-ide/contents/catalog/toolchains.json?ref=main' --jq .sha
```

For this update the blob should be
`1d7a465c61b3d18df290ffb01225964edab8c021`. If main has advanced further,
verify its append-only catalog still contains the exact beta.69 record.
In **Toolchains → Refresh catalog**, wait for **Reviewed on GitHub** and
revision 10 or later. Confirm beta.69 is available, and where still the
latest eligible pair, recommended. Open a disposable beta.68 project
and confirm the lock before and after explicit activation. Build and
Run the hold-repeat Counter, then select **Work offline** and reopen the
same lock. Record the new cache receipt revision and original binary SHA.
This canonical acceptance is pending owner merge. macOS and Windows
runtime and physical input-device checks were unrun.
