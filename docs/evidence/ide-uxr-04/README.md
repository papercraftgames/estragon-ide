# IDE-UXR-04 · Native workbench and workspace restoration

[Issue #34](https://github.com/papercraftgames/estragon-ide/issues/34) ·
[Approved light workbench](../../design/approved-ux/previews/editor.png) ·
[Approved dark workbench](../../design/approved-ux/previews/editor-dark.png) ·
[ADR 0018](../../DECISIONS.md#adr-0018--native-workbench-and-per-project-restoration)

Branch ide-uxr-04-workbench, implementation commit
`fe46d9373988bade7af83c0df55819ebcd6fa866`, based on the owner merge
of PR #40 at `742ec1a5ec6468a0b278919d4c3fec7c66d872c8`. Owner
review and merge remain the acceptance gate.

## Environment and commands

Debian 12 Linux x86-64, Node 24.22.2, Godot X11 on Xvfb with Openbox
and Mesa 22.3.6 llvmpipe. The released beta.61 host SDK builds the
standalone workbench. The disposable projects use the separately cached
official beta.62 SDK and reviewed editor.

| Input | SHA-256 |
| --- | --- |
| Godot 4.7.stable.official.5b4e0cb0f Linux editor executable | `f85bbc6b15e22416c7d797cd60b63286dd67b9cb13498847056c18520ae55a75` |
| Host Estragon beta.61 ZIP | `5faea000da4c10a7f1fbdb35758ec4a2beacc92dde1a9a6652669a6f47bd3fb3` |
| Project Estragon beta.62 ZIP | `af3b7ea9b2cf4311833a18bb29125212a0e02d8af7beff9f1d8599b5cc995353` |

```bash
engine=/pins/native/Godot_v4.7-stable_linux.x86_64
sdk=/pins/native/estragon-0.1.0-beta.61.zip
stage=/tmp/uxr04-f
profile="$HOME/uxr04-proof-f"
cache="$HOME/uxr03-proof-e/cache/estragon-ide"
evidence="$PWD/docs/evidence/ide-uxr-04"
node --experimental-strip-types tools/bootstrap.ts "$engine" "$sdk" \
  "$sdk.sha256" "$stage" --build-only
for mode in full restore crash recover layout_off documents_off stale corrupt; do
  xvfb-run -a -s '-screen 0 1600x1024x24' bash \
    "$evidence/replay.sh.txt" "$mode" "$profile" "$stage" "$engine" "$evidence" "$cache"
done
```

The [replay](replay.sh.txt) and [probe](workbench.gd.txt) drive the native
application, CodeEdit input, splitters and real project workers. The
crash step force-closes only the disposable IDE process after its recovery
journal is committed. It then changes the disposable on-disk source to
check conflict protection. Stale and corrupt steps replace only the
disposable local workspace record.

## Acceptance results

| Check | Result |
| --- | --- |
| Exact Linux host pins and native validation | **PASS** · 35 scripts |
| Editing and navigation | **PASS** · multi-file Save All, tab order and close, Unicode Find, authored symbols, formatting, pinned SDK completion, undo and redo across a theme change |
| Project operations and workers | **PASS** · nested source tree, safe path operations, protected metadata, build, incomplete-source diagnostics, rejected build with retained generated output, trusted native Run and owned Stop |
| Separate-process workspace restore | **PASS** · distinct projects, window and theme, pane sizes and visibility, bottom tab, selected document, caret, selection, both scroll offsets, Explorer state, Find and the selected 3D Designer node |
| Forced close and recovery | **PASS** · unsaved draft restored, external source edit detected and retained |
| Restore preferences and invalid state | **PASS** · independent layout and document opt-outs, fallback for stale paths and corrupt state, no project execution on reopen |

The [native log](native.log) records the host validation and focused
replay. The Xvfb driver emitted a VSync warning during native runs.

## Native captures

| Capture | Window and scale |
| --- | --- |
| [Light workbench](workbench-light.png) | 1440 × 900, 100% |
| [Dark workbench](workbench-dark.png) | 1440 × 900, 100% |
| [Compact workbench](workbench-compact.png) | 1024 × 768, 125% |
| [High-scale workbench](workbench-200.png) | 1024 × 768, 200% |

The standard captures measure 236, 268 and 176 logical pixels for the
Explorer, Outline and bottom panel. They show the reference's header,
four menus, mode controls, project actions, source tabs and diagnostic
tabs using the real Counter project. The captures start at the native app
header. The reference includes a 48-pixel prototype navigation bar above
that header. Godot uses its own native CodeEdit line spacing, focus
border, tree markers, tab affordances and splitter handles. At 200% the
command groups wrap and the header navigation becomes icon-only with
tooltips and accessible names. View commands can reveal a side pane at
that scale.

## Limits and review

- Folder moves and deletions are limited to empty authored folders.
  Move referenced source files individually through the existing
  dependency validation.
- The active CodeEdit preserves undo through theme and layout changes.
  Switching buffers or reopening the app starts a fresh undo history,
  consistent with the existing editor behavior.
- Native application runtime on macOS and Windows, physical Retina
  hardware, and regenerated portable packages are **UNTESTED** in this
  phase. Linux 200% viewport scaling is covered by the focused replay.
- ADR 0018 awaits owner review. The existing CI smoke workflow uses the
  same pinned host build command. This issue adds no CI jobs.
