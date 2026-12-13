# IDE-TOOLCHAIN-01 · Toolchain activation

[Issue #120](https://github.com/papercraftgames/estragon-ide/issues/120) ·
Branch `ide-toolchain-120` ·
Activation `8e5f5e422ef9aa4149ea1ebdbf38b7c4972d3cb6` ·
Analysis refresh `125b26e84acd1331f9287a26d9c4c9eb15666658` ·
Baseline `a8750a945c903187c58e63089fea38ad3e87b00c` (owner merge of PR #119)

## Reviewed inputs

| Artifact | SHA-256 |
| --- | --- |
| Estragon beta.67 standalone ZIP | `a305dc69188cb511cda75a25bff4075418f9545941c17e7f4b30dda6bf97e956` |
| Estragon beta.68 standalone ZIP | `a588401d6e4a7fc80e7009db0d486e6523a18d0bed96edd1f62b1644c41a1d9f` |
| Published beta.68 checksum sidecar | `b007a8ba3181f2def0b68b071a8983a301653ab9990a040a503c38bea08f5f28` |
| Godot 4.7 Linux x86-64 editor | `f85bbc6b15e22416c7d797cd60b63286dd67b9cb13498847056c18520ae55a75` |
| Godot 4.7 macOS Universal editor | `445c6f95030e2ca767dd921be1e91bd99e50c3703f91d22a22cd31216c93a80f` |

Reused cached artifacts and verified the exact bytes. GitHub release
asset digests matched the reviewed catalog revision 9 and the staged
archives. The Godot version was `4.7.stable.official.5b4e0cb0f`.
[beta.67 release](https://github.com/papercraftgames/Estragon/releases/tag/v0.1.0-beta.67) ·
[beta.68 release](https://github.com/papercraftgames/Estragon/releases/tag/v0.1.0-beta.68)

## Replay

The Linux x86-64 replay uses Ubuntu 24.04.5 in Lima, Xvfb, Openbox and Mesa
software OpenGL. The macOS replay uses an Intel Mac on macOS 26.7.3
(25G342) with AMD Radeon Pro 5300M. Both use Node v24.16.0 and the real
standalone Gogo application built by the reviewed SDK and exact engine.

```sh
# Linux x86-64, from the repository, with absolute paths.
node --experimental-strip-types tools/bootstrap.ts \
  "$godot" "$beta68_zip" "$beta68_checksum" "$stage" --build-only

LIBGL_ALWAYS_SOFTWARE=1 LP_NUM_THREADS=2 xvfb-run -a -s '-screen 0 1440x1000x24' \
  bash -c 'openbox >/tmp/estragon-120-openbox.log 2>&1 & exec "$@"' bash \
  node --experimental-strip-types tools/prove-toolchain-change.ts \
    "$godot" "$stage/IDE host" "$stage/bootstrap" "$beta67_zip" "$new_proof"
```

On macOS, stage the same host sources, native assets, catalog, verified
beta.68 addon, bootstrap workers and fixture templates in a disposable
directory. Give the staged host a unique `config/name` to isolate its
native user data. Run the pinned editor with
`--headless --path "$host" --import --recovery-mode`, then
`--headless --path "$host" --script "$payload/build-worker.gd" -- src/Workspace.gogo "$receipt"`.
Copy `"$host/src/generated/DesignSource.gd"` to
`"$payload/design-source.gd"`. In the desktop session run the same
TypeScript replay with the macOS host and payload paths. Use
`--baseline` with a native host built from the merged baseline to replay
the old rejection separately.

The replay drives the real Project Settings action and confirmation. It
samples the owned execution processes and Build preparation every frame,
compares application request directories, checks for a trust prompt and
uses a file sentinel in Counter's `_ready`. It checks the complete
installed member inventory and the language worker's SDK mirror along
with the actual version lock and diagnostics. The restart phase opens the
same failed-Build project in a new IDE process. The downgrade case also
refreshes the retained editor while Project Settings covers Code to
exercise a native focus return.

## Baseline

The macOS baseline asked to validate through the execution dialog,
started Build preparation, headless import and Build, and reported
“Build rejected (status 1). Run withheld. Previous toolchain retained.”
The beta.67 lock bytes and SDK member hashes matched their prior values.
[Baseline replay](mac-baseline.log) · [Native rejection capture](captures/mac-baseline-rejection.png)

## Candidate results

The activation and restart replay passed 37 checks on Linux and 38 on
macOS, including the macOS immutable-manifest case.
The existing semantic diagnostics replay also passed all 46 checks on
Linux. [Diagnostics regression](linux-diagnostics-regression.log)

The exact pinned engines validated 76 Gogo files in the activation
build. The focus-refresh follow-up rebuilt the changed `EditorPane.gogo`
with the same SDK and validated the resulting script with the same native
engine before rerunning the standalone proof.
[Linux build](linux-build.log) · [macOS build](macos-build.log) ·
[Linux focus follow-up](linux-focus-compile.log) · [macOS focus follow-up](macos-focus-compile.log)

| Scenario | Observed result |
| --- | --- |
| Saved invalid source and clean source | On each activation, the application process phase count and request-directory delta were both zero. The execution trust dialog stayed closed. The first Counter had never built. The selected beta.68 worker reported the exact `junk` attribute, the `{32}` Material mismatch, and the syntax error on their respective saved revisions. |
| Clean upgrade and downgrade | Both reviewed pairs activated. The previous Godot cache, launch scene, compiled Gogo and maps were retired. Stable UID sidecars, native settings, authored code and the asset sentinel survived. Returning to beta.67 replaced the old semantic error with beta.67 coverage after a hidden-editor focus refresh. |
| Trusted execution after activation | An explicit Build still requested trust. The repaired Counter built and launched, creating its runtime sentinel. A later explicit Build with a new Material mismatch reported the current source error, preserved same-toolchain artifacts and retained the byte-identical beta.68 lock. Run with that error created no process or sentinel. A new IDE process reopened the same project with the same SDK member inventory and live error. |
| Installation guards | Rejected a corrupted ZIP and a wrong-digest editor, confirmed cancellation before and during acquisition, detected stale manifest bytes and a replaced directory, refused an active Run lease and incompatible locked library, and preserved unresolved draft and disk revisions. An unrelated project retained its byte-identical committed manifest. |
| Rollback | A read-only generated directory caused a move failure after SDK and cache staging. The prior manifest, installed SDK bytes, generated files and native cache matched after recovery. On macOS, making the manifest immutable caused the final publication step to fail and the same checks passed after rollback. |

[Linux replay](linux-replay.log) · [macOS replay](macos-replay.log) ·
[Activated beta.68 with the live diagnostic](captures/mac-activated-unknown-property.png) ·
[Explicit failed Build with beta.68 retained](captures/mac-explicit-failed-build.png)

The replay logs include native shutdown messages from retired language
worker mirrors and Godot ObjectDB teardown. Windows runtime, packaged
first launch and physical device checks were unrun.
