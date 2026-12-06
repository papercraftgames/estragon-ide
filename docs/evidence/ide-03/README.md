# IDE-03 native workspace evidence

The host and target used Estragon `0.1.0-beta.61` from tag commit
`3c1d975c0062678a8d471bfc5a928497eed8e36f`. The release ZIP and checksum
matched SHA-256 `5faea000da4c10a7f1fbdb35758ec4a2beacc92dde1a9a6652669a6f47bd3fb3`.
The pinned Linux x86-64 Godot executable reported
`4.7.stable.official.5b4e0cb0f` and matched SHA-256
`f85bbc6b15e22416c7d797cd60b63286dd67b9cb13498847056c18520ae55a75`.
The proof used Debian 12 in Docker Desktop, UID 501, Xvfb 1280×900×24,
Openbox, Mesa 22.3.6 llvmpipe, Node 24.22.2 and Yarn 1.22.22.
[SDK release](https://github.com/papercraftgames/Estragon/releases/tag/v0.1.0-beta.61) ·
[Godot release](https://github.com/godotengine/godot-builds/releases/tag/4.7-stable)

## Reproduce

Run the [README bootstrap](../../../README.md) with the pinned ZIP, checksum
and executable. Use separate `XDG_DATA_HOME`, `XDG_CONFIG_HOME` and
`XDG_CACHE_HOME` for the proof. The actual bootstrap command used:

```sh
corepack yarn@1.22.22 node --experimental-strip-types tools/bootstrap.ts \
  /old/Godot_v4.7-stable_linux.x86_64 /old/estragon-0.1.0-beta.61.zip \
  /old/estragon-0.1.0-beta.61.zip.sha256 /proof/final-check --build-only

corepack yarn@1.22.22 node --experimental-strip-types tools/prove-language.ts \
  /old/Godot_v4.7-stable_linux.x86_64 /proof/initial/bootstrap /proof/native-language-final
```

The interactive proof ran the same pinned engine with `--path
"/proof/initial/IDE host" --audio-driver Dummy --log-file /proof/workspace.log
-- /proof/initial/bootstrap /old/Godot_v4.7-stable_linux.x86_64`. Xvfb and
Openbox displayed the real Godot windows. Native input used `xdotool` and
screen captures used ImageMagick `import -window`.

The disposable `/proof/Editor Counter` opened from source plus an IDE-02
schema 2 lock, with the exact verified ZIP in the separate cache. In the
editor, create `src/ui/Panel.gogo`, type a Node2D with an unfinished
`return <Tex` in `build_view() -> Element`, and request completion with
Ctrl+Space. Accept Text, undo and redo it, then finish the tag and save.
Use the nested component from Counter with an explicit alias
`const Details = preload("../ui/generated/Panel.gd")` and `<Details />`.
The alias matters because Godot already has a native Panel class. Add
`var workspace_bad: int = "invalid"` to the nested component and Run again
to observe the mapped native error and byte-preserving rollback.

## Results

| Check | Result |
| --- | --- |
| Standalone editor builds and renders | PASS · [Host receipt](host-build.json) · [Workspace](workspace-final.png) |
| CodeEdit typing, syntax feedback, native completion, import insertion, undo and redo | PASS · [Completion while syntax is incomplete](completion-later.png) |
| Shared formatter with native selection and Save | PASS · [Selection after format](format-selection.png) |
| Generated project settings open read only | PASS · [Read-only settings](readonly-settings.png) |
| Tag, import, property, signal, expression and Unicode definition from the exact target worker | PASS · [Language probe](language.log) |
| External change preserves disk and draft, reopening restores draft, Recover saves a separate source | PASS · [Clean refresh](clean-refresh.png) · [Conflict](conflict.png) · [Restored draft](recovered-draft.png) |
| Forced termination preserves the unsaved buffer without writing source | PASS · [Before SIGKILL](crash-before.png) · [After restart](crash-recovered.png) |
| Nested entry selection, move, dependency refusal, explicit deletion and retirement | PASS · [Refusal](dependency-refusal.png) · [Deletion confirmation](delete-confirm.png) · [Retired paths](retired.json) |
| Separate native Counter with nested Gogo component | PASS · [Receipt](multifile-build.json) · [Rendered Counter](counter-run.png) · [Log](counter.log) |
| Native semantic rejection in nested source, navigation and byte-identical generated rollback | PASS · [Receipt](mapped-rejection.json) · [Authored location](diagnostic-location.png) · [Retained byte hashes](rollback.sha256) |

Syntax diagnostics come from the shared tolerant Gogo parser. Native
semantic validation still comes from trusted Build. Completion is
revision-checked and bounded by upstream source-only metadata. The editor
build uses runtime lexical colors. Stock-editor native highlighting and
Live View remain separate. The CodeEdit undo stack is scoped to the current
document activation. Project-path operations conservatively refuse apparent
dependencies and some relative imports. Physical desktop input and other
engine or SDK versions were untested.
