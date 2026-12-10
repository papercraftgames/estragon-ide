# IDE-UXR-05 · Embedded Designer and Run session

[Issue #35](https://github.com/papercraftgames/estragon-ide/issues/35) ·
[ADR 0019](../../DECISIONS.md#adr-0019--embedded-native-preview-and-owned-run-session)

Branch `ide-uxr-05-designer-run` at implementation commit
`787673ccd0b8278795afa2c9202dbb58c0f8a8f9` follows the owner merge of
PR #41 at `b0c0c718e5b30d963871885254b25dd7d4b7e929`.

## Native integration options

| Path | Findings at the pinned engine |
| --- | --- |
| Stock editor embedding | The game is a separate process. The editor runs `GameViewPlugin` and controls the host through C++ `EmbeddedProcess`. X11 finds the child's X window and places it using the host rectangle. Windows has a native window implementation. Wayland requires Godot's embedding compositor. macOS pairs its embedded display driver with a layered scene debugger host. The documented `--wid` supplies a parent window identifier and the editor still performs the backend-specific placement and lifecycle. |
| GDExtension window bridge | Godot exposes native window handles. Its cross-process `embed_process` virtual method has no ClassDB binding at the pinned commit. A bridge could implement native backend-specific hosting or use a reviewed new engine API. The latter would still need a Wayland compositor and the macOS layer/debugger protocol. Both routes introduce additional platform binaries and verification work. |
| Shared GPU texture | Godot's RenderingDevice can wrap an existing Vulkan image from an extension. Renderer-local image handles alone convey neither cross-process memory ownership nor synchronization. A portable GPU transport would need platform and renderer interop, including the Compatibility host and macOS Forward+ while keeping the project renderer independent. |
| Live rendered pixel transport | The released Godot engine renders the target Gogo node into a SubViewport. A native preview adapter reads that texture, sends bounded lossless RGB frames over the authenticated local connection and receives viewport size and input. The host updates a native TextureRect. The worker uses a minimized rendering context and the workbench is the interactive surface. |

[Godot game embedding](https://docs.godotengine.org/en/4.7/tutorials/editor/game_embedding.html) ·
[Pinned editor embedding source](https://github.com/godotengine/godot/blob/5b4e0cb0f/editor/run/game_view_plugin.cpp) ·
[Pinned DisplayServer bindings](https://github.com/godotengine/godot/blob/5b4e0cb0f/servers/display/display_server.cpp) ·
[Wayland implementation](https://github.com/godotengine/godot/blob/5b4e0cb0f/platform/linuxbsd/wayland/display_server_wayland.cpp) ·
[macOS host](https://github.com/godotengine/godot/blob/5b4e0cb0f/platform/macos/editor/embedded_process_macos.mm) ·
[RenderingDevice texture interop](https://docs.godotengine.org/en/4.7/classes/class_renderingdevice.html#class-renderingdevice-method-texture-create-from-extension)

The pinned Linux executable lists the dummy renderer for the headless display
server. The Linux probe first verified native viewport pixels, then confirmed
that a direct display-server minimize call after mapping removes the visible
window while SubViewport rendering continues. Calling `hide()` on the main
window fails. The worker waits for its native context to map before requesting
minimization. It reports an unavailable Preview if the display server cannot
enter that mode. Starting a rendering context still creates a native window.

## Environment and commands

Debian 12 Linux x86-64 in Docker, Node 24.22.2, Xvfb/Openbox and Mesa
llvmpipe. The replay uses xdotool and ImageMagick to verify and capture
the native X11 windows. The host and disposable project use
independently verified SDKs.

| Input | SHA-256 |
| --- | --- |
| Godot 4.7.stable.official.5b4e0cb0f Linux editor | `f85bbc6b15e22416c7d797cd60b63286dd67b9cb13498847056c18520ae55a75` |
| Host Estragon v0.1.0-beta.61 ZIP | `5faea000da4c10a7f1fbdb35758ec4a2beacc92dde1a9a6652669a6f47bd3fb3` |
| Project Estragon v0.1.0-beta.62 ZIP | `af3b7ea9b2cf4311833a18bb29125212a0e02d8af7beff9f1d8599b5cc995353` |

```bash
engine=/pins/native/Godot_v4.7-stable_linux.x86_64
sdk=/pins/native/estragon-0.1.0-beta.61.zip
stage=/tmp/uxr05-f
profile="$HOME/uxr05-proof-f"
cache="$HOME/uxr03-proof-e/cache/estragon-ide"
evidence="$PWD/docs/evidence/ide-uxr-05"
node --experimental-strip-types tools/bootstrap.ts "$engine" "$sdk" \
  "$sdk.sha256" "$stage" --build-only
for mode in full restore; do
  xvfb-run -a -s '-screen 0 1600x1024x24' bash \
    "$evidence/replay.sh.txt" "$profile" "$stage" "$engine" "$evidence" "$cache" "$mode"
done
```

The [replay](replay.sh.txt) and [native probe](native-workspaces.gd.txt)
create a disposable project, copy the shipped Gogo views, and exercise the
real Preview, Run and Live View services. The Counter probe instruments
the disposable copies to log the project PID, rendered label instance
and count. The rendering test checks fixture pixels and selection, and
queries visible X11 windows by the owned renderer PID.

## Acceptance results

| Check | Result |
| --- | --- |
| Pinned native host build | **PASS** · 36 scripts validated |
| Live embedded Design2D | **PASS** · rendered fixture pixels, native input, selection both ways, pan and zoom, refresh and close, no visible renderer window on X11 |
| Source edits | **PASS** · literal edit, component insertion, safe sibling reorder, invalid edit rejection, read-only dynamic rows, locate in code, undo and redo |
| Live embedded Design3D | **PASS** · real meshes, authored cube selection, native translation with undo, inspector transform, orbit and zoom, renderer death cleanup |
| Run and SDK Live View | **PASS** · real Counter input, retained count, PID and rendered node, rejected invalid and stale builds with unchanged generated output, repair, fresh Restart and owned Stop |
| Fresh process restore | **PASS** · Designer mode, source tabs, selected node, hierarchy width and camera restored without a live session |

The [native log](native.log) records the run. The 2D sample observed about
5.6 frames per second and 919 ms from sending the click to seeing the
instrumented native button handler's output. These are single
observations under software rendering in the Linux VM. The display
driver emitted a VSync warning during the replay.

## Native captures

| Capture | Native view |
| --- | --- |
| [Light 2D](designer-light.png) and [dark 2D](designer-dark.png) | 1440 × 900 at 100%, shipped Design2D view with the native caption selected |
| [3D perspective](designer-3d.png) | 1440 × 900 at 100%, shipped Design3D mesh and native translation handles |
| [Compact](designer-compact.png) and [200%](designer-200.png) | 1024 × 768 at 125% and 200%, with native viewport dimensions |
| [Run workbench](run-session.png) and [desktop with Counter](run-desktop.png) | 1440 × 900 at 100%, with actual session output and the native Counter window at count 1 |

The captures keep the shared workbench header, left hierarchy, central
view, right inspector and diagnostics. The light and dark workbench
themes leave the target's native project colors intact. The 3D render
uses the project's actual geometry and materials. The compact layout
wraps controls and can hide panes to prioritize the canvas. The desktop
capture shows the ordinary game window over the separate Run workbench.

## Limits

- The Preview streams at most one unacknowledged RGB frame. Dimensions
  are bounded to 1024 × 768, and the producer limits frame submissions
  to one every 45 ms. Local readback, compression and texture upload
  use more bandwidth and CPU than sharing GPU handles.
- The standalone game uses its own native window. The Run workbench
  shows the exact session and mapped diagnostics. Full application input
  and SDK-owned Live View remain in the existing game process.
- Native Wayland, macOS/Retina, Windows, alternate project renderers
  and refreshed portable packages are **UNTESTED** in this phase. There
  is no new CI job or upstream change.
- The merge and visual acceptance still require owner review.
