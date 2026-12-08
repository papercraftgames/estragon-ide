# IDE-UX-01 desktop window verification

Branch `ide-ux-01`. Product source commit `7cffffd99131f6fc9c7b9418dd53e71415e00e62`.
The proof uses the existing Debian 12 x86-64 Docker Desktop environment
with Mesa 22.3.6 llvmpipe, Xvfb, Openbox, Node 24.22.2, xdotool,
ImageMagick and Tesseract. Each replay has a disposable XDG home.

| Input | SHA-256 |
| --- | --- |
| Godot Linux x86-64 editor `4.7.stable.official.5b4e0cb0f` | `f85bbc6b15e22416c7d797cd60b63286dd67b9cb13498847056c18520ae55a75` |
| Estragon beta.61 IDE host SDK | `5faea000da4c10a7f1fbdb35758ec4a2beacc92dde1a9a6652669a6f47bd3fb3` |
| Estragon beta.62 project SDK | `af3b7ea9b2cf4311833a18bb29125212a0e02d8af7beff9f1d8599b5cc995353` |
| Godot 4.7-stable export template archive | `9714459dc071907c0f3d5f17d608faf69e7cda21331fc5d39c4503ffa4e99eec` |

## Native geometry

The normal X11 launch uses a 960×650 native client at factor 1. The
Openbox work area is `[12, 32, 1254, 840]`, using `[x, y, width, height]`
throughout. Native maximize produced frame `[12, 32, 1254, 840]` and
client `[12, 51, 1254, 821]`. Relaunch restored the maximized state.
F10 then restored the exact pre-maximize client `[64, 76, 890, 610]`.
[Geometry](window-geometry.jsonl) · [Normal](normal.png) · [Maximized](maximized.png)

For the constrained geometry case, Xvfb was configured with `-dpi 192`
and a 800×600 screen. Godot's XRandR path actually reported 95 physical
DPI and an X11 scale of 1. A legacy 200% preference drove the real IDE
canvas at a simulated 2× scale. The saved client was off-screen. On
startup the visible frame filled the 774×540 work area in windowed mode
and the IDE laid out its controls in a 386×251 canvas. The scrollable
manager stayed at 200%. The file picker fit its own template bounds inside
the canvas so both actions remained visible. Tools accepted Escape and the
View menu returned the IDE to automatic scale.
[Manager at 200%](small-at-200-percent.png) · [File picker](picker-at-200-percent.png) ·
[Tools](tools-at-200-percent.png) · [Native View menu](view-at-200-percent.png)

| Check | Result |
| --- | --- |
| Pinned host native import, compiler validation, default automatic scale and migration of legacy 100% | PASS |
| Pinned Linux package verification and fresh portable launch without an editor argument | PASS · [Checksum](Estragon-IDE-linux-x86_64.tar.gz.sha256) · [Runtime and diagnostics](portable.log) |
| Keyboard zoom and reset, 200% on a constrained work area, off-screen recovery and Tools keyboard dismissal | PASS |
| Native frame equal to work area, remembered normal bounds and maximized relaunch with reserved desktop margins | PASS |
| Scoped Ctrl+S from native CodeEdit at 110%, Ctrl+0 reset and a separately trusted F7 Build | PASS |
| beta.62 trusted Run, native Counter window kept across a saved title edit, and owned Stop | PASS · [Retained native frame](retained-game.png) |
| Synthetic macOS coordinate scales 1× and 2×, Windows effective DPI 144, Wayland surface 1.25× and X11 physical DPI 192 | PASS in the compiled policy on Linux |
| macOS, Windows and Wayland application runtime, physical mixed-DPI display movement, OS compositor shadows and tiling | UNTESTED |

## Replay

Use the verified local archives and unused output directories. Set
`<margins>` in a copy of Openbox's configuration to top 32, bottom 28,
left 12 and right 14. The repository harness asserts the native geometry
it observes through Godot and drives the actual keyboard controls.

