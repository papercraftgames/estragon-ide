# IDE-QA-02 · Native startup, completion and interaction

[Issue #106](https://github.com/papercraftgames/estragon-ide/issues/106)
uses branch `ide-qa-106` from owner-merged #105 at
`cda821af8b7e7e16be7f2d231b1013861a84b8c1`.

## Released SDK

The owner-published beta.66 tag and the merge of upstream PR #305 resolve
to `4640962f04544354934d7b27c43931d7da986904`. Both official release
workflows completed on that commit.
[Release](https://github.com/papercraftgames/Estragon/releases/tag/v0.1.0-beta.66) ·
[Merge](https://github.com/papercraftgames/Estragon/pull/305) ·
[ZIP workflow](https://github.com/papercraftgames/Estragon/actions/runs/49020138635) ·
[npm workflow](https://github.com/papercraftgames/Estragon/actions/runs/49020138709)

| Verified artifact | SHA-256 |
| --- | --- |
| Standalone ZIP | `a691c8f747094439a2823b214745912b4a17cabfa459c73fe3df85d8af5d9884` |
| Published checksum file | `7e253a8c7fee91e1c1a99a4f906fb941a6829b183c18a8d8bb739b5d1ee332d0` |
| Scoped npm tarball | `2a5488ba5f870919aed5d666eee76f92397d8d04026af88a5ea072672df143ed` |

Verified the ZIP against the sidecar and GitHub's asset digest. In a
disposable contributor directory, a scripts-disabled registry install
and `npm audit signatures` verified the registry signature and build
attestation. The attestation names the scoped package, release tag,
workflow and merged commit. Addon content matched byte for byte. The
standalone ZIP has a README and the same MIT notice at the addon root.

Catalog revision 7 keeps the earlier pairs and recommends the new SDK
for project creation. The host and project pins stay independent and
existing projects keep their locks. Godot remains
`4.7.stable.official.5b4e0cb0f`. The reviewed Linux editor SHA-256 is
`f85bbc6b15e22416c7d797cd60b63286dd67b9cb13498847056c18520ae55a75`.
The macOS Universal editor SHA-256 is
`445c6f95030e2ca767dd921be1e91bd99e50c3703f91d22a22cd31216c93a80f`.

The first-project replay exposed a lazy workbench regression from #105.
The verified-toolchain callback accessed the unmounted editor before
publishing the new project. It now updates language tools only when the
workbench exists and continues the ordinary verified project publication.

## Startup sequence

The installed beta.7 package reproduced #57 on Intel Retina macOS using
Vulkan Mobile and a disposable home with resize restoration enabled. The
Cocoa window initially showed the boot wordmark centered. As the saved
native maximize animated, the white surface displayed the mark near the
right and then the left of the client area, before the actual workspace
appeared. This is the white engine boot frame. The pinned Godot
RenderingDevice compositor sizes and presents it once using the native
window size. Cocoa can subsequently composite the retained frame during
the live transition. The packaged host now gives this initial presentation
a background only. The existing anchored native startup overlay draws the
approved light or dark artwork in the live client viewport. Its first
draw precedes restored workbench loading.
[Godot boot initialization](https://github.com/godotengine/godot/blob/5b4e0cb0f/main/main.cpp#L3927) ·
[Godot Vulkan boot presentation](https://github.com/godotengine/godot/blob/5b4e0cb0f/servers/rendering/renderer_rd/renderer_compositor_rd.cpp#L214)

![Released beta.7 above and the packaged candidate below during native maximize and workspace restore](retina-startup.jpg)

The top row shows two displaced boot frames and the restored workspace.
The bottom row shows the candidate during the native resize, its centered
live overlay and the restored workspace. The ad-hoc signed Universal 2
candidate used the exact Godot 4.7 macOS template, Vulkan Mobile and the
default driver on macOS 26.7.3 with a Radeon Pro 5300M at 2× backing scale.
Both saved-maximized launches restored a 3584 × 2116 physical-pixel client
with the prior beta.65 Counter lock. The dark saved normal window restored
1280 × 810 physical pixels. A fresh profile opened Welcome at 1920 × 1300.
The captures compare placement.

## Completion and 3D source authority

Both native worker receiver variants returned 377 bare-dot candidates
on Godot 4.7. Roughness was entry 236 in both SDK replies. The `rough`
prefix returned three candidates. The detached worker now budgets JSON
bytes and offers a popup continuation for a larger reply. SDK inference,
filtering and source/acceptance authority use the existing worker.
The native CodeEdit treats a dot as a completion prefix. Its otherwise
empty search string used to suppress a bare-dot result during presentation.
The standalone language replay also passed against beta.61 through .65.
On Linux, the CodeEdit popup exposed all 377 results and native Down
and Return accepted roughness for each receiver. Return also accepted
the prefixed result. The same replay created the project through the
normal recommendation and verified toolchain setup.

The invalid-material replay populated Problems at `src/Counter.gogo:40:39`
through column 52 with the GGX property name and expected `Material` and
actual `Vector3` types. Output retained the native generated validation
message. The original valid source built and launched through the same
trusted Run path.

Two source conditions suppressed the gizmos. A transform field had to
be explicitly authored, and the final returned view was classified as
dynamic if an ordinary statement preceded it in `build_view`. The
adapter now recognizes the direct return at the function-body indentation
and uses native Vector3 defaults for supported absent fields. Transform
aliases that compete for the same native property restrict eligibility.
An ID-less mesh uses the same committed provenance and uniqueness checks
as other native nodes. The count-driven rotation expression remains
read only.

Move and Scale use projected axes and a parent-space camera ray. Rotate
uses projected rings with the native Euler order, including parent
rotation and scale. A drag updates the rendered node temporarily. Release
restores the runtime pose and proposes one checked source edit. Escape
cancels the gesture. Saving and refreshing validates and renders the
committed source through the existing worker.

![Move, Rotate and Scale on the native red Counter mesh before and during each drag](transform-drags.jpg)

Native pointer drags on the beta.66 ID-less mesh changed the rendered red
silhouette under a rotated, nonuniformly scaled parent. Release added
exactly one authored Vector3 field for each gesture. One Undo removed
each edit and one Redo restored it. Escape during Move restored the
rendered pose and left the source unchanged. The original count-driven
rotation remained guarded with a visible explanation. The beta.65
replay also resolved the ID-less mesh and exercised each transform with
the owner's working mesh-material source.

| Native gesture | Authored field inserted by the beta.66 replay |
| --- | --- |
| Move | `position={Vector3(0.0, 0.0, 0.25)}` |
| Rotate | `rotation_degrees={Vector3(0.0, 0.0, 30.0)}` |
| Scale | `scale={Vector3(1.0, 1.0, 1.25)}` |

## Editor-only layout

Native single-click left the layout intact. Two cycles on the document
tab and one on Code hid and restored the three pane regions, with the
Outline already hidden, custom Explorer sizing, the Output tab selected,
and the same dirty buffer, caret and Undo stack. The TabBar's native body
signal distinguishes a tab click from its close and overflow controls.
The document double-click also worked after returning from the Run view.
The original Counter process stayed running in its separate native window.

## Native verification environment

Linux x86-64 replays used Xvfb, Openbox, Mesa llvmpipe, native XTEST input
through `xdotool` and a disposable ALSA null PCM. The host and project
workers used the reviewed Godot binary. The direct Linux bootstrap build
validated 68 sources. It took about 150 seconds in the local VM and was run
directly because the unchanged bootstrap wrapper's 120-second limit
expired there. The Mac editor also validated 68 sources during staging.

```sh
"$editor" --headless --path "$host" --script "$payload/build-worker.gd" \
  -- src/Workspace.gogo "$receipt"
node --experimental-strip-types tools/prove-language.ts \
  "$editor" "$payload" "$new_language_fixture"
"$editor" --headless --path "$host" --export-release Review "$candidate_zip"
codesign --verify --deep --strict "$candidate_app"
```

Raw local receipts, render frames and input logs are in
`/private/tmp/estragon106`. Windows runtime, physical display changes,
and physical audio playback were unrun.
The Linux harness's direct SceneTree exit logged one ObjectDB instance
warning after the interaction assertions completed.

## Repeating owner acceptance

Use the package in a disposable profile. Save a normal client rectangle,
maximize, quit and reopen twice on the Retina screen. Observe the client
from the first visible frame through the restored workspace. Repeat with a
saved normal window, fresh preferences, and light and dark themes. Use
`ESTRAGON_IDE_WINDOW_DIAGNOSTICS=1` to log native client bounds, content
scale and renderer. Try resizing during startup and restoring the normal
window using the native control.

Create a new Counter with the recommended SDK. Use the original mixed
[material fixture](https://github.com/papercraftgames/Estragon/issues/303)
and check the red mesh in 3D Preview. Open completion after
`box_material.` and navigate to a late member, then repeat with a partial
prefix. Select the mesh and exercise all three tools with a literal or
omitted rotation. Repeat Rotate with the original count expression and
check the status. Use Escape during a drag and Undo after a released edit.
In Code, double-click the document tab and Code control with a mixed pane
layout, then restore. Keep the same source draft open during the cycle.
