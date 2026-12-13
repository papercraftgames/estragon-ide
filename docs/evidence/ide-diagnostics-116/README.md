# IDE-DIAGNOSTICS-02

The production integration is on `ide-diagnostics-116` at
`6ac475c645edc35fbc6a5aa698c0e4bb0c84a227`, based on
`76d90912f23e1405d62afd27a98dd4236197547d`.
The bootstrap timeout adjustment is `a9df36d51a3b401262debe773f858ad41d96fb87`.
[Assignment and acceptance](https://github.com/papercraftgames/estragon-ide/issues/116)

## Reviewed inputs

| Input | Verified identity |
| --- | --- |
| Estragon SDK release | `v0.1.0-beta.68` resolves to `4497e587d1780c97a7e1193b7779142d02b914b8`, the merge of SDK PR #313 |
| SDK ZIP | 1,049,010 bytes, SHA-256 `a588401d6e4a7fc80e7009db0d486e6523a18d0bed96edd1f62b1644c41a1d9f` |
| Published checksum sidecar | 93 bytes, SHA-256 `b007a8ba3181f2def0b68b071a8983a301653ab9990a040a503c38bea08f5f28` |
| Older SDK ZIP used in replay | beta.67, SHA-256 `a305dc69188cb511cda75a25bff4075418f9545941c17e7f4b30dda6bf97e956` |
| Pinned Godot editor | `4.7.stable.official.5b4e0cb0f` |
| Godot Linux x86-64 executable | SHA-256 `f85bbc6b15e22416c7d797cd60b63286dd67b9cb13498847056c18520ae55a75` |
| Godot macOS Universal executable | SHA-256 `445c6f95030e2ca767dd921be1e91bd99e50c3703f91d22a22cd31216c93a80f` |
| Official export templates | SHA-256 `9714459dc071907c0f3d5f17d608faf69e7cda21331fc5d39c4503ffa4e99eec` |

The release ZIP and sidecar were independently downloaded. `shasum -a 256 -c`
verified the ZIP against the sidecar. The tag, merge commit and release
asset digests matched the reviewed catalog revision 9.
[Published SDK archive and sidecar](https://github.com/papercraftgames/Estragon/releases/tag/v0.1.0-beta.68) ·
[Released diagnostics contract](https://github.com/papercraftgames/Estragon/blob/v0.1.0-beta.68/docs/SEMANTIC_DIAGNOSTICS.md) ·
[SDK verification ledger](https://github.com/papercraftgames/Estragon/blob/v0.1.0-beta.68/docs/evidence/LANG_DIAG_01.md)

## Replay commands

```sh
# Ubuntu 24.04 x86-64, Node 24, official pinned Godot and verified SDK ZIP
node --experimental-strip-types tools/bootstrap.ts \
  "$godot" "$beta68_zip" "$beta68_sidecar" "$new_stage" --build-only

# Run in a desktop session. The Linux replay used Xvfb and Openbox with
# LIBGL_ALWAYS_SOFTWARE=1 and LP_NUM_THREADS=2.
node --experimental-strip-types tools/prove-semantic-diagnostics.ts \
  "$godot" "$new_stage/IDE host" "$new_stage/bootstrap" "$beta67_zip" "$new_proof"

node --experimental-strip-types tools/prove-language.ts \
  "$godot" "$new_stage/bootstrap" "$new_language_proof"
node --experimental-strip-types tools/prove-language.ts \
  "$godot" "$new_stage/bootstrap" "$new_beta67_proof" "$beta67_zip" 0.1.0-beta.67
```

On macOS the replay uses the same staged host Gogo sources, beta.68
addon, catalog and bootstrap payload. The pinned Universal executable
imports the host headlessly with recovery mode. The native Build worker
compiles `src/Workspace.gogo`, and its generated `DesignSource.gd` is
copied into the bootstrap directory before the standalone driver runs.
The macOS proof used an Intel Mac on macOS 26.7.3 (25G342) with AMD
Radeon Pro 5300M and the native Compatibility renderer. Both local
replays used Node v24.16.0.

The bootstrap gives native host validation up to four minutes. Local
Linux VM attempts hit the two-minute limit and, with concurrent native
work in the VM, a three-minute trial limit. The smoke job checks the
verified inputs and the build receipt within its seven-minute limit.

## Standalone results

The official native engine validated all 74 host sources on both
platforms. The exact Linux host sources and worker were compared with
the checkout before launch. Its direct retry of the native Build
worker completed in 156.930 seconds. Each standalone replay passed 46
assertions and exited successfully after a Godot ObjectDB teardown warning.
[Linux build](linux-build.log) · [macOS build](macos-build.log)

| Scenario | Observed result |
| --- | --- |
| Unsaved Counter edits | The SDK underlined `junk` in `junk="nothing"` and exactly `{32}` in `material_overlay={32}`, including after a supplementary character in a CRLF buffer. `junk=` produced a parser point. Native gutters and text hovers showed the producer messages in Light and Dark. Problems navigated to the same codepoint. Horizontal scrolling exposed the range, and folding hid its gutter hit. |
| Repairs and native precision | A concrete Material and a legitimate Variant expression cleared the authored error. A multiline GDScript expression island reported its authored line. A compact form with no SDK source location appeared in Problems without a squiggle. |
| Real warnings and coverage | Two authored `UNUSED_VARIABLE` warnings coexisted. Repair and redo cleared them, and undo restored them. The actual project warning setting suppressed both. Unmapped generated warnings stayed in Problems. An autoload configuration and a missing dependency surfaced their actual coverage limits. |
| Authored dependencies | A custom Gogo component inherited a property. Changing the field in an unsaved inactive tab invalidated the consumer, and repairing the field cleared it. The same worker resolved a native source dependency and its registered global class. The SDK rejected the incompatible named signal handler. |
| Isolation and stale work | The SDK blocked a static initializer that would create a marker. The marker stayed absent, authored and generated artifacts kept their original state, and the trust dialog stayed closed through live edits. The foreground worker offered the native component ID while the semantic request was superseded. The late request failed to restore a diagnostic after repair. |
| Real Build and old lock | The subsequent explicit Build reported the same Material/int error and Problems displayed one result. Beta.67 showed syntax-only coverage and rendered the real missing-value parser error. Change versions validated and wrote the beta.68 lock. The engine, other settings and a separate project lock kept their original values. |

[Linux replay](linux-replay.log) · [macOS replay](macos-replay.log) ·
[Unknown attribute in Light](captures/unknown-light.png) ·
[Material mismatch in Dark](captures/material-dark.png) ·
[Parser point in Dark](captures/syntax-dark.png) ·
[Native warning in Dark](captures/warning-dark.png)

## Native timing samples

The replay measured edits through the native CodeEdit and waited for a
draw with the resulting diagnostic. These are individual samples,
including the existing debounce. Linux used Ubuntu 24.04.5 x86-64 in
Lima with Xvfb, Openbox and Mesa llvmpipe.

| Measurement | Linux | macOS |
| --- | ---: | ---: |
| First unknown attribute, cold edit to draw | 2.618 s | 4.090 s |
| Material mismatch, edit to draw | 1.066 s | 1.310 s |
| Incomplete attribute, edit to draw | 0.388 s | 0.401 s |
| Mapped expression island, edit to draw | 1.097 s | 1.419 s |
| Authored warning, edit to draw | 1.201 s | 1.452 s |
| Component-ID completion during supersession | 0.254 s | 1.013 s |

The 30 macOS editor-handler samples, including existing recovery writes,
ranged from 1.600 to 6.153 ms. The larger cold replay interval includes
initial UI and worker work. The warm Material sample spent about 664 ms
in the Linux native child and 927 ms in the macOS child. Snapshot capture,
tool verification and semantic checks run off the editor thread.
The local sample does not establish an input latency bound.

Windows runtime, packaged first launch and release certification were
unrun in this integration.

## Coverage boundaries

The worker admits the native phase only for an audited engine and
supported project context. A verified SDK can report a first frontend
error, a missing dependency, a native analysis limit or a Godot message
without an authored source range. The editor displays these outcomes
and preserves the SDK's precision. An unlocated generated warning or
error appears in Problems without a gutter target. For example, the
SDK maps a multiline expression island to its authored line, while it
can report an error in the compact form of the same expression without
an authored position.

The editor compiles neither the application nor its dependencies in the
IDE host. The SDK's source-only frontend and admitted native analysis
use a private snapshot. The Build/Run trust flow governs explicit
application execution. Existing project locks adopt the release through Change versions.
[#120 supersedes the original build-gated installation flow](../ide-toolchain-120/README.md).
