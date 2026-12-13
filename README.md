# Estragon IDE

A standalone native IDE for creating Godot games and applications with
[Estragon](https://github.com/papercraftgames/Estragon). Gogo and GGX author the
application and its native interface. Godot executes and renders both the IDE
and the projects it launches.

The Linux x86-64 project manager creates Counter or Blank 2D projects and
installs their exact Estragon release. Build and Run use the project’s locked
SDK and run in separate native processes. The [roadmap](https://github.com/papercraftgames/estragon-ide/issues/1)
tracks the remaining IDE work.

## Start the proof

Use a Linux x86-64 desktop, Node 24 with Corepack/Yarn for contributor setup,
and `unzip`. Obtain the
[beta.68 ZIP and matching checksum](https://github.com/papercraftgames/Estragon/releases/tag/v0.1.0-beta.68)
and extract the editor binary from the
[official Godot 4.7 Linux x86-64 archive](https://github.com/godotengine/godot-builds/releases/tag/4.7-stable).
Supply the executable and archives explicitly. Bootstrap verifies the published
checksum and the exact upstream engine pin.

```sh
corepack yarn@1.22.22 node --experimental-strip-types tools/bootstrap.ts \
  /absolute/Godot_v4.7-stable_linux.x86_64 \
  /absolute/estragon-0.1.0-beta.68.zip \
  /absolute/estragon-0.1.0-beta.68.zip.sha256 \
  /absolute/new-proof-directory
```

Choose **New project**, enter a name and location, and select **Blank 2D**
or **Counter**. **Create project** verifies the dependencies, writes the
exact lock and opens the source workspace. The location preview shows the
destination before any changes are made. To use an existing empty folder
on Linux or macOS, clear **Create a new folder for this project**. Windows
publishes to a new subfolder atomically.

Create uses the recommended reviewed SDK and Godot pair. The resolver prefers
the newest compatible stable SDK and falls back to the newest eligible beta
when no stable SDK is available. For the same SDK, it prefers the newest
compatible Godot version. Choose an exact pair in the project form to override
the recommendation. Beta.67 and later support observable GGX component IDs. A render
expression such as `target={self.cube}` can follow the native node after
mount. The consumer must accept null while the node is absent.
[Observable component IDs](https://github.com/papercraftgames/Estragon/blob/v0.1.0-beta.67/docs/COMPONENT_IDS.md)

The IDE verifies a located editor and downloads missing reviewed artifacts
when automatic downloads are enabled. **Toolchains** lists the recommendation,
installed and available components, exact provenance, and local installation
options. The IDE checks the reviewed catalog when an online session needs a
refresh. While that check is pending or unavailable, **Create with local
catalog** uses the reviewed data already available on the machine.
**Work offline** uses that data and the installed tools.
Compatible project SDKs appear automatically after the publisher attaches
the release descriptor, ZIP and checksum. **Refresh catalog** checks now.
The picker shows the ten newest eligible versions. Existing projects keep
their exact locks until you choose to change versions.
You can also select an official SDK ZIP and its published SHA-256 file, or leave
the checksum beside the ZIP as `<archive>.zip.sha256`. The IDE's own SDK and
engine are pinned separately. [Compatibility catalog](catalog/README.md)

Use **Open project** and confirm the folder selection, select a recent
project or choose **Resume last project**. Open resolves the exact pair in
the project lock. If the local catalog does not recognize the lock, refresh in
**Toolchains** and reopen once the exact pair is reviewed.
**Project → Project toolchain → Change versions** installs and activates
the selected reviewed SDK and exact Godot editor. Save or resolve recovery
drafts before changing versions. Saved Gogo errors can remain in the
project. Live diagnostics resume with the new SDK after activation. Build,
Run, Preview and Export validate the current source when requested and
require project trust. A failed Build keeps the selected toolchain. Projects
with an IDE-01 or foreign manifest are reported as legacy or unmanaged.
Select **Build** or **Run**. The first explicit execution request asks for
local project trust. The grant covers later execution requests and stays
on this computer. Use **Project → Project trust** to revoke it. The project
runs with your user permissions. **Stop** ends the process started by this
workspace and returns to the editor. You can
continue editing and saving Gogo while it runs. **Restart** saves edits and
validates a fresh build before launching a new session. Beta.61 applies
saved changes through Restart.

## Preferences and native desktop controls

Open **Preferences** from the header, or use **Ctrl+,** on Linux and Windows
and **Command+,** on macOS. Appearance offers Light, Dark and System, plus
independent interface and code font sizes. On startup, the IDE can return to
the last managed project. Restoring a project opens its source without running it.
Preferences save automatically. **Restore defaults** applies to the current section.

File and folder selection uses the operating system's dialog through Godot's
native FileDialog. When the standalone desktop session supports native file
dialogs, the picker opens for the requesting window and restores focus on
completion. If the desktop session has no native picker, the IDE reports the
reason and offers absolute-path entry where available. Confirm a project
folder in the dialog to open it.
Choosing the location in the New Project form fills the destination field.
Missing projects can be relocated or removed from the recent list.

The IDE starts with automatic monitor scaling. Use **Preferences → Appearance**
for Compact, Normal or Large interface size and for an explicit display-scale
override from 75% through 250% of the automatic scale. The IDE remembers
its normal size and maximized state separately when you use the native
window controls.
[Desktop verification and diagnostics](docs/RELEASE.md#desktop-scale-and-native-window-geometry)

## Live View

With beta.62 or later, enable **Live View** in the editor, then choose
**Run**. With beta.64 or later, the same opt-in also supports Preview of the project
entry. Live View starts off and resets when you open a project. A compatible
Gogo edit updates the running game after Save. The status shows the SDK’s
result. Changes to the retained contract, including component ID
declarations and their change signals, require a validated Build and
Restart. Invalid source and save conflicts leave the last accepted
running view in place.

## Debug and monitor a project

Set a breakpoint in the Code gutter or use **Project → Toggle breakpoint at caret**.
Choose **Project → Run Debug** to debug the validated source revision.
Continue and step from the Run session, inspect the native stack and values,
or activate a mapped frame to open its source. Use **Start monitors** for
target performance and **Capture script profile** for native script timing.
Debug runs use their own local connection and keep Live View off.

Interactive Run uses the engine's configured audio driver. Preview starts
muted and **Listen** enables audio for that owned Preview session.

## Edit a project

Double-click a file in the tree to open a tab. Use **New Gogo file** for
source under `src/` and **File → New text file** for project notes, JSON,
configuration, shaders and other supported UTF-8 documents. Select the Gogo
launch entry in Explorer. The toolchain lock, `gogo.config.json` and native
export presets are read-only. The tree excludes generated scripts and
dependencies. Drag the split dividers or use **View → Resize panels**.
Double-click **Code** or a document tab to toggle the editor-only view.
Double-click again to restore pane visibility and dimensions.

Use **Ctrl + S** to save, **Ctrl + Shift + S** to save all, **Ctrl + W** to
close the current tab, **Ctrl + Alt + F** to format, **Ctrl + F** to search
the document and **Ctrl + B** to build. On macOS use Command for these
shortcuts. **F5** runs on all desktop platforms. **Ctrl + Space** requests
completion on every platform. On macOS, the operating system may reserve
that chord for input-source switching. **Edit → Complete code** also
invokes completion. **Preferences → Keyboard** shows effective bindings and
lets you change or reset configurable shortcuts.

Use Cmd/Ctrl + Plus or Minus to zoom the source editor and Cmd/Ctrl + 0
to return to the configured Code font size. Each tab keeps its native undo
and redo history while you switch tabs, change modes or save. Closing a tab
releases its history. Workspace positions and recovery drafts can reopen
in a later session.
Inline squiggles and gutter markers show current diagnostics. Hover a
marker or range for the producer’s message. Double-click a mapped problem
to navigate to its authored position. Reviewed SDKs with semantic
diagnostics support, starting with beta.68, use the SDK’s compiler and,
where the project and locked Godot qualify,
native analysis on unsaved Gogo, including dirty dependencies. Problems
shows whether analysis is pending, complete, limited or blocked. Older
SDKs retain live syntax diagnostics. Use **Project → Project toolchain**
to change an existing project’s version explicitly.
Build, Run and Restart save open buffers and stop if drafts or conflicts remain
unresolved. Each operation continues to ask for trust.

The IDE remembers each project's tabs, active file, caret, selection,
scroll and workbench layout. Document restoration and layout restoration
can be switched independently in **Preferences → General**.

Diagnostics, formatting, completion, symbol navigation and Designer
edits use the project's locked SDK and Godot engine. When the verified
tools are unavailable, the IDE displays the reason and keeps source
editing available.

**Refresh** reloads clean buffers when files change on disk. A conflicting
draft remains available. **Recover draft** saves it to a new path. **Reload
disk** asks for confirmation before adopting the external version. Closing a
tab or the IDE keeps recovery drafts in IDE user data. Concurrent IDEs keep
separate draft journals. Rename and delete can be refused when the workspace
detects a possible source dependency. Delete requires confirmation and keeps
a recovery copy.

### Search and navigation

**Find in document** highlights literal matches as you type. Use Enter and
Shift+Enter to move through the results, and Esc to return to Code. The bar
also has case and whole-word options and document replacement. Replace All
is a single undo action. The default for **Find in Files** is
Cmd/Ctrl+Shift+F. Existing keyboard overrides are kept.

The Search tab checks editable Gogo and ordinary project text, including
unsaved buffers and recovery drafts. You can filter by path. Native
configuration, protected files, dependencies, symlinks and binary assets
are outside bulk replacement scope. **Replace in
Files** previews old and new text by match. Uncheck matches to exclude them,
then apply the checked changes. The IDE publishes one recoverable group of
drafts and leaves Save to you. **Revert last replacement** requires the
affected buffers and disk revisions to still match the operation. Refresh the
preview after a file changes. Queries and replacements are single line.
Project search shows up to 400 matches and a workspace replacement can affect
up to 32 files and 4 MiB of draft source.

Use **Quick Open** (Cmd/Ctrl+P) to find project documents by name or path. **Go to
Line** (Cmd/Ctrl+L) accepts a one-based line or `line:column`. The Navigate
menu also includes document and project declarations, Back and Forward,
and the last edit location. Declarations use the locked source tools.
With beta.63 or later, use **Edit → Find Usages** or **Edit → Rename
Symbol**. Find Usages identifies verified results and flags incomplete
reference sets. Rename previews changes before applying them as recoverable
drafts. Beta.63 supports local and parameter rename. Beta.64 also supports
members and GGX handlers in a built managed application whose source,
launcher, configuration and complete caller inventory qualify. Projects
with serialized resources, external code or dynamic references still
offer the usages the locked SDK can verify. Beta.61 and beta.62 retain
their existing completion and definition support.
Use **Project → Project toolchain** to adopt a reviewed SDK explicitly.

**New Gogo file** offers native 2D and 3D components and a code-only
RefCounted model. Choose a path under `src/`. The Designer's **Insert
another type…** lists compatible authored components when the locked
tooling is available. Use **Preferences → Appearance** for wrapping,
whitespace marks and native bracket pairing in ordinary Gogo code. The
editor and formatter use four spaces.

### Local Git

Open the Git tab and choose **Inspect repository**. It uses the installed
system Git on Linux or macOS for a repository rooted at the managed project.
Git reads working files and the index from disk. The IDE marks unsaved
buffers separately. Review a diff before staging or unstaging a managed
path. **Review commit…** previews the entire eligible staging index and
Git identity before an explicit local commit. Repositories with configuration
includes, filters, redirected storage, or commit hooks may require your Git
client. Setup and ordinary editing work without Git.

Version the authored Gogo, assets, `project.godot`, and `estragon.ide.json`.
Use **Create .gitignore** for a repository with no ignore file. It excludes
the installed SDK, generated scripts and maps, local locks and import
metadata. If an existing ignore file lists `/project.godot`, remove that
entry explicitly to track native settings. Reopen a source-only
checkout with the same reviewed toolchain available and trigger a trusted
Build to regenerate the native artifacts. Drafts live in IDE user data.

## Designer and Preview

Open a Gogo view and choose **2D** or **3D**. The left hierarchy follows the
authored view. The right inspector edits supported literals and transforms.
The component palette inserts native children. **Another type…** also accepts
a component alias and its managed Gogo path under `src/`. The reorder
buttons move adjacent static siblings separated by whitespace. **Locate in
code** returns to the selected tag. Undo and redo use the same source buffer.

Choose **Open Preview** and confirm trust to render the selected Gogo view
in the Designer canvas. The locked project process streams the rendered
viewport and receives input from the canvas. Beta.64 maps committed native
occurrences to their authored tags, including tags without IDs. If several
occurrences share a tag, click the instance in the canvas. Editing still
requires supported source and property metadata. Older SDKs retain their
existing literal-ID and supported native primitive selection. Choose **Select** to pick nodes, **Pan** or **Orbit** to drag the view,
and **Interact** to send input to the running preview. For a 2D entry,
**Fit** shows the complete application viewport at the native window’s
aspect ratio. Panel resizing fits the existing frame. Scroll to zoom
without changing the project’s layout reference.
In 3D, use **Move**, **Rotate** or **Scale**, then drag an axis endpoint
or rotation ring on the selected node. The Preview shows the change while
you drag. Releasing the handle adds an undoable source edit for a supported
literal or omitted transform field. Press Esc to cancel the drag.
**Refresh Preview** saves and validates the edited source and starts a
fresh preview. **Close** stops its process.

**Run** opens the session view with the entry, pinned SDK and engine,
process status and output. The game's native window accepts ordinary
application input. Enable **Live View** before starting a supported
session. **Return to editor** keeps the process running so supported
saved edits can reach it. **Restart** opens a fresh validated session,
and **Stop** ends the owned process.

## Assets, project settings and export

Open **Assets**, **Project settings** or **Project export** from the
workbench or its Project menu. In the resizable **Assets** tab, filter
media and resources in a grid or list. Select an item to copy its
`res://` path or reveal it in the system file manager. **Import assets…**
opens the native multi-file picker, copies new files to the shown
destination, then requests a trusted Godot import. **Import copied
resources** also imports files added through the file manager.

**Project settings** covers the entry, display, renderer, frame limit
and physics timing. `project.godot` holds the effective native settings.
Edit it in Code or use **Apply changes** to patch it in Project Settings.
An invalid configuration stays in its recovery draft until corrected.
Build and Run require a valid configuration and a resolved disk revision.
The managed entry and toolchain pins remain in the lock. The **Input** page
manages named actions, deadzones and alternate bindings. **Capture
binding** records a key, mouse button or controller control. **Cancel
capture** leaves the action intact. Supported actions applied through
the IDE regenerate in a source-only checkout. Unsupported mappings are
preserved as read-only in the existing native configuration.

**Toolchain** shows the project's exact pin and offers verification
and a reviewed version change. **Manage toolchains** manages installs and
defaults for new projects. **Runtime library** installs or restores one
reviewed Gogo runtime ZIP with a known SHA-256. Keep the source files the
library installs under `src/estragon_library/` out of source-only commits.
An existing ignore file may need that entry. See the
[archive format](docs/evidence/ide-batch-04/README.md).

**Application Icon** in Project Settings accepts PNG, WebP or
self-contained SVG artwork. Select from Assets or import a copy, preview it
at several sizes, then Apply. **Export** inherits the project icon unless
the target has a native ICO or ICNS setting or the preset selects a
different image. Desktop exports center nonsquare art on transparent
padding. Linux icon exports include a portable `application-icon.png`.

In **Export**, configure and select named Debug or Release presets with
unused output directories outside the project. Set the display name,
artifact name, version and macOS bundle identifier where applicable.
The reviewed Godot 4.7 templates support Linux x86-64 and Windows x86-64
packages on supported Linux and macOS hosts, and macOS Universal app ZIPs
on macOS. Windows artifacts are unsigned and macOS bundles use built-in
ad-hoc signing. Each batch uses one validated source snapshot. Keep each
artifact with its PCK and notices where emitted separately. To export
offline, install the official TPZ in **Advanced export settings** or
reuse the verified cache. Place optional asset attribution in adjacent
`<asset filename>.license` UTF-8 files.
[Verification matrix](docs/evidence/ide-batch-04/README.md)

## Package the IDE

Owner-published releases package Linux x86-64, experimental Windows
x86-64 and experimental macOS Universal 2 on a Linux runner.
[Portable packages and first launch](docs/RELEASE.md)

The [whole-product acceptance evidence](docs/evidence/ide-uxr-07/README.md)
shows the native workspaces in light and dark themes, compact navigation
at 200%, and the Linux project and packaging checks. The release guide
lists the manual owner checks for macOS and Windows.

On Linux x86-64, use the same verified engine and SDK ZIP as the contributor
bootstrap, plus the official matching template TPZ.

```sh
corepack yarn@1.22.22 node --experimental-strip-types tools/package-linux.ts \
  /absolute/Godot_v4.7-stable_linux.x86_64 \
  /absolute/estragon-0.1.0-beta.68.zip \
  /absolute/estragon-0.1.0-beta.68.zip.sha256 \
  /absolute/Godot_v4.7-stable_export_templates.tpz \
  /absolute/new-package-output
```

Extract the resulting archive and run `Estragon-IDE/estragon-ide` from a
Linux graphical session. This portable runtime has its own SDK. The
project engine is selected or installed in **Tools**. Node and Yarn are
required for contributor packaging only. Use `--all` with the local
packager for cross-platform review artifacts. The
[release guide](docs/RELEASE.md) covers the build prerequisites and dry run.

Use `--build-only` as the last bootstrap argument to prepare the shell without
opening a window. To launch an already built shell, set `XDG_CONFIG_HOME`,
`XDG_CACHE_HOME` and `XDG_DATA_HOME` to the proof directory's `config`,
`cache` and `data` subdirectories, then run:

```sh
/absolute/Godot_v4.7-stable_linux.x86_64 \
  --path "/absolute/new-proof-directory/IDE host" --audio-driver Dummy -- \
  /absolute/new-proof-directory/bootstrap /absolute/Godot_v4.7-stable_linux.x86_64
```

Under a fresh Xvfb display with Openbox, software OpenGL, `xdotool`,
ImageMagick (`import` and `convert`) and Tesseract, run the native regression against a new
`--build-only` proof directory:

```sh
LIBGL_ALWAYS_SOFTWARE=1 xvfb-run -a -s '-screen 0 1280x900x24' bash -c '
  openbox >/tmp/estragon-proof-openbox.log 2>&1 &
  corepack yarn@1.22.22 node --experimental-strip-types tools/prove.ts "$1" "$2" --install-only
' bash /absolute/Godot_v4.7-stable_linux.x86_64 /absolute/new-proof-directory
```

The focused proof downloads from public GitHub before switching to offline
mode. Omit `--install-only` to run the worker regression.

See the [IDE-05 Designer evidence](docs/evidence/ide-05/README.md),
[IDE-04B Live View evidence](docs/evidence/ide-04b/README.md),
[IDE-04 Build and Run evidence](docs/evidence/ide-04/README.md),
[IDE-03 evidence](docs/evidence/ide-03/README.md), [IDE-02 evidence](docs/evidence/ide-02/README.md),
[execution plan](docs/EXECUTION_PLAN.md), [work status](docs/WORK_STATUS.md)
and [architecture decisions](docs/DECISIONS.md). Licensing and
distribution policy for the IDE require owner approval. The installed
Estragon SDK retains its upstream MIT license.
