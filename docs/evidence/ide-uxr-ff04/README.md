# IDE-UXR-FF04 · Reviewed export templates for the project engine

Branch `ide-uxr-ff04-export-templates` starts at
`aa1a2681c573f9a7b4b1e47b522faa170b75c80b`, the owner merge of PR #50.
Implementation head `4ab71d9f7cca4ac152b4f90a744f12af25606821`.
[Issue #45](https://github.com/papercraftgames/estragon-ide/issues/45) ·
[ADR 0023](../../DECISIONS.md#adr-0023--reviewed-templates-for-the-locked-project-engine)

The merged baseline required the lock's editor to equal the IDE host's
editor pin. It installed both template binaries into the editor cache and
presented fixed Godot 4.7 labels. The new resolver validates the project SDK
and editor identity against the current reviewed catalog and selects a
target/profile. Catalog refresh can add an export row without rebuilding the
host. An unreviewed lock, an engine without a row, and an unsupported
target fail before project execution.

## Verified release identities

The official release asset API identifies the uploaded TPZ by name, byte
count and SHA-256. The replay verifies the restored archive's SHA-256 and
its `templates/version.txt` value, then verifies the two selected members.
The restored archive also matches the official SHA-512 list.
[Godot 4.7-stable release](https://github.com/godotengine/godot-builds/releases/tag/4.7-stable) ·
[Official SHA-512 list](https://github.com/godotengine/godot-builds/releases/download/4.7-stable/SHA512-SUMS.txt)

| Input | Size in bytes | SHA-256 |
| --- | ---: | --- |
| `Godot_v4.7-stable_export_templates.tpz` | 1,279,207,690 | `9714459dc071907c0f3d5f17d608faf69e7cda21331fc5d39c4503ffa4e99eec` |
| `templates/linux_debug.x86_64` | 73,662,840 | `edaf3670eefe230dc711319e7bd4d08e546652a1c93922910d07baaf2d775fa0` |
| `templates/linux_release.x86_64` | 73,433,400 | `3154bb4465f616e24b811dd576e9230022872cd80f8d5ab854efed2716b926d4` |

| Tool | Pin | SHA-256 |
| --- | --- | --- |
| Godot Linux editor | `4.7.stable.official.5b4e0cb0f` | `f85bbc6b15e22416c7d797cd60b63286dd67b9cb13498847056c18520ae55a75` |
| Host Estragon SDK | `v0.1.0-beta.61` | `5faea000da4c10a7f1fbdb35758ec4a2beacc92dde1a9a6652669a6f47bd3fb3` |
| Managed Counter SDK | `v0.1.0-beta.62` | `af3b7ea9b2cf4311833a18bb29125212a0e02d8af7beff9f1d8599b5cc995353` |

## Cache and export behavior

The project cache lives under
`estragon-ide/export-templates/<editor SHA-256>/<TPZ SHA-256>`. The existing
download system stages the archive privately, caps the download by the
reviewed size, and uses the native ZIP reader for the two bounded binaries.
The cache publishes both profiles together. A concurrent process can reuse
a verified installation. A corrupt or unsafe slot asks the user to move it
aside. Previously extracted binaries in the older editor-cache layout are
outside the new cache. Installing the official TPZ from disk works offline.

The IDE verifies the selected binary before the Godot export command. It
refuses dirty source, unsafe paths and destination collisions. The native
worker receives the chosen Debug or Release template explicitly, validates
the resulting pack, and writes notices from the locked engine. Publication
checks the executable's digest against the chosen template and confirms
the source and export inventory still match the validated revision.
Release packaging keeps the exact-tag dependency
acquisition and cache it already uses.

## Native reproduction

Debian 12 x86-64 in Docker with Node 24.22.2, Mesa llvmpipe, Xvfb and
Openbox. The graphical replay uses a disposable XDG profile and a Counter
created with the real reviewed beta.62 lock. After checking a first-export
HTTPS request and cancelling it, the tool installs the restored official
TPZ locally. Debug and Release both export from the verified cache with
offline mode enabled. The script opens the artifacts and exercises their
Increment and Reset buttons through native X11 input.

```bash
engine=/pins/native/Godot_v4.7-stable_linux.x86_64
sdk61=/pins/native/estragon-0.1.0-beta.61.zip
sdk62="$HOME/uxr03-proof-e/cache/estragon-ide/af3b7ea9b2cf4311833a18bb29125212a0e02d8af7beff9f1d8599b5cc995353.zip"
tpz=/pins/templates/Godot_v4.7-stable_export_templates.tpz
stage=/tmp/ff04-f
node --experimental-strip-types tools/bootstrap.ts "$engine" "$sdk61" "$sdk61.sha256" "$stage" --build-only
xvfb-run -a -s '-screen 0 1600x1024x24' bash docs/evidence/ide-uxr-ff04/replay.sh.txt \
  "$HOME/ff04-proof-f" "$stage" "$engine" "$sdk61" "$sdk62" "$tpz"
```

The controlled second engine exists only in the replay's in-memory catalog.
It tests capability resolution and cache separation with the real template
cache present. No second engine or synthetic template is published or
executed. [Native probe](export.gd.txt) · [Replay](replay.sh.txt)

| Check | Result |
| --- | --- |
| Pinned native bootstrap | PASS · 38 validated |
| Create and open keep templates on demand | PASS |
| Offline miss, download preference, official request cancellation, local TPZ acquisition and offline cache reuse | PASS |
| Wrong version and digest, malformed and traversal paths, expanded size, unsupported target and corrupt cache | PASS |
| Catalog rollback, immutable pins and separate resolution for the controlled second engine | PASS |
| Destination collision, dirty and invalid source, cancellation and cleanup, changed executable rejection | PASS |
| Linux Debug and Release executable, pack, notices, Increment and Reset | PASS |
| Second-engine runtime, non-Linux project export and portable IDE repackaging | UNTESTED |

Both exported executable digests match the reviewed profile members in
the table above. [Native transcript](native.log) ·
[Exact template provenance in Project tools](exact-templates.png) ·
[Compact dark-mode Project tools](exact-templates-compact.png) ·
[Debug Counter](debug-count.png) · [Release Counter](release-count.png)
