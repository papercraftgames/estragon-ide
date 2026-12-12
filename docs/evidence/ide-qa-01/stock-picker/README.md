# Owner counterexample replay

[Issue #98](https://github.com/papercraftgames/estragon-ide/issues/98) ·
[PR #99](https://github.com/papercraftgames/estragon-ide/pull/99) ·
[Desktop QA](../README.md)

## Ordinary Godot project

The owner observed a native Open panel and a real `file_selected` signal in
an ordinary Node2D project on the pinned Intel Mac. The follow-up reproduced
it before changing the IDE. macOS 26.7.3 (25G342), Intel x86-64, Cocoa, and
AMD Radeon Pro 5300M ran the official
`4.7.stable.official.5b4e0cb0f` executable in Vulkan Forward+. The editor
binary SHA-256 was
`445c6f95030e2ca767dd921be1e91bd99e50c3703f91d22a22cd31216c93a80f`.

[The fixture](ordinary-node2d.gd.txt) builds its controls as an ordinary
Node2D. To replay, save the fixture as `Main.gd`, attach it to a Node2D
in `Main.tscn`, set it as the project entry, turn off
`display/window/subwindows/embed_subwindows` and use Forward+. Set
`INPUT` to an absolute disposable directory with the two named folders,
an SVG and two PNGs. Launch the project as an independent native main
window and use the displayed buttons.

```sh
/Applications/Godot.app/Contents/MacOS/Godot \
  --path /private/tmp/ide98-stock --audio-driver Dummy
```

| Native operation | Observed terminal signal |
| --- | --- |
| Open File, select `icon.svg` | **PASS** `file_selected` with the full path |
| Open Directory, select row `Folder É` then `Folder 二` | **PASS** both `dir_selected` paths |
| Open Directory, open the current directory | **PASS** `dir_selected` with the directory path |
| Cancel Open Directory and Cancel Save | **PASS** separate zero-argument `canceled` signal |
| Open Multiple, Command-click two PNGs | **PASS** `files_selected` with both absolute paths |
| Open Any, choose a directory then a file | **PASS** `dir_selected` then `file_selected` |
| Save, accept `New Export` | **PASS** `file_selected` with the proposed path. The test saved no bytes to that location. |

[First replay](ordinary.log) · [Attached sheet replay](attached.log) ·
[SVG chooser](ordinary-single.jpg) · [Multiple files](ordinary-multiple.jpg) ·
[Save](ordinary-save.jpg)

The first replay used both attached and standalone panels, as recorded by
the transient flag. The follow-up used attached sheets for every tested
mode. The Cocoa accessibility tree showed an `AXSheet` under the
application window. The fixture's Godot FileDialog window remained
invisible. Pointer events selected the visible rows and buttons. The
engine stayed running across requests. The earlier direct backend
experiment does not explain the previous result because it did not
confirm the same input and terminal-signal path.

The native Open-current and Save results in that fixture sometimes used
`/tmp` instead of `/private/tmp`. These are aliases on this Mac. The
integrated replay uses a disposable home-directory path and retains the
IDE's existing symlink restrictions.

## Shared picker verification

The staged host used the reviewed beta.64 SDK ZIP
(`cf54f9e48de81ef0653aac8dce00af5bf2b3bffc0353b3a99aa4e5bf373ff292`)
and the official 4.7-stable templates
(`9714459dc071907c0f3d5f17d608faf69e7cda21331fc5d39c4503ffa4e99eec`).
The existing build worker validated 67 Gogo sources. The final picker
guard was also checked through the installed compiler and native loader.

```sh
"$godot" --headless --path "$host" --import --recovery-mode
"$godot" --headless --path "$host" --script "$bootstrap/build-worker.gd" -- \
  src/Workspace.gogo "$stage/receipt.json"
ESTRAGON_IDE_PROFILE=1 "$godot" --path "$host" --audio-driver Dummy -- \
  "$bootstrap" "$godot"
```

**PASS** in the staged IDE for A/B selection, two cancellations, opening
the current folder, requesting-control focus, New Project parent, Open
Project, SDK ZIP/checksum, two filtered PNGs with byte-identical copies
and Godot import records, export Save, templates and runtime library ZIP.
The editor picker supplied a validated Open Any path. The separate editor
verification assertion failed after the terminal chooser signal.

[Native build](host-build.log) · [Targeted validation](targeted-validation.log) ·
[Staged replay](staged.log) · [Terminal event trace](staged-picker-events.log) ·
[Directory row](staged-folder.jpg) · [Open Project](staged-open-project.jpg) ·
[Filtered assets](staged-assets.jpg) · [Export Save](staged-save.jpg)

**PASS** in headless mode for reporting unavailable native file selection
without opening a Godot filesystem browser or retaining the request.
[Headless result](headless.log)

## Signed candidate

The local signed Universal 2 package passed
`codesign --verify --deep --strict`. The pack includes the pinned SDK and
preserves the Forward+ default. The release UI proof used the existing
diagnostic OpenGL render option after the first Vulkan launch stalled.
The picker and modal window path remained AppKit. The staged IDE replay
above used Forward+. No engine, SDK, packaging policy or default renderer
changed.

```sh
"$godot" --headless --path "$package_host" --export-release 'Estragon IDE' "$package_zip"
codesign --verify --deep --strict "$app"
ESTRAGON_IDE_PROFILE=1 "$app/Contents/MacOS/Estragon IDE 98 Stock Candidate" \
  --accessibility always --rendering-method gl_compatibility --rendering-driver opengl3 \
  --audio-driver Dummy -- "$app/Contents/Resources/bootstrap" "$godot"
```

```text
/private/tmp/ide98-stock/signed/Estragon-IDE-local-macos-universal.zip
SHA-256 901afbc8631a1b5f40188c04bd04446f4d2f84b878c3c660155db344a41dc328
```

[Signed build log](package-build.log) ·
[Signed folder panel](packaged-folder.jpg) · [Signed Open Project](packaged-open.jpg) ·
[Signed filtered assets](packaged-assets.jpg) · [Signed editor bundle selection](packaged-editor.jpg)

**PASS** in the signed application UI for folder A/B and relaunch
persistence, two cancellations and the current folder, New Project parent,
Open Project, filtered multiple-file selection, Toolchains SDK ZIP, export
Save and template selection, and the runtime library ZIP. The first asset
operation copied both files and reported a missing offline SDK cache.
After installing the exact SDK ZIP through Toolchains, the signed app
imported both original copies and produced both Godot sidecars. The
Open Any picker accepted the copied editor bundle. Its subsequent version
subprocess timed out. Relaunch verified the original installed editor,
which performed the asset import.

[Signed replay](signed-replay.log) · [Signed signal trace](signed-picker-events.log) ·
[Signed Save](packaged-save.jpg)

Linux GUI interaction remains blocked locally by the missing Docker
daemon. Windows and Apple silicon runtime interaction are untested.
