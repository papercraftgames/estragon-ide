# IDE-QA-01 desktop QA

[Assignment #98](https://github.com/papercraftgames/estragon-ide/issues/98) · [Cumulative owner checklist](../cumulative-owner-acceptance.md) · [Approved UX](../../design/approved-ux/README.md)

The branch is `ide-qa-01-native-desktop` from owner-merged main
`9e4ae1953bd7d821b592e9ee3baf20981ab911e9`. The before images are local
native captures of that revision. The owner screenshots identify the four
observations. The captures here use a disposable Counter and local profile.

## Native chooser decision

The pinned Godot Cocoa implementation presents `NSOpenPanel` or
`NSSavePanel`. The plain and options entry points share an asynchronous
completion handler. The attached form associates the panel with Godot's
native `NSWindow`. On the Intel Mac, a real click on **Open** dismissed the
attached folder panel and returned focus without delivering the result.
The reproduction contains just a Godot SceneTree. The previous investigation
also exercised the options API and the unattached form.
[Pinned implementation](https://github.com/godotengine/godot/blob/5b4e0cb0f/platform/macos/display_server_macos.mm#L937) ·
[Standalone replay](godot-cocoa-reproduction.log) ·
[Prior Cocoa trials](../ide-batch-01/review-follow-up/README.md#native-chooser)

The AppKit adapter uses the macOS-supplied `/usr/bin/osascript` and its
Objective-C bridge to call the system panel's synchronous modal API in an
accessory process. It passes a single JSON argument after `--` to a fixed
script embedded in the IDE. It handles Open, multiple Open, folder, file or
folder, and Save. File kinds use AppKit content types, with the older AppKit
file-type API for OS versions without Uniform Type Identifiers. Save uses
AppKit's name, location and overwrite UI. The IDE's export validation still
requires an unused destination. The adapter uses local file URLs and ordinary
filesystem permissions. It sends no Automation requests to other apps.
[AppKit Open panel](https://developer.apple.com/documentation/AppKit/NSOpenPanel) ·
[AppKit Save panel](https://developer.apple.com/documentation/AppKit/NSSavePanel) ·
[Apple OSA bridges](https://developer.apple.com/library/archive/documentation/LanguagesUtilities/Conceptual/MacAutomationScriptingGuide/HowMacScriptingWorks.html)

An attached sheet would preserve AppKit ownership of the Godot window. The
pinned same-process Godot APIs share the failing completion path, and a
separate process cannot create a sheet attached to another process's
`NSWindow`. The selected route gates window input, keeps one owned request,
and restores focus when the system panel closes. Closing the host releases
the owned process. An in-process compiled adapter would require a separately
reviewed native build, two architecture slices and integration with the
existing signing and distribution flow. System Standard Additions expose
individual choose commands. Direct AppKit calls expose one consistent set
of selection modes, filters and terminal responses.

Windows and supported Linux sessions use the existing Godot native-dialog
API, with the parent window ID and original filter values. The sole request
service validates result type and count, absolute bounded paths, existence
and symlink restrictions. Cancellation produces a terminal result without
applying a path. The action still owns its existing permission, trust, lock,
import or export validation. Call sites checked include Welcome Open and
recent relocation, New Project and Paths, editor/SDK/checksum selection,
runtime library ZIP, multiple assets, export destination and export templates.

## Acceptance evidence

| Owner observation | Intel macOS evidence |
| --- | --- |
| Godot filesystem browser appeared in Paths and Open Project | **PASS** system Open/Save panels. Preferences accepted two Unicode locations, accepted the current directory, cancelled twice, restored owner and field focus five times, and restored the second path after relaunch. New Project updated its parent field. Open Project entered the selected disposable managed Counter and resolved its exact lock. Native multi-file selection accepted two PNGs, excluded a text file, copied identical bytes and created both Godot import records. Native single-file selection covered the SDK ZIP and library ZIP. The Toolchains form selected the actual `Godot.app` and verified the editor. The Save panel persisted the new Unicode destination in the export preset without creating it. |
| IDE suffix above the original lettering | **PASS** shared lettering alignment in the native Code, 2D and 3D workbench, Preferences and Toolchains. Normal and narrow layouts, Retina Light/Dark and 200% zoom were inspected against the merged baseline. Welcome uses the text-only header. The original two SVGs are byte-identical to the approved assets. |
| Malformed Preferences symbol | **PASS** six evenly spaced teeth and centered hub from one scalable vector. The same icon appears in the header, Preferences General, Project Settings and the relevant menus. Normal and compact Retina rendering uses the existing action colors and focus styling. |
| Thin Designer source Undo and Redo | **PASS** mirrored vector arrows, text when the source pane has room and descriptive, icon-only controls in the compact pane. Pointer and keyboard use the same native source history. [Source history replay](#designer-source-history) |

[Old in-app browser](before-paths-browser.jpg) · [System folder row](mac-folder-row.jpg) ·
[Open current directory](mac-current-folder.jpg) · [Filtered multiple selection](mac-multiple-files.jpg) ·
[Two imported assets](after-assets.jpg) · [Native Save](mac-save-location.jpg) ·
[Dialog replay](mac-dialog-results.log) · [Terminal event trace](picker-events.log)

The raw chooser replay includes an early file-list shortcut that left
the list unselected. Two native row clicks, with Command on the second,
then confirmed both files through Open. The first Save assertion compared
composed Unicode to the decomposed filename AppKit returned. The follow-up
checked the stored destination under Unicode canonical equivalence and
confirmed that no destination existed. The headless check confirmed an
actionable error and released ownership in a session without a system
dialog. [Headless result](headless-unavailable.log)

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

**PASS** ad-hoc signing, strict verification, universal x86-64/arm64
architecture inspection, correct Forward+ pack configuration, Tree icon,
reviewed SDK and license resources. The final host build reported
68 validated Gogo sources. The signed bundle opened Preferences under the
diagnostic OpenGL launch below. Clicking Choose opened the real AppKit panel,
accepted `Folder 二 Two`, restored focus, and persisted the exact path in
the signed app's own profile. The Preferences capture shows hover on the
header button and focus on the active General section.

```sh
"$godot" --headless --path "$package_host" --export-release 'Estragon IDE' "$package_zip"
codesign --verify --deep --strict "$app"
ESTRAGON_IDE_PROFILE=1 "$app/Contents/MacOS/Estragon IDE 98 Local Candidate" \
  --rendering-method gl_compatibility --rendering-driver opengl3 --audio-driver Dummy
```

**PASS** default Forward+ bundle launch and native path selection on retry.
The initial Launch Services process did not produce a main window, and a
direct verbose start stopped during Forward+ shader initialization. After
preserving the first shader cache from the disposable package profile,
`open -n "$app"` drew the default window without renderer flags. The AppKit
panel then accepted `Folder É One`, and the packaged profile saved that
exact value. Startup reliability and latency remain part of the existing
owner acceptance gate.

```text
/private/tmp/ide98/macos-delivery/Estragon-IDE-local-macos-universal.zip
SHA-256 dfd5f8caa1ada5e96db4517f9ece5704816fb59a03efbf437cde827da6c6e618
```

[Host build](host-build.log) · [Bundle verification](package-results.log) ·
[Packaged Preferences](packaged-preferences.jpg) · [Packaged saved path](packaged-saved-path.jpg)
