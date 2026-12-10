# IDE-UXR-FF03 · Per-document history and recovery

Branch `ide-uxr-ff03-document-history` starts at
`331179ec893ce36b196433fe939e9c292193cf8d`, the owner merge of PR #49.
Implementation commit `8b5dcf3c1935555135ddc1c05ed63364359ee504`.
[Issue #44](https://github.com/papercraftgames/estragon-ide/issues/44) ·
[ADR 0022](../../DECISIONS.md#adr-0022--per-document-native-history-and-recovery)

## Baseline and behavior

The [baseline probe](baseline.gd.txt) ran the prior Linux host against a
disposable beta.61 project. The Counter tab had undo after a native edit.
Switching to the second file and back made undo unavailable. The workbench
had one native buffer and cleared its undo stack on document activation.

The new host instantiates one CodeEdit per visited authored tab and reuses
it on activation. The workbench holds at most 50 tabs. A single read-only
buffer handles non-source files. Godot bounds each native undo stack to
1,024 operations. Closing a tab or switching projects releases its native
control. The document service owns the current source, dirty state, disk
identity and recovery journal. The local workspace stores positions and
layout independently of native history.

Designer edits and completion with imports use native complex operations.
Formatting uses ranges from the locked SDK. A large format uses a single
native replacement with remapped carets so a valid format cannot overflow
the native stack halfway through its undo group. A document activation
advances the source generation and invalidates deferred work for the prior
activation. Undo and redo update source diagnostics and the Designer.
Saving makes an undone source revision eligible for the existing Live View
protocol.

## Filesystem and recovery boundaries

Save All stages each dirty buffer and validates disk hashes before publishing
them. The last hash check occurs immediately before each replacement.
Already published files can remain saved if a later publication fails.
Unwritten edits retain their drafts. Linux publishes new names with
no-clobber hard links. Windows uses the existing native helper. macOS
checks destination absence immediately before its native rename under the
IDE operation lock. Moves and removals verify the object that was staged.
If rollback cannot recover the original name safely, the staged source and
lock remain available for recovery.

The IDE lock coordinates participating IDE operations. An arbitrary external
writer can still act between the final identity check and filesystem
publication or change an already open inode. The checks catch detected
conflicts. They provide process-level crash recovery, without a power-loss
durability claim.

Recovery journals use per-session filenames. Linux verifies another owner's
process identity through the existing process marker service. macOS queries
a PID with system `ps`. The portable Windows file helper queries a Windows
process handle. macOS and Windows runtime behavior remains untested.
Older journals are readable. An eligible draft from an exited session can
be recovered while another version remains on disk. The selected record is
retired after verified journal adoption, save or explicit conflict
resolution. The journal reader has a 4 MiB record limit. A failed or
oversized journal write warns and blocks an ordinary close that would lose
the buffer. Saving preserves uniform CRLF. Workspace state is a separate
local record and can fall back safely when corrupted.

## Linux reproduction

Debian 12 Linux x86-64 in Docker with Node 24.22.2, Xvfb, Openbox and
Mesa llvmpipe. The native capture uses the repository's monochrome design
and the real source conflict. The default logical viewport is 1440×900.
No test operates on a user project.

| Input | SHA-256 |
| --- | --- |
| Godot `4.7.stable.official.5b4e0cb0f` Linux editor | `f85bbc6b15e22416c7d797cd60b63286dd67b9cb13498847056c18520ae55a75` |
| Estragon `v0.1.0-beta.61` IDE host ZIP | `5faea000da4c10a7f1fbdb35758ec4a2beacc92dde1a9a6652669a6f47bd3fb3` |
| Estragon `v0.1.0-beta.62` managed project ZIP | `af3b7ea9b2cf4311833a18bb29125212a0e02d8af7beff9f1d8599b5cc995353` |

```bash
engine=/pins/native/Godot_v4.7-stable_linux.x86_64
sdk61=/pins/native/estragon-0.1.0-beta.61.zip
sdk62="$HOME/uxr03-proof-e/cache/estragon-ide/af3b7ea9b2cf4311833a18bb29125212a0e02d8af7beff9f1d8599b5cc995353.zip"
stage=/tmp/ff03-e
node --experimental-strip-types tools/bootstrap.ts "$engine" "$sdk61" \
  "$sdk61.sha256" "$stage" --build-only
bash docs/evidence/ide-uxr-ff03/replay.sh.txt "$HOME/ff03-proof-f" "$stage" "$engine" "$sdk61" "$sdk62" all

x86_64-w64-mingw32-gcc -nostdlib -Wl,--entry,entry -Wl,--subsystem,windows \
  -Wl,--no-insert-timestamp -Os -s -o /tmp/ff03-windows-proof.exe \
  packaging/windows-files.c -lshell32 -lkernel32
file /tmp/ff03-windows-proof.exe
x86_64-w64-mingw32-objdump -p /tmp/ff03-windows-proof.exe | grep -E 'OpenProcess|GetExitCodeProcess|MoveFileExW'
```

The replay creates a managed Counter and copies the shipped 2D and 3D
fixtures. It reopens the same project after a normal quit and after
terminating the owned IDE PID. For concurrency, it starts two native
IDE processes against one disposable project and one recovery directory.
An independent shell writer replaces a disposable source between
selection and deletion. The baseline ran the same pinned engine against
the merged FF02 host using a disposable profile set to reopen its
beta.61 project and the [baseline native script](baseline.gd.txt).
The recorded run used the replay's `exercise` phase and then invoked
`normal`, `crash`, `recovered` and `race` individually on the same fixture.

| Check | Result |
| --- | --- |
| Pinned native host bootstrap | PASS · 37 validated |
| Independent native history, caret and selections, CRLF, redo invalidation and tab limit | PASS |
| Formatter, completion with import, 2D and 3D Designer, and stale worker rejection | PASS |
| Explicit trust, saved undo applied to the same Live View PID, invalid change rejected | PASS |
| Normal and forced-quit recovery, workspace state, conflict Save, Save All, Cancel, Recover and Reload | PASS |
| Two IDE processes, project lock, external replacement, invalid destinations, Move and Delete | PASS |
| Windows native helper using the release compiler flags | PASS · x86-64 PE cross-build |
| macOS and Windows runtime and portable repackaging | UNTESTED |

[Native transcript](native.log) · [Source conflict in the workbench](external-conflict.png)
