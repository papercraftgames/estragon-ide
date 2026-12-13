# Batch 4 project management and distribution

[Assignment #91](https://github.com/papercraftgames/estragon-ide/issues/91) ·
[Owner-approved scope](https://github.com/papercraftgames/estragon-ide/issues/91#issuecomment-7645593118) ·
Branch `ide-batch-04-project-distribution` ·
Baseline `eeb45d00d5f8530e8f1de83201cbd8d78b7c6e8e` (owner merge of PR #94)

## Design and ownership

Batch 4 placed Project Toolchain in Project Settings and reused the
resolver, acquisition service and candidate Build transaction.
[#120 supersedes the candidate Build policy](../ide-toolchain-120/README.md).
The global manager keeps new-project defaults separate. Preferences and the global manager
return to the recorded surface and focus. Escape goes through native
widget and dialog handling before returning from a secondary surface.

Project input inspection indexes native text and supports keyboard,
mouse buttons and gamepad buttons and signed axes. It does not
deserialize Godot Objects in the host. Unknown actions preserve their
existing bytes and are read-only. Apply writes the recognized action
inventory to the lock for source-only regeneration. Existing native
configuration remains authoritative for external changes between
applies. A missing native configuration can be regenerated from the
portable snapshot. General runtime values only change the curated keys
and take effect on the next trusted operation. Gogo global services and
autoload architecture still require separate approval.

The Assets tab has one project media inventory across Code, 2D and 3D.
The multi-file picker copies to the displayed folder. Successful copies
survive an import cancellation. The pinned Godot process imports assets
with the normal execution grant. The macOS publisher uses the system
`link` utility to refuse an occupied file or directory leaf.

## Local runtime library ZIP

Use one exact local ZIP at a time. The archive has ordinary stored
entries without directory members, links, extra header fields, or
duplicate case-folded names. Use `zip -0 -X` with an explicit file list
when producing a fixture. The client validates the central directory
and local headers before reading bounded file payloads.

- `library.json` contains `schema` 1, `id` (e.g. `counting`), a numeric
  `version` (e.g. `1.0.0`), exact `sdk`, exact `godot` version and
  `license` `MIT`.
- `LICENSE` is the package author's UTF-8 MIT notice.
- `src/<Name>.gogo` contains up to 32 flat runtime modules. The installed
  prefix is `src/estragon_library/`. The source compiler owns generated
  script paths and maps. An authored module can explicitly preload
  `../estragon_library/generated/Name.gd` from its own generated directory.

Provide the independent ZIP digest to **Runtime library**. The project
lock keeps the identity and per-file digests. The IDE uses the local
content-addressed cache for offline source-only restoration and stages
the same sources in language analysis without running the package in the
IDE host. An incompatible toolchain change needs the old library removed
first. Use restored exact bytes to repair a missing installation. Manually
modified installed source files must be resolved before replacement.

## Desktop export

Desktop presets are local and nonsecret. The exporter builds once, copies
a verified runtime inventory into a private project, imports that snapshot
with the locked Godot, then prepares one genuine preset at a time. The
user's `export_presets.cfg` stays in place. Native resource selections
include the generated entry, scripts, SDK runtime content and the assets
selected for each preset. The verifier checks inventory through the real
Godot pack. Dependency and optional adjacent asset notices travel with
the output. A selected asset loaded dynamically must be included
explicitly if it falls outside the all-assets selection.

- Linux uses `binary_format/architecture=x86_64`, a separate PCK and
  exact ELF template verification.
- Windows uses `binary_format/architecture=x86_64`, a separate PCK and
  the engine's own resource editor with `application/modify_resources`,
  `application/product_name`, `application/file_version`,
  `application/product_version` and `application/icon` when provided.
  The verifier inspects the PE header and the emitted resource metadata.
- macOS uses `binary_format/architecture=universal`, `application/bundle_identifier`,
  `application/short_version`, `application/version` and optional
  `application/icon`. `codesign/codesign=1` invokes built-in ad-hoc
  signing. The staged mirror enables the ETC2/ASTC import prerequisite
  for Apple silicon. The verifier checks bundle metadata, both Mach-O
  slices and the signature. The PCK is in the bundle.

No signing secrets are accepted. Web, mobile, Windows-host exports and
distribution signing are outside the approved matrix.

## Pinned local environment

Intel macOS 26.7.3 (25G342), AMD Radeon Pro 5300M and Cocoa.
Godot `4.7.stable.official.5b4e0cb0f` SHA-256
`445c6f95030e2ca767dd921be1e91bd99e50c3703f91d22a22cd31216c93a80f`.
Estragon beta.63 ZIP SHA-256
`3a950676949e0e5050657ba801393eff0ced1d628fa382dba389f8a96765ce22`.
Godot official export TPZ SHA-256
`9714459dc071907c0f3d5f17d608faf69e7cda21331fc5d39c4503ffa4e99eec`.
Docker Desktop had no daemon socket after a start attempt. The existing
Linux workflow verifies the bootstrapped host and has no new jobs.

## Observed scenarios

| Requirement | Local evidence |
| --- | --- |
| #67 Toolchains | **PASS** Current pair verification, menu routing, nested Preferences and global Toolchains return, Escape and retained CodeEdit. A rejected candidate restored the addon and retained the lock. A subsequent real Build validated and published exact beta.62. [Toolchain replay](toolchain-cocoa.log) |
| #87 Runtime settings | **PASS** Applied viewport, stretch, clear color, FPS and physics values. A regenerated project and the exported macOS application opened at 800 × 500 and reported 45 FPS cap and 90 physics ticks per second. [Source-only runtime](source-only.log) · [Exported Debug runtime](exported-macos.log) · [Exported Release runtime](exported-macos-release.log) |
| #65 Input Map | **PASS** Native serialization of four supported event classes, legacy external record byte preservation, stale-file refusal and capture without IDE shortcut dispatch. An injected physical-key event reached the configured action after clean regeneration and in the exported application. The recorded controller-axis input was injected. Physical controllers remain **UNTESTED**. [Input and library service](input-and-library-service.log) |
| #68 Assets | **PASS** Real asset copies and pinned Godot import for PNG, GLB, WAV and TTF. A real run loaded all four media types. The native system picker opened in the Cocoa diagnostic. Successful OS-level multi-file acceptance remains **UNTESTED** in this replay. The IDE filesystem chooser opened with multi-file mode in the fallback replay. [Asset capture](assets-code-light-final.png) · [Source-only runtime](source-only.log) |
| #85 Runtime library | **PASS** The reviewed local archive installed, built and ran in the fixture. The exact cache restored a source-only project and rejected corrupt archive bytes. Native completion offered the imported API and Go to Definition opened the original read-only Gogo module through its import alias. All six packages contained the package script and MIT notice. [Language replay](language-cocoa.log) · [Native cache and parser checks](input-and-library-service.log) · [Source-only runtime](source-only.log) · [Packed inventory](pack-resource-inventory.json) |
| #66 Desktop presets | **PASS** One build produced six selected desktop artifacts on Intel macOS, with verified format, present runtime resources and project/engine/SDK/library licenses. The user-owned preset file retained the same bytes. Both macOS builds launched on Intel and consumed the game configuration. A target collision left the existing file intact and published the other two targets. Cancelling a later target left the first published artifact intact. [Desktop export replay](desktop-export.log) · [Failure and cancellation replay](export-failures.log) · [Artifact digests](export-artifact-sha256.txt) |

| Exporter host | Target | Profiles | Verification |
| --- | --- | --- | --- |
| Intel macOS | Linux x86-64 | Debug, Release | **PASS** ELF template, PCK and license inventory. Linux execution **UNTESTED** for these artifacts. |
| Intel macOS | Windows x86-64 | Debug, Release | **PASS** x86-64 PE and product/version metadata, PCK and license inventory. Native Windows execution **UNTESTED**. |
| Intel macOS | macOS Universal | Debug, Release | **PASS** ZIP, arm64 and x86-64 slices, bundle metadata, ad-hoc signature and runtime content for both profiles. **PASS** Debug and Release execution on Intel macOS. Apple silicon execution **UNTESTED**. |
| Linux x86-64 | Linux and Windows x86-64 | Debug, Release | **BLOCKED** Local native export replay lacked a working Linux environment. The existing GitHub Linux job covers native host bootstrap. |

The fixture combines a reusable Gogo view, code-only package, reactive
Counter, native 2D and 3D nodes, raster, synthetic GLB and audio, and the
Sulphur Point font under its OFL. The exported license folder includes
the supplied font notice. Its diagnostic CLI flag injects input inside
the real application and exits after printing the effective settings.
[Font and license](https://github.com/google/fonts/tree/main/ofl/sulphurpoint)

## Commands and retained evidence

The disposable run used `/private/tmp/ide-batch4.P00Sxp` as its root and
a separate `HOME` for the native replay. The macOS engine and complete
reviewed bootstrap payload were passed as absolute paths.

```sh
"$engine" --headless --path "$stage/IDE host" --script "$stage/bootstrap/build-worker.gd" -- src/Workspace.gogo "$work/final-head.json"
"$engine" --path "$stage/IDE host" --script "$work/resume-export.gd" -- "$stage/bootstrap" "$engine"
"$engine" --headless --path "$source_only" --recovery-mode --import
"$engine" --headless --path "$source_only" --script "$stage/bootstrap/build-worker.gd" -- src/Counter.gogo "$work/source-only.json"
"$engine" --headless --path "$source_only" -- --proof-input
/usr/bin/ditto -x -k "$mac_export" "$inspect"
/usr/bin/codesign --verify --deep --strict "$app"
"$app/Contents/MacOS/Arcade Preview" --audio-driver Dummy -- --proof-input
```

Batch 4 changes are reviewed with the immutable [approved visual reference](../../design/approved-ux/README.md).
Earlier native [Assets and Export](../ide-uxr-06/README.md) and
[whole-workspace captures](../ide-uxr-07/README.md) provide the before
surfaces and other approved screens. The [cumulative acceptance
ledger](../cumulative-owner-acceptance.md) carries platform and owner
checks across all four batches.

### Native gallery and replay sources

- [Preferences](preferences-light-final.png), [global Toolchains](global-toolchains-light-final.png) and [Project Toolchain](project-toolchain-light-final.png)
- [Runtime settings](runtime-settings-light-final.png), [Input Map](input-map-light-final.png) and [Runtime library](runtime-library-light-final.png)
- Assets in [Code](assets-code-light-final.png), [2D](assets-2d-dark-final.png), [3D](assets-3d-dark-final.png) and the [filesystem chooser](assets-fallback-dark-final.png)
- Presets in [Light](desktop-presets-light-final.png), [Dark](desktop-presets-dark-final.png) and the [compact viewport](desktop-presets-compact-final.png)

The native [gallery transcript](gallery.log) records the capture dimensions.
The approved reference uses full-page Assets and an export summary. The
Assets tab here stays in its workbench, and the preset workflow places
platform, profile, app metadata and verification in the native scroll surface.
Owner visual acceptance remains open. The [native build](native-host-build.log)
validated 66 scripts. The [final changed-source check](final-source-check.log)
used the same pinned compiler and Godot loader.

The recorded [desktop export replay](replay/desktop-export.gd.txt),
[partial and cancelled export replay](replay/export-failures.gd.txt),
[Toolchain replay](replay/toolchain.gd.txt) and
[source-only preparation probe](replay/prepare-source-only.gd.txt) run
against a disposable native application profile and the pinned bootstrap.
The [Counter](fixture/Counter.gogo.txt), [HUD](fixture/Hud.gogo.txt) and
[library module](fixture/Scoring.gogo.txt) are the authored fixture sources.
