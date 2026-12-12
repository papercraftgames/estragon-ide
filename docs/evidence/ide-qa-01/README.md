# IDE-QA-01 desktop QA

[Assignment #98](https://github.com/papercraftgames/estragon-ide/issues/98) · [Cumulative owner checklist](../cumulative-owner-acceptance.md) · [Approved UX](../../design/approved-ux/README.md)

The branch is `ide-qa-01-native-desktop` from owner-merged main
`9e4ae1953bd7d821b592e9ee3baf20981ab911e9`. The before images are local
native captures of that revision. The owner screenshots identify the four
observations. The captures here use a disposable Counter and local profile.

## Native chooser decision

The owner demonstrated an official Godot 4.7 `5b4e0cb0f` Forward+ Node2D
project that opened a real Cocoa panel through `FileDialog` and printed the
selected absolute SVG path. The standalone replay reproduced that result.
It then exercised directory rows and the current directory, cancellation,
multiple filtered files, both Open Any result types, and Save with a name
that did not exist. The ordinary project stayed open while each panel was
operated. Its typed terminal signals are the result evidence.
[Owner counterexample](https://github.com/papercraftgames/estragon-ide/issues/98) ·
[Ordinary replay](stock-picker/README.md)

Godot's native FileDialog uses the same platform backend as the direct
DisplayServer call. Its C++ callback owns the translation to
`file_selected`, `dir_selected`, `files_selected` and zero-argument
`canceled`. The earlier short direct-call trial did not establish an
engine defect or reproduce the owner’s high-level configuration. That
trial and the intermediate OSA candidate are historical evidence. The
shared picker now uses the stock high-level API on all supported desktop
sessions.
[FileDialog documentation](https://docs.godotengine.org/en/4.7/classes/class_filedialog.html) ·
[Godot contributor guidance](https://github.com/godotengine/godot/issues/119600#issuecomment-4496054120) ·
[Pinned Godot implementation](https://github.com/godotengine/godot/blob/5b4e0cb0f/scene/gui/file_dialog.cpp#L70-L99) ·
[Earlier candidate evidence](https://github.com/papercraftgames/estragon-ide/blob/f72cc1f60d388f2696aff09e1b8f6295e1b3fa78/docs/evidence/ide-qa-01/README.md)

The shared service checks native file-dialog support and real window
ownership before popup, using filesystem access and zero options. These
match Godot's native eligibility test. The service keeps the transient
dialog alive under the native parent and dispatches one typed signal to
the active request after the native handler returns. Path bounds, symlink
rejection and project-specific checks remain in effect. Lack of native
capability returns an actionable error before opening a panel.

## Acceptance evidence

| Owner observation | Intel macOS evidence |
| --- | --- |
| Godot filesystem browser appeared in Paths and Open Project | **PASS** stock FileDialog opened actual system Open/Save panels in the Intel Mac IDE. Preferences accepted two Unicode paths and the current folder, handled two cancellations and restored focus. New and Open Project used the selected folders. The filtered Assets panel returned two PNGs, which copied and imported. The native Save panel set an unused export destination. See the [caller and package replay](stock-picker/README.md#shared-picker-verification). |
| IDE suffix above the original lettering | **PASS** shared lettering alignment in the native Code, 2D and 3D workbench, Preferences and Toolchains. Normal and narrow layouts, Retina Light/Dark and 200% zoom were inspected against the merged baseline. Welcome uses the text-only header. The original two SVGs are byte-identical to the approved assets. |
| Malformed Preferences symbol | **PASS** six evenly spaced teeth and centered hub from one scalable vector. The same icon appears in the header, Preferences General, Project Settings and the relevant menus. Normal and compact Retina rendering uses the existing action colors and focus styling. |
| Thin Designer source Undo and Redo | **PASS** mirrored vector arrows, text when the source pane has room and descriptive, icon-only controls in the compact pane. Pointer and keyboard use the same native source history. [Source history replay](#designer-source-history) |

[Old in-app browser](before-paths-browser.jpg) ·
[Stock system panel traces and captures](stock-picker/README.md) ·
[Headless unavailable result](stock-picker/headless.log)

[Before header, actual backing pixels](before-header.png) ·
[After header, actual backing pixels](after-header.png) ·
[Welcome](after-welcome.jpg) · [Preferences](after-preferences.jpg) ·
[Toolchains](after-toolchains.jpg) · [Code](after-code.jpg) ·
[3D](after-3d.jpg) · [Before Designer](before-designer.jpg)

## Designer source history

The locked beta.64 Designer edited the Counter title through its Inspector.
The native toolbar's Undo and Redo buttons restored the exact source text
in each direction and enabled the available history action. Saving each
revision updated the title pixels in the same owned Preview process.
Cmd+Z and Cmd+Shift+Z also restored the exact source text. Initial empty
history disabled both buttons. The compact Designer at 200% showed the
Undo and Redo vectors with their accessible names and no visible label.
[Native Designer replay](visual-results.log) ·
[Before toolbar crop](before-history-toolbar.png) ·
[After toolbar crop](after-history-toolbar.png) ·
[Undo available](after-undo-enabled.jpg) · [Redo available](after-redo-enabled.jpg) ·
[200% Light](after-2d-compact-icons-light.jpg) · [200% Dark](after-2d-compact-icons-dark.jpg)

## Environment and commands

Native macOS 26.7.3 (25G342) on Intel x86-64, built-in Retina display,
Cocoa and AMD Radeon Pro 5300M with Vulkan 1.2.334 Forward+. The
interactive runs used Dummy audio and disposable projects, caches and
local settings. Native input was delivered to the system panels and IDE
controls through macOS pointer and keyboard events.

| Reviewed input | Identity |
| --- | --- |
| Godot macOS editor | `4.7.stable.official.5b4e0cb0f`, SHA-256 `445c6f95030e2ca767dd921be1e91bd99e50c3703f91d22a22cd31216c93a80f` |
| Estragon SDK | `v0.1.0-beta.64`, release commit `a77e88282a4d530224782634b2650340fce5017a`, ZIP SHA-256 `cf54f9e48de81ef0653aac8dce00af5bf2b3bffc0353b3a99aa4e5bf373ff292` |
| Godot export templates | `4.7-stable`, TPZ SHA-256 `9714459dc071907c0f3d5f17d608faf69e7cda21331fc5d39c4503ffa4e99eec` |

The staged host used the published SDK ZIP, current authored Gogo and
the existing bootstrap scripts. The baseline used the same inputs with
the authored Gogo from owner-merged main. Import, build and local GUI
commands used the pinned editor:

```sh
"$godot" --headless --path "$host" --import --recovery-mode
"$godot" --headless --path "$host" --script "$bootstrap/build-worker.gd" -- \
  src/Workspace.gogo "$stage/receipt.json"
ESTRAGON_IDE_PROFILE=1 "$godot" --path "$host" --audio-driver Dummy -- \
  "$bootstrap" "$godot"
```

Use the native controls to replay the table with a disposable Counter,
two folders and two external PNGs. Exercise the source toolbar with
a beta.64 Counter title edit through the Designer Inspector. Save the
edit and both Undo/Redo revisions with entry Preview Live View enabled
to observe the native render through one Preview process.

Desktop dialog interaction is **UNTESTED** on Windows, Apple silicon and
other macOS versions or protected-folder permission configurations. A
local Linux GUI session was **BLOCKED** by the missing Docker daemon
socket. The existing filtered Linux workflow covers native host
compilation. The cold performance and other platform work remain in
[#96](https://github.com/papercraftgames/estragon-ide/issues/96) and
[#37](https://github.com/papercraftgames/estragon-ide/issues/37).

## Local signed bundle

The [stock-picker evidence](stock-picker/README.md) records the replacement
bundle and the integrated workflows on the staged and signed builds.
