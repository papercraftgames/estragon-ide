# IDE-BATCH-05 native evidence

The owner assigned [#114](https://github.com/papercraftgames/estragon-ide/issues/114)
as one implementation and review. The clean starting point was
`1e22be663133f644ae6699981bddc4f725949d93`. Implementation commit
`ab5fed81cb4fb70b915161519b8ccbaf57112588` contains the native changes
on `ide-batch-05-editor-designer-icons`.

## Environment and pins

Local replay used an Intel Mac on macOS 26.7.3 (25G342), with the stock
Godot Compatibility renderer on AMD Radeon Pro 5300M. The project was
a disposable copy of the owner’s original Pocket Fidget. The retained
host and project SDK release was Estragon `v0.1.0-beta.67`. The pinned
engine reported `4.7.stable.official.5b4e0cb0f`. The native build
validated 73 IDE sources on the implementation commit. The owner’s
original project and IDE branding were outside the writes.

| Reviewed input | SHA-256 |
| --- | --- |
| Estragon beta.67 standalone SDK ZIP | `a305dc69188cb511cda75a25bff4075418f9545941c17e7f4b30dda6bf97e956` |
| Godot macOS Universal editor | `445c6f95030e2ca767dd921be1e91bd99e50c3703f91d22a22cd31216c93a80f` |
| Godot Linux x86-64 editor | `f85bbc6b15e22416c7d797cd60b63286dd67b9cb13498847056c18520ae55a75` |
| Official export template archive | `9714459dc071907c0f3d5f17d608faf69e7cda21331fc5d39c4503ffa4e99eec` |
| Linux Release template | `3154bb4465f616e24b811dd576e9230022872cd80f8d5ab854efed2716b926d4` |
| Windows Release template | `c42eb5d17f683eb8bcd52c19a9f36ebf811b1788623878d5276a7d9ffc09f95c` |
| macOS Universal template ZIP | `b9b036261c18dac2c6ade52ffb592e3842cb9b76d8c8d0f55bc7b99ac4dfeae0` |

The exporter used restored template members after checking their sizes
and SHA-256 values. It reused the same source snapshot for both icon
choices on all three targets.

## #112 · Native settings and text

| Scenario | Result |
| --- | --- |
| Raw and graphical viewport settings | PASS. The native CodeEdit saved 400 × 800, the graphical form read 400 × 800, and Apply patched 390 × 780 on disk. The added native key and adjacent comment survived the patch and subsequent trusted operations. |
| Invalid draft and protected launcher | PASS. An incomplete string and a changed launcher refused publication while the last valid file and recovery draft remained available. |
| Ordinary files and compiler scope | PASS. Root Markdown and an asset-folder CSV opened in the same native editor. The ordinary tab requested no Gogo analysis. Ordinary text left the Gogo source inventory intact. |
| Undo, redo, save all and encoding | PASS. Undo and redo acted on the Markdown tab without changing the CSV draft. Save All retained the CSV’s CRLF and its accented and supplementary Unicode characters. |
| Search and grouped replacement | PASS. Project search found the CSV text. Replacement created a draft with the CRLF disk bytes intact. Grouped revert restored the authored text. The bulk scope excluded `project.godot`. |
| External change and protected files | PASS. A conflicting Markdown draft remained in the recovery journal. Binary content, oversized and symlinked documents, the protected scope file, generated GD and the reserved library path were refused. The native configuration check accepted an InputEventKey, rejected a foreign Object, and refused editor plugin configuration. |

The saved native file is authoritative. Graphical editing captures a
disk revision and applies only changed fields. Build preparation checks
the validated native config hash before launching a project operation.
A running Live View session requires Restart when native settings
change. Mixed line endings can be read, with publication refused to
preserve the original bytes. A project with a root `override.cfg` or
`project.binary` requires resolving that alternate authority before
managed execution. Raw settings use the stock pinned Godot Variant
configuration syntax. The managed launch path and version stay fixed.
Object values are allowed only for native input events, with script
attachments rejected. Unknown supported value records are preserved.
The current native-settings contract is recorded in
[ADR 0039](../../DECISIONS.md#adr-0039--authored-native-settings-and-project-text).

## #110 · Preview layout

At baseline, native Run opened a 480 × 960 window. The child’s logical
viewport and root Control were 390 × 780 using Canvas Items and Expand.
The native window stretch was 1.230769 on both axes. The Shape controls
began at authored y=540, the Nudge row at y=680, and the footer at y=742.
The baseline Designer replay settled at 480 × 320 in its test workbench.
Changing Fit could not reveal the missing controls in that native
frame. [Native Run](captures/pocket-fidget-run.png) ·
[Baseline Designer frame](captures/pocket-fidget-baseline-frame.png)

| Scenario | Result |
| --- | --- |
| Full portrait with nested native 3D | PASS. The logical viewport remained 390 × 780. The adapter transported 384 × 768 and included the Shape, Finish, Pause/Nudge/Reset and footer. |
| Fit, zoom and workbench resize | PASS. Zoom and workbench resizing retained the application layout reference and frame dimensions. Fit restored the full entry canvas. |
| Large, landscape and responsive settings | PASS. Viewport/Keep used 520 × 1340 logical pixels in a 384 × 768 frame. Landscape used 1080 × 720 in a 960 × 640 frame. Canvas Items/Expand responded to the deliberate 640 × 960 window override with a 520 × 780 logical viewport in a 512 × 768 frame. [Tall frame](captures/tall-frame.png) · [Landscape frame](captures/landscape-frame.png) |
| Counter and Designer 3D | PASS. Stock Counter rendered in 2D and the stock Design3D fixture rendered through its native Designer camera. [Counter](captures/counter-frame.png) · [Design3D](captures/design3d-frame.png) |
| Lower-control input and provenance | PASS. Interact incremented the native counter. Select resolved the actual authored Nudge Button and did not modify the source bytes. |

The child reads the exact engine’s Window geometry and stretch
transform. A separate bounded viewport scales the native frame,
including letterboxing, and the frame’s input is mapped back into
application coordinates. The unchanged wire uses one frame credit
and transports at most 1024 × 768 RGB pixels per frame. Runtime window
size changes use the native Window size signal. Preview still represents
one application viewport. Native secondary windows, XR output and
pixel-identical antialiasing after transport downscaling are outside
the Preview contract. [Corrected Fit frame](captures/pocket-fidget-fit-frame.png) ·
[Frame after clicking Nudge](captures/pocket-fidget-nudge-frame.png) ·
[Pinned Godot sizing implementation](https://github.com/godotengine/godot/blob/5b4e0cb0f/scene/main/window.cpp)

## #111 · Diagnostic decoration

| Scenario | Result |
| --- | --- |
| Real inline missing attribute value | PASS. Adding `junk=` before the self-closing MeshInstance3D tag produced the locked parser’s missing-value report at line 56, column 33. A point squiggle and error icon appeared at that reported position. Hover returned the full producer message. Undo cleared the marks without Save or Build. |
| Native expression error and stale Build report | PASS. Godot rejected an authored Vector3 plus String expression and mapped its range to Pocket Fidget line 54, columns 55–86. Editing the buffer invalidated the decoration. |
| Actual native warning | PASS. Godot’s runtime warning from the managed application mapped to line 21. The editor drew its amber warning marker using the actual message. Two warnings emitted at the same authored point retained both messages. |
| Rendering and scope | PASS for light and dark, horizontal scroll and native font geometry. CodeEdit still owns shaping, line numbers, folds, selection and breakpoints. The overlay samples visible native rows and rejects stale, unmapped and out-of-document reports. |
| Meaningful edit measurement | PASS for five measured edits on the real Pocket Fidget source. The existing editor callback measured 1.836–5.318 ms including draft persistence. The instrumentation recorded no extra analysis path for decoration. The local sample does not establish an upper bound for all documents. |

The SDK analysis and build spans use one-based UTF-16 columns.
Runtime points from the current source-map adapter already use
codepoints. The editor reports producer coordinates in Problems and
converts them for native text drawing and navigation. Equivalent
reports combine in Problems and hover. Point fallback marks the
reported position without guessing a source range.
[Light error](captures/diagnostic-light.png) · [Dark error](captures/diagnostic-dark.png) ·
[Native warning](captures/diagnostic-warning.png) ·
[Native text geometry API](https://github.com/godotengine/godot/blob/5b4e0cb0f/scene/gui/text_edit.cpp)

## #113 · Application icons

| Scenario | Result |
| --- | --- |
| Application Icon UI and asset publication | PASS. Selecting the external 256 px transparent SVG previewed real 16/32/64/128 px images. No asset existed on disk before Apply. Apply copied the exact SVG and saved its native setting. |
| Linux Release, inherited and explicit | PASS. Both native ELF artifacts used the reviewed executable. The packed PNG opened through Godot’s native configuration and matched the external portable PNG byte for byte. |
| Windows Release, inherited and explicit | PASS. Both x86-64 PE group directories referenced six decoded frames at 16/32/48/64/128/256 px. The publication check compared every decoded frame against the expected pixels. Windows runtime and Taskbar appearance were unrun. |
| macOS Release, inherited and explicit | PASS. Both Universal bundles declared `CFBundleIconFile=icon.icns`. The decoded permanent icons matched the intended artwork and both bundles passed `codesign --verify --deep --strict`. Both native executables launched and exited on Intel macOS. |
| AppKit file icon before, during and after launch | PASS. Native `NSWorkspace.iconForFile` returned identical TIFF bytes across the three observations for each bundle and different bytes for the two artworks. The inherited TIFF hash was `933a2211da8102368b2145edd6e483983e6b41433fa204b66df5892b80c26a4d`. The override hash was `ce714128f29178d0f14782887c7ffba7c93bd50f27533fffc4836744f76fc262`. Direct Dock tile observation was unrun. |
| Native artwork and bad input | PASS. The bounded decoder accepted the reviewed six-resolution ICO and PNG-bearing ICNS. Missing artwork and an SVG with an external reference were refused. |
| Selective export resource closure and source preservation | PASS. All six exports used explicit selection, retained their effective image resources and left the input config, authored Gogo and original artwork hashes unchanged. |

The native exporters convert input artwork to ICO or ICNS through the
pinned engine. The isolated export stage supplies a bounded PNG and
uses the original resource for closure, with transparent centering
for nonsquare art. The Windows and macOS native variants are opt-in.
SVG decoding accepts bounded, self-contained artwork. Export and
Run surface missing or invalid configured icons before publication
or launch. Linux desktop shell appearance remains a runtime check.
The portable format supplies a PNG without installing desktop files
or assigning an ELF icon.
[Application Icon UI](captures/application-icon.png) ·
[Six native exports](captures/export-results.png) ·
[Windows 4.7 exporter](https://github.com/godotengine/godot/blob/5b4e0cb0f/platform/windows/export/export_plugin.cpp) ·
[macOS 4.7 exporter](https://github.com/godotengine/godot/blob/5b4e0cb0f/platform/macos/export/export_plugin.cpp)

| Native artifact artwork | SHA-256 |
| --- | --- |
| Inherited raster in Linux and Windows PCKs | `bbebb95c3e0351b4e92bd2570cf5d30720f63b33292a97499a09c12b8d5fc318` |
| Explicit raster in Linux and Windows PCKs | `eeae525908f3ac1ffb37dadffdc6186a04e96d24908f48c7ca5f8f55a8e03360` |
| Inherited permanent ICNS | `56cb5dce701727cf183d09fe5ad70587c8b2a60271958337bf7dbcb5e9cae853` |
| Explicit permanent ICNS | `ae5a6be5f5866957979a92e6ecd851e0636fa3693af2a945aed3931d47127e15` |

## Replay

Use the [bootstrap procedure](../../../README.md#start-the-proof) with
the pinned Linux editor for the native smoke build. On macOS, stage the
same source tree, beta.67 addon and bootstrap payload in a disposable
Godot project, then use the same build worker directly. The optional
export replay uses the verified local templates for the host.

```sh
"$editor" --headless --path "$host" --script "$bootstrap/build-worker.gd" \
  -- src/Workspace.gogo "$build_receipt"

node --experimental-strip-types tools/prove-batch-05.ts \
  "$editor" "$host" "$bootstrap" "$original_pocket_fidget" "$sdk_zip" \
  "$new_evidence_directory" --with-exports

codesign --verify --deep --strict "$unpacked_mac_application"
plutil -extract CFBundleIconFile raw -o - "$unpacked_mac_application/Contents/Info.plist"
```

The focused replay and six-export replay completed with zero failed checks. The test driver requires the original Pocket Fidget source and lock.
It copies them into a new output directory and keeps the original
directory read-only. For local developer replay, the staged hosts,
native logs and output artifacts are in
`/private/tmp/estragon-batch-114`. The baseline and candidate native replays both emitted an ObjectDB exit warning during host teardown. Each completed its native checks before exit.
