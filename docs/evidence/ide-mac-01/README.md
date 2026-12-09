# IDE-MAC-01 · Window coverage and native application icon

The [window isolation follow-up](window-isolation/README.md) records
the owner-operated stock Godot, AppKit, Go Do, TextEdit and IDE
comparisons. The earlier failure below remains part of the evidence.

## Released beta.4 permanent icon

The owner confirmed that the released beta.4 window gap is gone.
The Tree appeared in the running Dock tile, then the tile showed
the stock Godot icon after quit at the existing installation path.
The same signed release passed at a fresh Applications path.
The merged source is `3a1cb8318a01e440e0cc1dc0135fc8499e03b02d`.
The downloaded macOS archive SHA-256 matched
`7d72b23f327af9924805b18e6071299416fd5ffac9dc2e8242575ac33ad4b9e3`.
[Owner beta.4 findings](https://github.com/papercraftgames/estragon-ide/issues/28#latest-owner-verification--released-beta4-december-8-2026)

### Timestamp refresh at the original installation path

The failing and working installed copies had matching permissions on
all 40 bundle entries and neither had ACL entries. The published ZIP
and both copies use `0755` on bundle directories and the executable,
and `0644` on the signed icon and plist. The group, quarantine metadata
and filesystem identity differ between copies. Both the beta.3 and
beta.4 ZIPs gave the bundle and icon the same January 1980 date even
though their signed icon bytes differ.

With the owner's approval, we changed only the modification times
of the dashed Applications copy, its Contents and Resources
directories, icon and plist. All signed bytes and permission bits
remained in place and both signatures verified. The pinned tile
initially still showed Godot. When re-pinned at the same path with
the updated timestamps, it showed the Tree while closed. By
comparison, re-pinning that path with the archive timestamp
still showed Godot. Dock recorded the updated modification time
in the new pin.

![The same installed beta.4 path shows Godot with archived timestamps and the Tree when re-pinned after the timestamp update](beta4-same-path-timestamp.png)

The release packager now assigns versioned macOS ZIP entries a
deterministic timestamp that advances with first-parent history,
even for commits in the same two-second ZIP timestamp interval.
It checks the final archive's relevant mode and timestamp fields.
The one-time re-pin tested recovery of the already affected tile.
[Related Mozilla investigation](https://bugzilla.mozilla.org/show_bug.cgi?id=493503#c43)

Two independent Linux release-preview builds from
`f6b5e218961b6fab3043c61a8e658155d9225643` matched byte for byte
across all three archives, checksums and provenance. The pinned
Godot 4.7 and Estragon beta.61 cache inputs were reverified.
The macOS archive SHA-256 was
`68f05acf073dd80f4b33678afa7377eadfdb74f0628dcb0a1687bc1229d31059`.
`unzip -Z -T` reported `20261209.005324` for the app and ICNS,
versus `19800101.000000` in released beta.4. The app directory
and executable remained `0755` and the icon remained `0644`.
The existing host pack checks and release attachment dry run passed.
The preview passed strict signature validation on both architectures
after an owner-authorized installation at the original path.
Dock retained the same pin GUID and recorded the preview's newer
bundle timestamp after launch. The owner confirmed the Tree remained
after quitting. This reinstall started from a tile already corrected
by the timestamp test. It shows that the packaged update preserves
the corrected tile.

### Bundle and Dock controls

Read-only checks on the owner's Intel Mac (26.6.2, build 25G83):

- The installed `/Applications/Estragon-IDE.app` matched a fresh
  extraction on the plist, executable, PCK, ICNS and resource seal.
  Both copies passed strict signature verification on both
  architectures. The existing archive inspector also passed.
- The signed plist declares `CFBundleIconFile=icon.icns`,
  `CFBundleIdentifier=com.papercraftgames.estragon-ide`, short version
  `0.1.0` and build `15`. The bundle has one ICNS, with no
  `CFBundleIconName`, asset catalog or custom Finder icon on the
  installed app. Apple `iconutil` decoded all 11 ICNS slots.
  The Tree ICNS SHA-256 is
  `008222f9eb6bd40e824bb61eaa04aec2b74c015528ee0da3f3e9e7a7ee896149`.
- `NSWorkspace.icon(forFile:)` produced identical Tree renders for
  the installed and newly extracted apps at 32, 128, 256 and 512
  pixels, with the IDE fully quit. A disposable re-export of the
  owner's Basic Godot Demo used the same `CFBundleIconFile=icon.icns`
  declaration and resolved its own project icon through AppKit.
- The existing pinned Dock tile and its bookmark both resolved to
  `/Applications/Estragon-IDE.app`. That was also Launch Services'
  preferred application. Historical registration entries are present,
  and the current pinned tile resolves to the installed beta.4 bytes.
  Accessibility reported the tile was inactive. The owner confirmed
  that it still showed the stock Godot icon at that point.

Installed beta.4, fresh beta.4 extraction, and Godot export-template
stock icon, left to right:

![Installed and fresh beta.4 resolve the Tree, beside the stock Godot reference](beta4-inactive-icons.png)

The owner removed only the inactive IDE pin and dragged the same
installed app back into the Dock. The replacement still showed
Godot before launch, showed the Tree during execution, and returned
to Godot on quit. The Dock samples confirm all three states on the
replacement tile, whose URL was still the verified Applications path.

![Re-pinned beta.4 before launch, during execution, and after quit, followed by the Godot-generated candidate after quit](beta4-dock-repin.png)

Re-pinning the original path reproduced the problem. A fresh copy of
the exact signed beta.4 in Downloads showed the Tree in the inactive
Dock tile. The Accessibility URL identified the fresh path, and
the owner confirmed that copy worked. Since the two bundles have
identical bytes and use the same icon declaration, the result depends
on the installation path or macOS state associated with it. The
underlying cache mechanism was not identified.

With the owner's approval, a fresh copy of the exact archive was
staged at `/Applications/Estragon IDE.app`, beside the previous
hyphenated path. Its executable, ICNS and resource seal matched
the release. Both architectures passed strict signature validation
and AppKit resolved the Tree. The owner verified the pinned Tree
before launch, during execution and after complete quit. The Dock
showed Godot for the original path and the Tree for the fresh path
side by side. Accessibility confirmed both URLs and their inactive
state. The new copy remains at `/Applications/Estragon IDE.app`.

![The inactive Dock shows Godot for the old path and the Tree for the fresh path](beta4-applications-paths.png)

![The fresh Applications copy shows the Tree before launch, during execution and after quit](beta4-dock-fresh-cycle.png)

### Compare the macOS editor export path

Godot 4.7's macOS export icon resolves from the export preset's
**Application → Icon** field, then the project **macOS Native Icon**,
then the general project icon. The graphical Export button and
`--export-release` call the same platform exporter. The regular
export copies a supplied ICNS or generates an ICNS from an image
source. The separate Liquid Glass field can add a macOS 26 asset
catalog and `CFBundleIconName` when exported with Xcode 26.
Godot's game startup also treats an embedded bundle icon as present
and skips its project icon override in that case. Estragon's explicit
runtime call is separate from the icon in the signed bundle.
[Godot macOS export properties](https://docs.godotengine.org/en/4.7/classes/class_editorexportplatformmacos.html) ·
[Pinned GUI export](https://github.com/godotengine/godot/blob/5b4e0cb0f/editor/export/project_export.cpp#L1477) ·
[Pinned command-line export](https://github.com/godotengine/godot/blob/5b4e0cb0f/editor/editor_node.cpp#L1405) ·
[Pinned runtime icon selection](https://github.com/godotengine/godot/blob/5b4e0cb0f/main/main.cpp#L4766-L4794)

Two disposable native macOS DMG exports used the pinned Godot
editor and official template, the reviewed IDE host sources and
the owner's Basic Godot Demo export preset with the IDE's identity
and app settings. The template also contained the signed release's
existing worker resources and notices. The first export supplied
the release Tree ICNS. Its finished plist and ICNS matched the
published beta.4 bundle. It used the preset's Xcode ad-hoc signing
with CodeDirectory flags `0x2`. Published beta.4 uses the built-in
signer with flags `0x10002`.

The second export supplied the original 1024-pixel Tree PNG in
the preset's Icon field and let Godot encode it. Both native
exports have identical plists and PCKs. The second ICNS retains
the same artwork and adds the legacy small-icon and mask records
`il32`, `l8mk`, `is32` and `s8mk` in place of the release
ICNS's `icp4`, `icp5` and `icp6` slots. Apple decoded both
variants and the ad-hoc signatures passed for both architectures.
The generated ICNS SHA-256 is
`09cc8a7ebda78089d3897c6f906a21a0444246a8e9608430c9a50d4891be6959`.
The owner confirmed both native export variants showed the Tree
while inactive, and the Godot-generated variant kept it after quit.
Cropped Dock captures corroborated those results. The same beta.4
ICNS worked in the native export and in an unchanged copy of the
released ZIP at a new path. This provides a targeted installation
remedy without an exporter, ICNS or signing change. The owner
confirmed that native editing, Build, Run and Preview worked in
the release at the fresh Applications path.
[Pinned Godot icon encoder](https://github.com/godotengine/godot/blob/5b4e0cb0f/platform/macos/export/export_plugin.cpp#L674-L700)
[Owner verification steps](../../RELEASE.md#verify-the-window-gap-and-tree-icon-on-macos)

## Production Forward+ package

The owner selected Forward+ for the macOS IDE host after the native
Compatibility build reproduced the gap and both RenderingDevice
diagnostics cleared it. The package built from
`fb5fde52c6d4e867e554639818f13987965335d6` on `ide-mac-01` uses
a fresh macOS host import with the compiled Gogo output. It retains
low-processor mode and leaves the RenderingDevice driver to Godot.
The Linux and Windows packs verified as Compatibility. All three
preserve the worker project configuration and Preview bootstrap.

Two independent builds ran in the local Debian 12 x86-64 Linux
container with Node 24.22.2 and the exact reviewed host inputs.
The packager validated 26 Gogo outputs using Estragon beta.61
(`5faea000da4c10a7f1fbdb35758ec4a2beacc92dde1a9a6652669a6f47bd3fb3`)
and Godot `4.7.stable.official.5b4e0cb0f` (Linux x86-64 executable
`f85bbc6b15e22416c7d797cd60b63286dd67b9cb13498847056c18520ae55a75`).
The official template archive matched
`9714459dc071907c0f3d5f17d608faf69e7cda21331fc5d39c4503ffa4e99eec`.

```sh
cache=/tmp/ide-dist-cache
stage=/tmp/mac29-production.Se3eXd
node --experimental-strip-types tools/acquire-dist.ts "$cache" release
for build in first repeat; do
  node --experimental-strip-types tools/package-linux.ts \
    "$cache/native/Godot_v4.7-stable_linux.x86_64" \
    "$cache/native/estragon-0.1.0-beta.61.zip" \
    "$cache/native/estragon-0.1.0-beta.61.zip.sha256" \
    "$cache/templates/Godot_v4.7-stable_export_templates.tpz" \
    "$stage/$build" --all --preview-version ide-v0.1.0-pr.29
done
for file in "$stage"/first/*; do cmp "$file" "$stage/repeat/${file##*/}"; done
(cd "$stage/first" && sha256sum -c SHA256SUMS)
node --experimental-strip-types tools/attach-dist.ts "$stage/first" \
  --dry-run ide-v0.1.0-pr.29 "$(git rev-parse HEAD)"
```

The archives, checksums and provenance matched byte for byte. The
extracted ELF, unsigned Windows PE and helper, and signed Universal 2
bundle passed existing inspectors. A second inspection of the archived
Mac PCK verified Forward+ with default driver selection. The verifier
rejected the same PCK when Compatibility was expected. Apple
`codesign --verify --all-architectures --deep --strict` passed after
local extraction. The bundle identifier remains `com.papercraftgames.estragon-ide`
and this local preview has build number `24`.

The extracted Linux launcher passed an Xvfb/Openbox smoke at
1280 × 900 and 96 requested DPI. The native X11 Tree icon matched its
portable PNG pixel for pixel. F10 maximized and restored the window,
and the launcher closed cleanly. The packaged IDE also created a
beta.61 Counter project in the selected empty directory and entered
the native Editor. The picker replay passed after switching its
folder selection to an explicit double-click on the directory row.

The archive SHA-256 values are in [the preview checksum list](production-SHA256SUMS).
The owner opened the exact Mac preview twice from Finder on the
Intel Retina Mac at macOS 26.6.2 (25G83). The first responsive
Project Manager window appeared about 52 seconds after launch, with
the relaunch taking about eight seconds. Accessibility and WindowServer
both reported the full usable bounds of `[0,30,1792,1090]` at maximize
on both runs. After restore and drag, the reported sizes matched at
848 × 752 and 850 × 754 points, respectively. The owner confirmed
that the gap was gone and the correct Tree appeared in the Dock.

Verification of native editing, Build/Run and Preview on the exact
Mac candidate remains pending. Apple Silicon and Windows runtime
remain untested.
[Production Finder samples](production-finder.log) ·
[Owner verification steps](../../RELEASE.md#verify-the-window-gap-and-tree-icon-on-macos)

Base `fc0aed5410603aa93a3f3b79d35ffbefcafe15e0`, branch `ide-mac-01`.
The owner reported both defects on published beta.3 on an Intel Retina Mac.
The owner identified the Dock as the failing icon surface. They saw no
window gap and saw the Tree in the repeat beta.3 session from a fresh
extraction.
[Issue #28](https://github.com/papercraftgames/estragon-ide/issues/28)

## Published beta.3

Downloaded and extracted the actual [beta.3 release](https://github.com/papercraftgames/estragon-ide/releases/tag/ide-v0.1.0-beta.3).
SHA-256 matched both the release manifest and #28.

```sh
gh release download ide-v0.1.0-beta.3 -p '*macos-universal.zip' -p SHA256SUMS -p provenance.json
shasum -a 256 *macos-universal.zip
unzip -q *macos-universal.zip -d published
app=published/Estragon-IDE/Estragon-IDE.app
plutil -p "$app/Contents/Info.plist"
codesign --verify --all-architectures --strict --verbose=2 "$app"
iconutil -c iconset -o published.iconset "$app/Contents/Resources/icon.icns"
```

The ZIP hashed to `5bdb4be327702dc6c30508701da42604e2a3178c936b4dfed7b2dd0c2ab305f1`.
The bundle is an `APPL` with the executable and resources in their
expected directories. The signed plist names `Resources/icon.icns`
through `CFBundleIconFile=icon.icns`. The ICNS matches the committed Tree.
Apple's tools decoded it and validated both signatures. The released
ICNS has seven PNG records, including the 512 pt 2× representation
(`ic10`). It omits explicit 2× records for 16, 32, 128 and 256 pt.
The candidate adds those four slots using the existing pixel data.
Apple's `iconutil` extraction exposes all four new slots. The PNGs, ICO
and original vector compare byte-for-byte to the prior assets.

The owner's `/Applications/Estragon-IDE.app` matched the release
executable, PCK, ICNS, plist and resource seal byte-for-byte.
`codesign` verified the installed app. The installed bundle had
provenance and quarantine extended attributes. The repeat from the
fresh temporary extraction was started directly, so it exercised a
different path and launch method.

The installed comparison was launched by macOS Launch Services with
`open -W --env ESTRAGON_IDE_WINDOW_DIAGNOSTICS=1 --stdout <log> --stderr <log> /Applications/Estragon-IDE.app`.
`lsappinfo` confirmed the exact running bundle path. It reported the
same maximized startup frame and client geometry as the fresh
extraction. The owner saw full maximize coverage and reproduced the
missing Dock icon on that installed copy. This isolates an observed
difference in launch context with the same signed bundle bytes. It
does not establish which Launch Services or Dock state produced it.
[Installed beta.3 geometry](beta3-installed-window.jsonl)

Both beta.3 version fields are `0.1.0`. The beta.1–3 packaging policy
assigned the same native build number to those distinct releases.
The candidate keeps the short release version and assigns a new build
number as reviewed source advances. The bundle identifier remains
`com.papercraftgames.estragon-ide`. The full release tag is tracked by the
archive name and provenance. Current Apple guidance uses numeric build
versions and calls for an increment before distributing a macOS build.
[Apple bundle build version](https://developer.apple.com/documentation/bundleresources/information-property-list/cfbundleversion)

The exported Godot startup reads `CFBundleIconFile` from the main
`NSBundle`. When it finds that entry it suppresses the project PNG and
the fallback Godot icon. Cocoa owns the Finder icon and the bundled
application identity used during launch. Beta.3 relies on this bundle
lookup for the running icon. The candidate sets the running Cocoa
application icon from the signed ICNS through Godot's
`DisplayServer.set_native_icon()`. The package supplies the same icon
for Finder. The Dock appearance awaits the owner's candidate check.
[Godot icon selection](https://github.com/godotengine/godot/blob/5b4e0cb0f/main/main.cpp#L4764) ·
[Godot bundle lookup](https://github.com/godotengine/godot/blob/5b4e0cb0f/platform/macos/os_macos.mm#L475) ·
[Cocoa application icon setter](https://github.com/godotengine/godot/blob/5b4e0cb0f/platform/macos/display_server_macos.mm#L3290)

## Window source trace

- **Decorated frame and usable screen.** F10 delegates to
  `Window.MODE_MAXIMIZED`; on the pinned Cocoa backend this calls
  `NSWindow.zoom` for decorated windows. Godot returns maximized when
  the Cocoa frame equals `NSScreen.visibleFrame`. System tiling, native
  zoom and fullscreen must be logged by their actual action because they
  can produce different outer frames. Cocoa `NSWindow` rectangles use
  points. Godot publishes both work area and frame using its maximum
  backing factor. [Pinned Cocoa mode and geometry](https://github.com/godotengine/godot/blob/5b4e0cb0f/platform/macos/display_server_macos.mm#L2191)
- **Client, viewport and workspace.** Cocoa's resize delegate reads the
  content view frame, multiplies by the maximum backing factor, updates
  layer scale and resizes the render surface before emitting the window
  rectangle callback. Godot updates the unstretched root viewport at
  client size and divides logical dimensions by the content scale.
  The GGX workspace anchors to that root and insets its controls by
  32 logical pixels horizontally and 20 vertically. Those margins share
  the opaque viewport clear color. A workspace margin cannot reveal the
  desktop by itself. [Cocoa resize delegate](https://github.com/godotengine/godot/blob/5b4e0cb0f/platform/macos/godot_window_delegate.mm#L265) ·
  [Root viewport](https://github.com/godotengine/godot/blob/5b4e0cb0f/scene/main/window.cpp#L1302)
- **Drawable and compositor.** With the legacy OpenGL driver, Cocoa sets
  the CGL surface backing dimensions, selects the high-resolution surface
  preference and updates the context. The view invalidates the layer on
  resize. Its layer delegate forces a frame during live drag resize, and
  low-processor mode otherwise skips frames without pending render changes.
  The root viewport uses the client size. For a Window, Godot reports
  the texture size multiplied by the viewport stretch transform. The
  candidate logs both values so a Retina report can be interpreted
  without mistaking the stretched size for a framebuffer measurement.
  A screenshot shows whether the drawable covered that area
  on screen. If the one-launch continuous-draw comparison changes
  coverage, it motivates checking redraw timing. Historical Godot #85742
  concerns a one-pixel title-bar flicker under other drivers and was
  closed after the original reporter could no longer reproduce it.
  [OpenGL surface](https://github.com/godotengine/godot/blob/5b4e0cb0f/platform/macos/gl_manager_macos_legacy.mm#L84) ·
  [ViewportTexture size](https://github.com/godotengine/godot/blob/5b4e0cb0f/scene/main/viewport.cpp#L173) ·
  [Layer invalidation](https://github.com/godotengine/godot/blob/5b4e0cb0f/platform/macos/godot_content_view.mm#L61) ·
  [Low-processor draw](https://github.com/godotengine/godot/blob/5b4e0cb0f/main/main.cpp#L5082) ·
  [Godot #85742](https://github.com/godotengine/godot/issues/85742)

The requested manual reproduction session used the extracted beta.3
executable on Intel macOS 26.6.2 (25G83) with
`ESTRAGON_IDE_WINDOW_DIAGNOSTICS=1`. At startup the window restored
maximized. The frame and usable area both measured `[0,60,3584,2180]`.
The native client was `3584×2116`, and the 2× logical layout was
`1792×1058`. The API's texture report was `7168×4232`, consistent
with Godot multiplying the client-sized target by the viewport stretch.
The owner saw no gap at startup and reported maximize working during
the repeat. Restoring returned the native frame to
`[550,60,2626,1432]`. The next maximize matched the usable frame and
the second restore returned to the same normal bounds. After the window
moved, the next maximize again matched the usable frame. The log reached
64 resize events with low-processor mode enabled.
[Beta.3 geometry](beta3-macos-window.jsonl)

The owner reproduced the gap after maximizing the candidate. Its
decorated frame still matched the usable area. The client was
`3584×2116`, the viewport stretch was `[2,2]`, and the workspace
occupied the expected inset. On the preceding restore, its normal
frame was `[538,440,2626,1432]`. The owner saw the original Tree in
the candidate's running Dock tile.
[Candidate geometry](candidate-macos-window.jsonl)

The one-launch continuous-draw repeat used the same candidate and
Launch Services path with `ESTRAGON_IDE_DIAG_CONTINUOUS_DRAW=1`.
The owner still saw the gap and the correct Tree. The active window
restored and maximized several times. The last maximize logged
84 resize events in the session and 22 frames drawn since the last
resize. The gap survived continuous drawing.
[Continuous-draw geometry](candidate-continuous-window.jsonl)

A read-only `CGWindowListCopyWindowInfo(.optionOnScreenOnly,
kCGNullWindowID)` sample compared the same process's layer-zero
window with the Godot log. Core Graphics and AppKit agreed on the
screen dimensions of `1792×1120` points and a 2× backing scale.
The app-only `screencapture -x -o -l <window-id>` image measured
`3510×2140` pixels and showed the title bar and IDE content filling
those captured bounds. While active, the maximized window repeatedly
returned to the smaller WindowServer bounds.
[WindowServer samples](candidate-compositor.log) ·
[App-only capture](candidate-compositor.png) ·
[Apple window list API](https://developer.apple.com/documentation/coregraphics/cgwindowlistcopywindowinfo(_:_:))

| State | Godot decorated frame converted to points | WindowServer bounds in points |
| --- | --- | --- |
| Restored | `[269,220,1313,716]` | `[274,223,1286,703]` |
| Maximized | `[0,30,1792,1090]` | `[5,33,1755,1070]` |

The maximized WindowServer bounds leave 5 points on the left and
32 on the right of the usable area. The smaller window also shows a
proportional size difference on restore. The evidence places the
remaining discrepancy between the frame Godot gets from AppKit and
the composed bounds WindowServer reports. It does not identify the
cause of that discrepancy. A source search found reports of separate
low-processor and borderless problems, and no confirmed match for
this decorated-window case.
[Godot #85742](https://github.com/godotengine/godot/issues/85742) ·
[Godot #106939](https://github.com/godotengine/godot/issues/106939)

**Window correction BLOCKED.** The public window APIs report a correct
frame and client, and continuous draw leaves the symptom visible.
The next isolation step is a disposable decorated, opaque Godot window
under the same pinned OpenGL driver. Compare its reported frame with
the same Core Graphics measurement on the owner's Mac. Keep evidence
in #28 and use it to determine whether a native engine report or an
IDE-side correction is justified.
[Owner verification for both defects](../../RELEASE.md#verify-the-window-gap-and-tree-icon-on-macos)

## Candidate evidence

Packaged clean source `e5f2b36bd0e0b8e81337be86b8ed299514cacdb5`
from `ide-mac-01` using the preview label `ide-v0.1.0-beta.4`. The
signed plist has short version `0.1.0` and build version `16`.
The preview label names the review artifact. Release packaging runs
from the owner's exact reviewed main tag.
[Archive hashes](candidate-SHA256SUMS) · [Provenance](candidate-provenance.json)

Linux x86-64 used Docker with Debian 12, Node 24.22.2, MinGW GCC
12-posix, Xvfb/Openbox and Mesa llvmpipe. The asset match used
ImageMagick 6.9.11-60. The first cache acquisition downloaded missing
inputs. A replay verified all cached files against the same pins.

| Input | SHA-256 |
| --- | --- |
| Official Godot 4.7 Linux editor ZIP | `0b1a6c54c2c619c12e169fe9241edda4b81080b519451cec2984bf0d2c6cb73c` |
| Godot Linux editor `4.7.stable.official.5b4e0cb0f` | `f85bbc6b15e22416c7d797cd60b63286dd67b9cb13498847056c18520ae55a75` |
| Estragon host `v0.1.0-beta.61` SDK ZIP | `5faea000da4c10a7f1fbdb35758ec4a2beacc92dde1a9a6652669a6f47bd3fb3` |
| Official matching export-template TPZ | `9714459dc071907c0f3d5f17d608faf69e7cda21331fc5d39c4503ffa4e99eec` |
| Candidate Tree ICNS | `008222f9eb6bd40e824bb61eaa04aec2b74c015528ee0da3f3e9e7a7ee896149` |

```sh
node --experimental-strip-types tools/acquire-dist.ts /tmp/ide-dist-cache release
engine=/tmp/ide-dist-cache/native/Godot_v4.7-stable_linux.x86_64
sdk=/tmp/ide-dist-cache/native/estragon-0.1.0-beta.61.zip
tpz=/tmp/ide-dist-cache/templates/Godot_v4.7-stable_export_templates.tpz
for run in first repeat; do
  node --experimental-strip-types tools/package-linux.ts "$engine" "$sdk" \
    "$sdk.sha256" "$tpz" "/tmp/mac01-final-$run" --all --preview-version ide-v0.1.0-beta.4
done
for file in /tmp/mac01-final-first/*; do
  cmp "$file" "/tmp/mac01-final-repeat/${file##*/}"
done
(cd /tmp/mac01-final-first && sha256sum -c SHA256SUMS)
node --experimental-strip-types tools/attach-dist.ts /tmp/mac01-final-first \
  --dry-run ide-v0.1.0-beta.4 "$(git rev-parse HEAD)"
node --experimental-strip-types tools/bootstrap.ts "$engine" "$sdk" \
  "$sdk.sha256" /tmp/mac01-final-host --build-only
```

The two packaging processes ran concurrently in independent export
stages. Each packed host passed its launch-resource, SDK and icon check.
Native regression used `tools/prove-window.ts "$engine"
 /tmp/mac01-final-host /tmp/mac01-final-window-normal normal` at
1280×900, 96 DPI and the `dense` scenario at 800×600, 192 DPI. Both
used software OpenGL and Openbox with top/bottom/left/right work-area
margins of 32/28/12/14. Pixel samples from both initial screenshots
were `srgb(154,239,220)` at the left, right, top and bottom focus edges.
[Linux geometry](linux-window.jsonl)

For the portable checks, extracted the Linux archive and used
`Estragon-IDE/estragon-ide` in fresh XDG directories under Xvfb/Openbox.
The X11 `_NET_WM_ICON` 256×256 RGBA pixels matched the portable PNG
byte for byte. A focused replay of the folder proof selected an empty
disposable folder, picked the exact verified beta.61 release and local
ZIP, and opened the native Editor. The generated lock matched the SDK
and destination, and creating the project left the sources unbuilt.
The container fell back to its Dummy driver because it has no audio
device. An initial harness attempt had passed an engine flag to the
portable wrapper, and a first folder replay searched for the already
selected release label. Both reran successfully with the wrapper's
normal arguments and the unselected release label.
[Verification log](verification.log)

| Check | Result |
| --- | --- |
| Published beta.3 ZIP digest, Tree ICNS, signed metadata and both architectures | PASS |
| Published beta.3 reported window gap and missing Dock icon | FAIL on the original owner report |
| Published beta.3 repeat maximize and restore | PASS on this Intel Retina session, including full maximize of the installed copy. Earlier gap did not reproduce. |
| Published beta.3 Dock icon | PASS on the temporary direct launch. FAIL reproduced on the Applications copy launched through Launch Services. |
| Candidate Linux normal/maximized/restored bounds and relaunch, automatic/manual scale, focus, scrolling and picker | PASS |
| Candidate portable Linux startup, X11 icon pixels and first exact-folder project | PASS |
| Candidate Windows unsigned x86-64 PE, native file helper and six ICO frames | PASS |
| Candidate macOS bundle, ICNS records, icon resource seal and both Universal 2 ad-hoc signatures | PASS |
| Repeatable candidate archives, SHA-256 and provenance, attachment dry run | PASS |
| Candidate macOS Dock appearance | PASS in the Intel Retina owner session. The candidate was opened from a separate path through Launch Services. |
| Candidate macOS resize/drawable coverage | FAIL. The owner reproduced the gap after maximize with matching native frame and work-area bounds. |
| Windows runtime and shell appearance | UNTESTED |

The macOS archive inspection read the signed plist and resource seal,
checked both Mach-O CodeDirectories and extracted the ICNS with Apple's
`iconutil`. `codesign --verify --all-architectures --strict --verbose=2`
passed and `lipo -archs` reported `x86_64 arm64`. The Linux inspector also
rejected an expected build version of `0.1.0` against the candidate's
signed build version `16`. All candidate archives stayed local.
