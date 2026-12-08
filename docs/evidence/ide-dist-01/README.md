# IDE-DIST-01 portable distribution evidence

The packaging and application proof used Debian 12 x86-64 in Docker Desktop.
Native UI runs used Xvfb at 1280×900×24, Openbox and Mesa llvmpipe. Node
24.22.2 and MinGW GCC 12.2.0 were contributor tools. The verified source
commit for the local preview was `a1148854f166c131fe982e3aa84e019f41ebf5a3`.
The preview used `ide-v0.1.0-beta.1` for asset names.

## Exact inputs

| Input | SHA-256 |
| --- | --- |
| Godot editor `4.7.stable.official.5b4e0cb0f` Linux x86-64 executable | `f85bbc6b15e22416c7d797cd60b63286dd67b9cb13498847056c18520ae55a75` |
| Linux editor ZIP | `0b1a6c54c2c619c12e169fe9241edda4b81080b519451cec2984bf0d2c6cb73c` |
| Windows x86-64 editor ZIP | `02a5312236f4e0209c78bcb2f52135b1963e6b8888c873c9cee81459e60bcd71` |
| Windows editor executable | `b2ca888d5115a6cedee564764a2ee494a625f2ec2edbabd010fe33c9a88a6bf8` |
| macOS Universal 2 editor ZIP | `a6708c336f690e0dd8abd3d587d661707f4f33ed436946a3ec000d2fb497fd6c` |
| macOS Universal 2 editor executable | `445c6f95030e2ca767dd921be1e91bd99e50c3703f91d22a22cd31216c93a80f` |
| Official export template TPZ | `9714459dc071907c0f3d5f17d608faf69e7cda21331fc5d39c4503ffa4e99eec` |
| Estragon beta.61 host and project SDK ZIP | `5faea000da4c10a7f1fbdb35758ec4a2beacc92dde1a9a6652669a6f47bd3fb3` |
| Estragon beta.62 project SDK ZIP | `af3b7ea9b2cf4311833a18bb29125212a0e02d8af7beff9f1d8599b5cc995353` |