```sh
engine=/tmp/dist-cache-proof/native/Godot_v4.7-stable_linux.x86_64
sdk=/tmp/dist-cache-proof/native/estragon-0.1.0-beta.61.zip
tpz=/tmp/dist-cache-proof/templates/Godot_v4.7-stable_export_templates.tpz
host=/tmp/ux-host-accept

node --experimental-strip-types tools/bootstrap.ts "$engine" "$sdk" \
  "$sdk.sha256" "$host" --build-only
node --experimental-strip-types tools/package-linux.ts "$engine" "$sdk" \
  "$sdk.sha256" "$tpz" /tmp/ux-package-accept

native() {
  LIBGL_ALWAYS_SOFTWARE=1 LP_NUM_THREADS=2 OMP_THREAD_LIMIT=1 \
    xvfb-run -a -s "$1" sh -c '
      openbox --config-file /tmp/ux-openbox.xml >/tmp/ux-openbox.log 2>&1 &
      sleep 0.5
      exec node --experimental-strip-types /repo/tools/prove-window.ts "$@"
    ' sh "$engine" "$host" "$2" "$3"
}
native '-screen 0 1280x900x24 -dpi 96' /tmp/ux-check-accept-normal normal
native '-screen 0 800x600x24 -dpi 192' /tmp/ux-check-accept-dense dense
```

The project replay opened a disposable beta.62 Counter with its verified
lock, used Alt+E to enter the editor and exercised the native Browse
dialog, then edited the source at 110% and saved with Ctrl+S. F7 followed
by Enter completed the trusted native build. With Live View enabled,
F5 followed by Enter opened the native Counter. A saved label change drew
“Window proof” in the same window. Shift+F5 removed the owned Run marker.

Synthetic scale checks called the compiled Gogo policy through
`godot --headless --path "$host/IDE host" --script /tmp/ux-scale-policy.gd`
with synthetic inputs. The host smoke and package checks use the regular
contributor commands. The portable archive was extracted into a fresh XDG
home and launched with `ESTRAGON_IDE_WINDOW_DIAGNOSTICS=1` under Openbox.
The archive stayed local.

## Native platform findings

Cocoa's `screen_get_scale` reports the selected NSScreen backing factor.
Godot sizes and positions IDE windows, decorated frames and work areas in
Cocoa coordinates multiplied by the maximum backing factor observed at
startup. In the root Window's unstretched configuration, Godot keeps
the render viewport at client resolution and derives logical UI size by
dividing by `content_scale_factor`. The IDE applies the coordinate factor
once. Movement triggers a geometry sample and native diagnostics report
both the active screen backing scale and the coordinate factor.
[Cocoa scale and geometry](https://github.com/godotengine/godot/blob/5b4e0cb0f/platform/macos/display_server_macos.mm#L1363) ·
[Window viewport transform](https://github.com/godotengine/godot/blob/5b4e0cb0f/scene/main/window.cpp#L1327)

Win32 queries effective per-monitor DPI. Wayland supplies the main
surface's fractional scale, leaves global positioning to the compositor,
and exposes output bounds where the API lacks work-area and decoration
information. X11 estimates physical DPI from RandR and the IDE uses
1× automatically. Native popup menus inherit their parent viewport's
transform.
[Win32 DPI](https://github.com/godotengine/godot/blob/5b4e0cb0f/platform/windows/display_server_windows.cpp#L1480) ·
[Wayland display queries](https://github.com/godotengine/godot/blob/5b4e0cb0f/platform/linuxbsd/wayland/display_server_wayland.cpp#L703) ·
[X11 DPI](https://github.com/godotengine/godot/blob/5b4e0cb0f/platform/linuxbsd/x11/display_server_x11.cpp#L1658) ·
[Popup scale](https://github.com/godotengine/godot/blob/5b4e0cb0f/scene/gui/popup_menu.cpp#L3677)

Godot's decorated macOS maximize calls `NSWindow.zoom`. Its mode getter
reports maximized when the frame matches `NSScreen.visibleFrame`. The
green button also exposes Apple tiling and fullscreen. Tiling margins
and compositor shadows can produce visible gaps. The exact operation and native bounds behind the reported macOS gap remain unknown. The IDE
keeps native chrome and delegates maximize to Godot. The owner can
compare the new diagnostic frame and usable work area on the Retina
Mac before deciding whether a backend limitation remains.
[Cocoa maximize and mode](https://github.com/godotengine/godot/blob/5b4e0cb0f/platform/macos/display_server_macos.mm#L2296) ·
[Apple tiling margins](https://support.apple.com/en-euro/guide/mac-help/mchl118087b0/mac/27) ·
[Owner manual checks](../../RELEASE.md#desktop-scale-and-native-window-geometry)
