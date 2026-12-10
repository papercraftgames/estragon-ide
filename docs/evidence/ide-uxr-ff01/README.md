# IDE-UXR-FF01 · Project-pinned source tooling

[Issue #42](https://github.com/papercraftgames/estragon-ide/issues/42) ·
[ADR 0020](../../DECISIONS.md#adr-0020--project-pinned-source-tool-semantics)

Branch `ide-uxr-ff01-target-tooling` starts at
`213681a82014d915af9f86f49b4b448f47d44199`, the owner merge of PR #47.
Implementation commit `46cf40b884310bdee3c7829dc84c17875c04b1eb`
updates the target dispatch and the native Preview adapter. Commits
`e2d694b2228208ce7909e6dbc62a087cb6fdaac1` and
`1df72a318760bf28ad8bcaba5d61686eca620ed5` adjust the unavailable
source tools presentation.
That tree used the target SDK for completion and definition. Code syntax,
symbols, formatting, Designer metadata and edit decisions, and Preview
ID mapping could still use host tooling.

## Authority and reviewed capabilities

| Operation | Owner after this change |
| --- | --- |
| Syntax colors, caret, selection, scroll, and undo | Host CodeEdit, theme, and lexical coloring |
| Parser diagnostics and authored Outline symbols | Locked source-only process with the released parser and lexical context |
| Completion, import plans and definition | Locked source-only process with the released completion API |
| Formatting | Locked formatter proposes leading-whitespace patches. Host validates the snapshot and applies them through CodeEdit. |
| Designer hierarchy and literal property metadata | Locked parser and ClassDB in a projected view of authored source |
| Designer insertion, sibling order, literals, transform | Locked adapter proposes bounded source ranges, checks supported properties and parses the candidate. Host checks the result digest and applies it as one undoable edit. |
| Preview authored ID and transform mapping | Locked target process over the validated project source inventory and native runtime records |
| Build receipts, source maps, runtime diagnostics and Live View | Existing target worker and trusted runtime. Host renders the verified diagnostics and maps. |

The pinned beta.61 and beta.62 ZIPs contain byte-identical parser,
project-source scope, formatter, format patch applicator, completion,
lexical context and native-attribute scripts. Both reviewed Linux pairs
use the same pinned Godot executable. The replay therefore proves exact
dispatch separately from feature behavior. Native Live View is available
on beta.62 through its existing SDK protocol. Beta.61 keeps the reviewed
ordinary Build and Run path.

| Capability | Beta.61 project | Beta.62 project |
| --- | --- | --- |
| Completion, import plans, definition, syntax, symbols and format | Source tools protocol 2 | Source tools protocol 2 |
| Designer projection, native metadata and supported edits | Source tools protocol 2 | Source tools protocol 2 |
| Native Build and trusted embedded Preview | Build protocol 1 and Preview protocol 1 | Build protocol 1 and Preview protocol 1 |
| Live View | Ordinary Build and Run | SDK Live View protocol 1 |

The IDE uses internal source-tool protocol 2. The isolated mirror holds
the verified SDK, filtered class index and bounded authored snapshots.
Replies carry the worker engine and SDK identity, request ID, operation,
source path and digest. The host checks the current lock, cache and disk
inventory, and matches the open document revision and digest before it
acts. Tab or project changes cancel old requests. CodeEdit applies
formatter ranges and completion import plans. The analysis worker does
not load generated project scripts or initialize the project.

Complex custom Designer aliases whose authored base or constructor
cannot be established within the bounded source adapter require edits
in Code. Native compilation and runtime validation remain behind the
existing Build and Preview trust gates. Actual runtime verification of
other platforms and portable repackaging remain **UNTESTED**.

[Released beta.61 editor APIs](https://github.com/papercraftgames/Estragon/blob/v0.1.0-beta.61/docs/EDITOR.md) ·
[Released beta.62 editor APIs](https://github.com/papercraftgames/Estragon/blob/v0.1.0-beta.62/docs/EDITOR.md)

## Linux setup

Debian 12 x86-64 under Docker, Node 24.22.2, Godot X11 with Xvfb,
Openbox and Mesa llvmpipe. The exact inputs were restored from local
verified caches.

| Input | SHA-256 |
| --- | --- |
| Godot 4.7.stable.official.5b4e0cb0f Linux editor | `f85bbc6b15e22416c7d797cd60b63286dd67b9cb13498847056c18520ae55a75` |
| Estragon v0.1.0-beta.61 host and project ZIP | `5faea000da4c10a7f1fbdb35758ec4a2beacc92dde1a9a6652669a6f47bd3fb3` |
| Estragon v0.1.0-beta.62 project ZIP | `af3b7ea9b2cf4311833a18bb29125212a0e02d8af7beff9f1d8599b5cc995353` |

```bash
engine=/pins/native/Godot_v4.7-stable_linux.x86_64
sdk61=/pins/native/estragon-0.1.0-beta.61.zip
sdk62="$HOME/uxr03-proof-e/cache/estragon-ide/af3b7ea9b2cf4311833a18bb29125212a0e02d8af7beff9f1d8599b5cc995353.zip"
stage=/tmp/ff01-f
profile="$HOME/ff01-proof-g"
status_stage=/tmp/ff01-i
evidence="$PWD/docs/evidence/ide-uxr-ff01"
node --experimental-strip-types tools/bootstrap.ts "$engine" "$sdk61" \
    "$sdk61.sha256" "$stage" --build-only
node --experimental-strip-types tools/prove-language.ts \
    "$engine" "$stage/bootstrap" /tmp/ff01-replay-worker61
node --experimental-strip-types tools/prove-language.ts \
    "$engine" "$stage/bootstrap" /tmp/ff01-replay-worker62 "$sdk62" 0.1.0-beta.62
for mode in full restore; do
    xvfb-run -a -s '-screen 0 1600x1024x24' bash "$evidence/replay.sh.txt" \
        "$profile" "$stage" "$engine" "$sdk61" "$sdk62" "$evidence" "$mode"
done
node --experimental-strip-types tools/bootstrap.ts "$engine" "$sdk61" \
    "$sdk61.sha256" "$status_stage" --build-only
xvfb-run -a -s '-screen 0 1600x1024x24' bash "$evidence/replay.sh.txt" \
    "$profile" "$status_stage" "$engine" "$sdk61" "$sdk62" "$evidence" status
```

The [replay](replay.sh.txt) and [probe](target-tooling.gd.txt) create
disposable managed projects with real release locks and copies of the
shipped Counter, Design2D and Design3D sources. The Counter records
whether its application code executed. Cache and capability failure
tests change only the disposable profile and payload.

The full and restore modes used the same profile. The last status capture
used another disposable profile from the same native replay setup after
its lock switch. The status build includes both presentation fixes.

## Results

| Native check | Result |
| --- | --- |
| Exact beta.61 host build with Godot 4.7, 37 outputs validated | PASS |
| Both locks report their own SDK, the exact engine hash, matching source hash and request provenance | PASS |
| Completion and import planning, native property and signal suggestions, Unicode definition, formatting, syntax diagnostics and Outline symbols | PASS |
| 2D and 3D Designer metadata, buffer-only literals, native insertion, sibling reorder, transform and undo | PASS |
| Dynamic and invalid edits, stale reply and absent Designer adapter leave authored text intact | PASS |
| Each managed lock builds and renders an embedded native Preview with authored ID selection | PASS |
| Beta.62 trusted Run mounts the project and applies a Live View edit in the same process | PASS |
| Missing and corrupt SDK disable target mutations, and restoring exact bytes restores the tools | PASS |
| Validated beta.62-to-beta.61 lock switch, target analysis after the switch, and reopening without execution | PASS |
| Windows and macOS runtime, and portable repackaging | UNTESTED |

[Native replay and wire samples](native.log) ·
[Designer status](locked-tools-unavailable.png) ·
[Code and Problems status](locked-diagnostics-unavailable.png)
