# IDE-05 Designer and native Preview evidence

The proof uses Debian 12 Linux x86-64 in Docker Desktop, Xvfb at
1280×900×24, Openbox, and Mesa llvmpipe. The contributor harness uses
Node 24.22.2, Yarn 1.22.22, xdotool, ImageMagick and Tesseract.
It drives the standalone IDE and both native preview windows.

| Toolchain | Exact pin |
| --- | --- |
| Godot executable | `4.7.stable.official.5b4e0cb0f`, SHA-256 `f85bbc6b15e22416c7d797cd60b63286dd67b9cb13498847056c18520ae55a75` |
| IDE host and 2D target | Estragon `v0.1.0-beta.61`, published ZIP SHA-256 `5faea000da4c10a7f1fbdb35758ec4a2beacc92dde1a9a6652669a6f47bd3fb3` |
| 3D target | Estragon `v0.1.0-beta.62` at `a3279f9bd2d8578939830414bacdae31e9eeca56`, published ZIP SHA-256 `af3b7ea9b2cf4311833a18bb29125212a0e02d8af7beff9f1d8599b5cc995353` |

[Godot download](https://github.com/godotengine/godot-builds/releases/tag/4.7-stable) ·
[SDK beta.61](https://github.com/papercraftgames/Estragon/releases/tag/v0.1.0-beta.61) ·
[SDK beta.62](https://github.com/papercraftgames/Estragon/releases/tag/v0.1.0-beta.62)

## Replay

Keep each SDK ZIP beside its published checksum. Supply an unused absolute
output directory. The proof creates its own managed projects.

```sh
engine=/old/Godot_v4.7-stable_linux.x86_64
sdk61=/old/estragon-0.1.0-beta.61.zip
sdk62=/proof/estragon-0.1.0-beta.62.zip
work=/proof/design-acceptance

corepack yarn@1.22.22 node --experimental-strip-types tools/bootstrap.ts \
  "$engine" "$sdk61" "$sdk61.sha256" "$work" --build-only
LIBGL_ALWAYS_SOFTWARE=1 LP_NUM_THREADS=2 xvfb-run -a -s '-screen 0 1280x900x24' bash -c '
  openbox >/tmp/estragon-design-openbox.log 2>&1 &
  exec corepack yarn@1.22.22 node --experimental-strip-types tools/prove-designer.ts "$@"
' bash "$engine" "$work" "$sdk61" "$sdk62"
```

Set `ESTRAGON_DESIGN_PROOF=2d` or `ESTRAGON_DESIGN_PROOF=3d` to run one
dimension in a fresh workspace and display.

The [source model probe](model-probe.gd.txt) ran with the checkout mounted
at `/repo`. Copy it to a disposable `.gd` path and use the compiled host
to check Length metadata, parser ranges, native insertion and static moves.

```sh
cp docs/evidence/ide-05/model-probe.gd.txt "$work/model-probe.gd"
XDG_DATA_HOME="$work/data" XDG_CACHE_HOME="$work/cache" \
  "$engine" --headless --path "$work/IDE host" --script "$work/model-probe.gd"
```

## Scope

The editable shape is a directly returned static `build_view()` tree.
Expressions, spreads, dynamic or repeated children, preset layouts, and
custom component property metadata remain read only in the inspector.
The property editor uses native metadata and the released SDK's Length
validator. It uses quoted strings, finite scalar literals, hexadecimal
colors, and literal Vector2 and Vector3 constructors. Native enum and
resource properties are edited in CodeEdit. Insertion accepts a native
Node or a simple Gogo preload alias. Moves work between adjacent static
siblings without intervening comments or expressions.

Native selection uses literal GGX IDs from the matching build. The
selection tools support native Control bounds, sprites, SDK 2D layout
bounds, and basic 3D mesh bounds or a projected origin. Preview 3D adds
a camera and a light for inspection. Translation handles author only
one coordinate of an existing, editable position literal. The
separate window runs trusted project code. Refresh opens a new process
and starts application state again. A refresh rejected at build time
leaves the last valid generated files available for the next build.

The proof covers Linux x86-64 only. Embedded preview, complex custom
render targets and camera arrangements, and platforms outside the
pinned Linux pair were not exercised.

## Results

| Check | Result |
| --- | --- |
| Exact pinned standalone host bootstrap | PASS · [18 validated Gogo scripts](host-build.log) |
| Static outline and native writable properties, SDK Length validation, native insertion, static sibling moves, expression and dynamic read-only behavior | PASS · [Source model probe](source-model.log) |
| Real interactive 2D composition, pan and zoom, source-to-preview and preview-to-source, repeated native instances | PASS · [2D](native-2d.png) · [Input](native-input.png) · [Navigation](2d-pan-zoom.png) · [From source](source-to-preview.png) · [From preview](preview-to-source.png) · [Repeated site](repeated-read-only.png) |
| Literal editing with native undo and redo, component and import insertion, fresh state on refresh, unrelated source preserved | PASS · [2D log](native-2d.log) · [Inserted component](2d-imported-child.png) · [2D source diff](2d-source.diff) |
| Rejected build leaves previous generated Godot script, repair and direct code edit refresh, owned preview crash cleanup | PASS · [Build rejection](invalid-build.png) · [Code refresh](code-refresh.png) · [Crash recovery](preview-crash.png) |
| Real 3D meshes, orbit and zoom, source-to-preview and preview-to-source | PASS · [3D](native-3d.png) · [Orbit](3d-orbit-zoom.png) · [From source](3d-source-to-preview.png) · [From preview](3d-preview-to-source.png) |
| 3D handle edits only the authored X coordinate, undo and redo, refresh and project close | PASS · [Handle](3d-handles.png) · [Refreshed view](3d-refreshed.png) · [3D source diff](3d-source.diff) · [3D log](native-3d.log) |
| Existing beta.61 Build/Run, syntax and semantic rollback, crash and source-only reopen | PASS · [Regression log](beta61-regression.log) |
| Embedded previews, other engines/platforms and complex scenes outside the scoped geometry | UNTESTED |
