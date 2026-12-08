# IDE-UX-02 · Focus and native window evidence

The baseline was the archived beta.2 Linux package. The candidate used the
same Debian 12 x86-64, Openbox/X11, Xvfb and llvmpipe setup under Godot
`4.7.stable.official.5b4e0cb0f`. See the [project proof](../ide-proj-01/README.md)
for verified input hashes. Evidence is scoped to Linux.

## Focus and Linux window checks

| Check | Result |
| --- | --- |
| Native beta.2 focus rectangle at 100% and 200% | FAIL reproduced · [100%](focus-before-100.png) · [200%](focus-before-200.png) |
| Native candidate rectangle at the scroll boundary, 100% and 200%, all four edges | PASS · [100%](focus-after-100.png) · [200%](focus-after-200.png) · [Pixel samples](focus-pixels.log) |
| Keyboard Tab and Shift+Tab, right-edge button focus, scrolling, picker, Tools and zoom reset at 200% | PASS · [Tab screenshot](tab-at-200-percent.png) |
| Native maximize within Openbox work-area margins, maximize on relaunch, exact normal bounds on restore and readable zoom | PASS · [Geometry](window-geometry.jsonl) |
| Native project Editor focus and existing portable package launch | PASS · [Focused editor](../ide-proj-01/editor-ready.png) · [Portable launch](portable.png) · [Log](portable.log) |
| Intel Retina macOS gap diagnosis and remedy | BLOCKED on native owner observations |
| macOS and Windows automated runtime | UNTESTED |

Godot assigns the default LineEdit focus style a two-logical-pixel outward
expansion. In the native manager, the left edge of the focused field and
the left edge of the clipping ScrollContainer coincide. The candidate
draws a mint outline inside the control. Native window diagnostics report
zero outward expansion and the same boundary alignment. The shared theme
uses the inset outline on buttons, options, text and code editors, trees,
lists and tabs. Scroll clipping and keyboard focus following stay enabled.
[Godot default theme](https://github.com/godotengine/godot/blob/5b4e0cb0f/scene/theme/default_theme.cpp#L144)

For replay, use the host from the project proof and the
[IDE-UX-01 commands and Openbox margins](../ide-ux-01/README.md#replay).
Run `tools/prove-window.ts` in the 1280×900 normal and 800×600 dense
scenarios. The dense replay uses saved manual 200% IDE zoom. Xvfb physical
DPI does not reproduce macOS Retina compositing. Rebuild the portable
package with `tools/package-linux.ts` as described there. The tested
portable archive SHA-256 was
`95f411955094b10432fd2ec349a455eebfc653541fcf7f29704a25d3dfb0d0bb`.
The extracted executable opened into a fresh XDG home with no editor
argument, and its diagnostic launch observed the continuous-draw toggle.

## Outstanding macOS evidence

The pinned Cocoa backend maximizes through `NSWindow.zoom`. Its resize
delegate converts the native view frame with the maximum backing factor,
updates the rendering surface and then notifies the root window. The root
normally uses the unstretched viewport at native client resolution and
derives logical layout from IDE zoom. Compare the usable screen and
decorated frame first, then the native client, viewport texture and
logical workspace bounds. A visible gap with matched sizes still requires
checking actual drawable coverage on the Mac. Linux bounds do not measure
that surface. [Cocoa window mode](https://github.com/godotengine/godot/blob/5b4e0cb0f/platform/macos/display_server_macos.mm#L2296) · [Resize delegate](https://github.com/godotengine/godot/blob/5b4e0cb0f/platform/macos/godot_window_delegate.mm#L265) · [Viewport size](https://github.com/godotengine/godot/blob/5b4e0cb0f/scene/main/window.cpp#L1327)

The compatibility renderer updates the OpenGL backing size and native
context. The content view marks the layer for display on size change and
has a resize-specific redraw path. Godot's low-processor mode can skip a
frame when the render server has no pending changes. These paths motivate
the one-launch A/B check. The historical Godot report identifies a
related symptom. The affected resize action and the source of this gap
remain undetermined.
[Cocoa OpenGL sizing](https://github.com/godotengine/godot/blob/5b4e0cb0f/platform/macos/gl_manager_macos_legacy.mm#L84) · [Content view](https://github.com/godotengine/godot/blob/5b4e0cb0f/platform/macos/godot_content_view.mm#L61) · [Redraw gate](https://github.com/godotengine/godot/blob/5b4e0cb0f/main/main.cpp#L5082) · [Godot #85742](https://github.com/godotengine/godot/issues/85742)

Use the [owner's Intel Mac verification steps](../../RELEASE.md#remaining-macos-gap-diagnosis).
Record which maximize, zoom or tiling action causes the gap, with matching
geometry and screenshots before and after restore. The optional
continuous-draw diagnostic applies for one launch. No permanent rendering
or window correction is proposed for the unresolved Mac report.

[Window assignment](https://github.com/papercraftgames/estragon-ide/issues/25)