The Windows and macOS editor ZIPs were fetched from the official release.
Their listed archive digests and extracted executable hashes matched.
[Official Godot release](https://github.com/godotengine/godot-builds/releases/tag/4.7-stable)

## Portable package inspection

| Package | Bytes | Linux inspection | Runtime |
| --- | ---: | --- | --- |
| Linux x86-64 tar.gz | 29,527,960 | PASS · ELF64, executable permissions, embedded PCK and resolved Linux dependencies | Verified in the native Linux replay |
| Windows x86-64 ZIP | 39,862,130 | PASS · unsigned PE32+ app and helper, external PCK and bootstrap, linked system DLLs | UNTESTED |
| macOS Universal 2 ZIP | 62,197,478 | PASS · Intel and Apple Silicon slices, bundle identifier and version, executable modes, PCK and bootstrap inside Resources | UNTESTED |

Godot generated the macOS ad-hoc signature on Linux after the worker
payload and notices were added to the exact official template. The
inspector recalculated the code-page digests in both Mach-O slices and
verified that both signatures bind the resource envelope. PCK, worker
and license resource digests matched that envelope. All three actual
PCKs were opened headlessly on Linux and checked for the native launcher,
workspace script and SDK runtime, compiler and editor tooling.
[Package log](package-preview.log) · [Platform inspection](package-inspection.log) ·
[Checksums](SHA256SUMS) · [Provenance](provenance.json) · [Dry-run output](actual-attach-dry.log)

Two clean Linux packaging runs produced byte-identical Linux, Windows
and macOS archive pairs with the recorded inputs and compiler.
[Repeatability check](repeatability.log)

## Replay

The cache checks used `node --experimental-strip-types tools/acquire-dist.ts /tmp/dist-cache-proof smoke`
from an empty directory, repeated it unchanged, overwrote the disposable
SDK ZIP with invalid bytes, and reran acquisition. The verified editor,
archive and checksum were reused and only the corrupted SDK ZIP was
downloaded again. The release run reused the smoke files and acquired
the separately cached TPZ. A second release acquisition verified both caches.
[Smoke acquisition](cache-smoke.log) · [Template acquisition](cache-release.log) ·
[Warm release acquisition](cache-release-warm.log)

From the clean checkout, run the packager and verifier as follows.

```sh
deps=/tmp/dist-cache-proof
out=/tmp/estragon-dist-package-d
node --experimental-strip-types tools/package-linux.ts \
  "$deps/native/Godot_v4.7-stable_linux.x86_64" \
  "$deps/native/estragon-0.1.0-beta.61.zip" \
  "$deps/native/estragon-0.1.0-beta.61.zip.sha256" \
  "$deps/templates/Godot_v4.7-stable_export_templates.tpz" \
  "$out" --all --preview-version ide-v0.1.0-beta.1
node --experimental-strip-types tools/attach-dist.ts \
  "$out" --dry-run ide-v0.1.0-beta.1 "$(git rev-parse HEAD)"
```

The Linux application harnesses use the same native contributor tooling as
the earlier evidence. Set `LIBGL_ALWAYS_SOFTWARE=1`, `LP_NUM_THREADS=2` and
`OMP_THREAD_LIMIT=1`. Run each command inside a fresh `xvfb-run -a -s '-screen 0 1280x900x24'`
display with Openbox. The standalone Live View and Designer runs use
two copies of the trusted result from `tools/bootstrap.ts ... --build-only`.

```sh
ESTRAGON_PROVE_DIRECT=1 corepack yarn@1.22.22 node --experimental-strip-types \
  tools/prove-export.ts "$out/Estragon-IDE-0.1.0-beta.1-linux-x86_64.tar.gz" \
  /tmp/dist-linux-export-verified /old/Godot_v4.7-stable_linux.x86_64.zip \
  /old/estragon-0.1.0-beta.61.zip /old/Godot_v4.7-stable_export_templates.tpz
corepack yarn@1.22.22 node --experimental-strip-types tools/prove-live.ts \
  /old/Godot_v4.7-stable_linux.x86_64 /tmp/dist-live /proof/estragon-0.1.0-beta.62.zip \
  --isolation "/proof/export-proof-h/Export Workshop"
ESTRAGON_DESIGN_PROOF=2d corepack yarn@1.22.22 node --experimental-strip-types tools/prove-designer.ts \
  /old/Godot_v4.7-stable_linux.x86_64 /tmp/dist-designer \
  /old/estragon-0.1.0-beta.61.zip /proof/estragon-0.1.0-beta.62.zip
ESTRAGON_DESIGN_PROOF=3d corepack yarn@1.22.22 node --experimental-strip-types tools/prove-designer.ts \
  /old/Godot_v4.7-stable_linux.x86_64 /tmp/dist-designer3d \
  /old/estragon-0.1.0-beta.61.zip /proof/estragon-0.1.0-beta.62.zip
```

## Linux runtime checks

- **PASS** Direct launch from the Linux archive with fresh XDG data and an independent working directory. Exact beta.61 project creation, editor/template acquisition, asset import, interactive Counter, cancelled export cleanup, existing-preset refusal, exported Counter input and source-only regeneration. [Native export replay](linux-export.log)
- **PASS** Target beta.62 retained edits, repair and rollback, owned worker and game crash cleanup, and unrelated process isolation. [Native Live View](linux-live.log)
- **PASS** Native 2D preview on beta.61 and 3D preview on beta.62, authored edits, selection, undo, refresh and cleanup. The initial combined replay passed 2D and timed out in template-menu OCR when starting the second project. A fresh 3D-only replay passed. [2D results](linux-designer-2d.log) · [3D replay](linux-designer-3d.log)

## Release gates and limitations

Workflow syntax passed `actionlint` v1.7.10. The build checks the published
tag commit against reviewed main's first-parent history. Packaging runs
with read permissions. The attachment job has contents write access and
uploads only the verified expected set. A local fake `gh` with synthetic
event data exercised new release, partial backfill, conflicting asset,
moved tag and edited event outcomes.
[Attachment simulation](attachment-simulation.log)

Windows and macOS runtime behavior, actual GitHub Release attachment,
physical audio or GPU, full online template acquisition through the IDE,
and full timeout or interrupted publication recovery are UNTESTED. The
Windows file helper links against KERNEL32 and SHELL32. Managed project
export is still Linux x86-64. Product license and first release publication
are owner decisions. Compatibility catalog #11 remains separate.
