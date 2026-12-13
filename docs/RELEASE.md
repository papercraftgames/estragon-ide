# Portable packages and release operations

The verified IDE host is Linux x86-64. Windows x86-64 and macOS Universal 2
are experimental. Linux inspects both packages. The owner reported a
window gap and missing Dock icon in beta.3 on an Intel Retina Mac.
The IDE uses independent Estragon beta.68. The compatibility catalog
lists the exact SDK and engine pairs available for managed projects.
Retained Run requires a project pair with Live View support and explicit
opt-in. [Compatibility catalog](../catalog/README.md)

Compatible project SDK releases use the [catalog registration
procedure](../catalog/README.md#register-a-compatible-project-sdk).
Refresh that catalog from **Toolchains** in the installed IDE. Adopting an
SDK for the IDE host is a separate release operation.

## Install and update

Download the archive for your host, `SHA256SUMS` and `provenance.json`
from the same release. Compare the archive's SHA-256 before extraction
using `sha256sum FILE` on Linux, `shasum -a 256 FILE` on macOS, or
`Get-FileHash FILE -Algorithm SHA256` in Windows PowerShell.

| Host | First launch |
| --- | --- |
| Linux x86-64 | Extract the complete `Estragon-IDE` directory and start `./estragon-ide` or `Estragon-IDE.x86_64`. The runtime needs the standard Godot Linux desktop libraries and a compatible OpenGL renderer. |
| Windows x86-64 (experimental) | Extract the ZIP to a local folder and open `Estragon-IDE.exe`. Keep its PCK and bootstrap directory beside the EXE. The application and file helper are unsigned. |
| macOS Intel and Apple Silicon (experimental) | Extract the ZIP and open `Estragon-IDE.app`. The Universal 2 app includes worker files and notices in its signed Resources directory. Its ad-hoc signature protects integrity. Developer ID and notarization are outside this distribution. |

If Windows SmartScreen displays a reputation warning, review the source
and checksum first. Use **More info → Run anyway** only when Windows
offers that option for the verified application. Smart App Control or
managed policy can block the unsigned app and helper. Consult the device
administrator if policy blocks launch.
[Microsoft Smart App Control guidance](https://support.microsoft.com/en-us/windows/security/threat-malware-protection/smart-app-control-frequently-asked-questions)

If Gatekeeper blocks a verified macOS download as unnotarized, try
opening it once, then use **System Settings → Privacy & Security →
Open Anyway** when macOS offers the per-app approval. Managed policies
can withhold that option. Keep system-wide protections enabled.
[Apple's first-launch guidance](https://support.apple.com/en-us/102445)

For user-managed desktop integration on Linux, the extracted package includes
`icons/estragon-tree.png`. The running IDE exposes the same Tree to the native
window manager. [Asset source and regeneration](ICONS.md)

Extract updates alongside your existing installation. Preferences,
drafts and verified caches use the platform's per-user directories.
Existing project locks are preserved. On a different OS, use **Change
toolchain** to validate and commit the matching editor pin explicitly.

## Desktop scale and native window geometry

**View → Automatic scale** follows the desktop scale data available to
Godot. On X11 the IDE defaults to 100% because Godot reports physical DPI.
Persisted manual zoom is relative to the automatic scale. A legacy 100%
preference starts in automatic mode and other legacy values retain their
relative zoom. Wayland leaves placement to the compositor.

To verify the desktop update on an Intel Retina Mac, launch the reviewed
build with **Automatic scale** selected. Check the initial size, native
text and code caret, then try zooming to 200% and returning to automatic.
Run this from the folder containing the extracted app to capture geometry.

```sh
ESTRAGON_IDE_WINDOW_DIAGNOSTICS=1 ./Estragon-IDE.app/Contents/MacOS/Estragon-IDE
```

Use F10 or **Maximize or restore** in the IDE's **View** button to
maximize. In the Project Manager, the button sits beside **ESTRAGON**.
In the Editor, it sits in the workspace toolbar. Compare `frame` with `usable`
in the latest `IDE window` line. `client` is the native content rect, `frame`
includes native decorations as reported by Godot, and `layout` is the
IDE canvas after scaling. A matching frame can still have rounded corners
or a shadow. A tiled window can have system-controlled margins. Compare
F10 with macOS's green-button tiling controls and fullscreen separately.
On the pinned Cocoa backend, `native_mode` 2 means the native frame
matches the OS visible work area. A mode of 0 with a gap warrants recording
the frame, usable area and exact operation that produced it.
[Apple window tiling settings](https://support.apple.com/en-euro/guide/mac-help/mchl118087b0/mac/27)

Restore the window, move it to a second display if available, and check
the scale, display index, usable bounds and menu placement. On macOS,
`screen_scale` is the active screen's backing factor. `automatic_scale`
uses Godot's startup coordinate scale, which applies to the unified
desktop coordinate space across displays. Close and relaunch in normal
and maximized states to verify placement and restore. Include the
geometry lines when reporting a gap. Diagnostic output is opt-in and
contains geometry and scale data.

<a id="remaining-macos-gap-diagnosis"></a>

### Verify the window gap and Tree icon on macOS

1. Quit any running copy of the IDE. Check that the exact app in
   Finder and its retained Dock tile show the Tree while the app is
   closed. Open that app from Finder and check the running Dock tile.
   Allow time for first-launch shader preparation.
2. Use the IDE's **View → Maximize or restore**, then drag the restored
   window by its title bar. Verify full coverage when maximized and
   steady size during and after the drag. Quit completely and verify
   the Dock still shows the Tree. Reopen the same app from Finder.
3. Create or open a disposable **Design 2D** project with the pinned
   Godot editor. Make a small edit, check Build and Run, then stop the
   game and verify that **Open Preview** opens the native preview.

If a gap recurs, record the action, screenshot and geometry from the
diagnostic launch above. The owner smoke check uses the Intel Retina Mac.
[IDE-MAC-01 evidence](evidence/ide-mac-01/README.md)

If Finder shows the Tree while the app is closed and an older pinned
tile shows a different icon, Command-click the tile to confirm its
Finder location. With the IDE quit, remove just that tile and drag the
verified app from Applications back into the apps side of the Dock.
Check the tile before opening, while running and after quitting.
If it still shows the older icon, extract a verified copy of the same
release to a fresh path, such as `/Applications/Estragon IDE.app`,
and pin that copy while it is closed. Check all three states again.
Confirm the pinned tile's path before removing or replacing any older
copy of the app.
[Apple Dock instructions](https://support.apple.com/guide/mac-help/open-apps-from-the-dock-mh35859/mac)

## Project tools

Create or open a managed project to resolve its exact SDK and Godot
editor. **Toolchains** can locate or install a reviewed editor. Trusted
operations use the editor headlessly. Windows
uses the official x86-64 editor and macOS uses the complete Universal 2
Godot.app. Use local Windows drive paths without junctions, device
paths or UNC shares. Windows stages inherit their project's or user
profile's ACL. **Assets → Import assets…** uses the operating system's
multiple-file dialog. Use **Import copied resources** for files placed in the
project through the file manager.

Use **Project settings → Toolchain → Change versions…** to validate a
reviewed replacement. The current lock is retained if validation fails.
Managed project export is available on Linux x86-64 and macOS.
Linux hosts offer Linux and Windows x86-64 Debug and Release presets.
macOS hosts also offer macOS Universal 2 Debug and Release presets. **Project export**
acquires the matching templates on demand. For offline use, reuse the
verified cache or install the official TPZ from **Advanced export settings**.
**Work offline** uses the reviewed catalog and verified local dependencies.

After an abnormal termination on Windows or macOS, a persisted Run
marker blocks operations. Close all IDE instances, verify that the
project's owned Godot game and worker processes have exited, and preserve
the marker and any retained transaction directory for diagnosis. Move a
confirmed stale marker aside only after these checks. Inspect a retained
build lock and its staged artifacts separately. Persisted PIDs are used
for diagnosis and are never signalled.

## Final acceptance

Use the evidence for the exact candidate under review. Start with a
disposable project and run the normal New Project flow, reopen the project
offline, then exercise both embedded Designer modes. Run and Stop the
project and verify that a restart of the IDE restores the workbench without
starting project code. [Current owner checklist](evidence/cumulative-owner-acceptance.md)

On macOS, use the extracted Universal 2 bundle for the Finder and Dock
icon checks above. Also try the native file and folder dialogs, compact
workbench navigation, creation and reopen, and embedded Preview. When a
Windows machine is available, check the unsigned executable and helper,
native dialogs, workspace restore and a trusted project run. Record the
exact candidate, operating system, display scale and results before
approving the release.

## Keyboard

| Action | Shortcut |
| --- | --- |
| Editor or Project manager | Alt+E or Alt+M |
| Project Assets | Alt+T |
| Files or Designer outline | Alt+1 |
| Source buffer | Alt+2 |
| Problems and location | Alt+3, then Enter |
| Build | F7 |
| Run or restart | F5 |
| Stop | Shift+F5 |
| Increase, decrease or reset interface scale to automatic | Ctrl+Plus, Ctrl+Minus or Ctrl+0 (Command also works on macOS) |
| Maximize or restore | F10 |
| Save or save all | Ctrl+S or Ctrl+Shift+S |
| Completion | Ctrl+Space |
| Undo or redo | Ctrl+Z or Ctrl+Shift+Z |

Tab and Shift+Tab move among native controls. Use arrow keys inside native
lists and menus. Project launch, import and export still require explicit
trust. Accessibility, IME and platform file dialog behavior remain bounded
by the verified Linux workflow.

## Owner publication

After accepting the release scope and product licensing, the owner
creates an `ide-vX.Y.Z[-prerelease]` tag on reviewed main and publishes
its GitHub Release using the [release notes template](../packaging/RELEASE-NOTES.md).

The published event triggers one Linux packaging job. It verifies the
event tag and exact commit against main's first-parent history, compiles the host once and
cross-exports all three packages. A separate job with the repository
token attaches the archives, `SHA256SUMS` and `provenance.json` to the
existing release. Ordinary commits run only the filtered Linux smoke
workflow.

Rerun a failed workflow or attachment job to backfill missing assets.
Matching existing assets are reused. Conflicting or unverifiable assets
stop attachment before upload. Inspect the cause and resolve the specific
asset with owner approval before rerunning. A partially attached release
stays visible on GitHub while recovery is in progress.

For a local preview on Linux x86-64, use a clean checkout with full history, Node 24.22.2,
curl, zip, unzip, GNU tar and the MinGW x86-64 C compiler. This exercises
versioned package names and verification without a tag or GitHub token.

```sh
node --experimental-strip-types tools/acquire-dist.ts /absolute/dependencies release
node --experimental-strip-types tools/package-linux.ts \
  /absolute/dependencies/native/Godot_v4.7-stable_linux.x86_64 \
  /absolute/dependencies/native/estragon-0.1.0-beta.68.zip \
  /absolute/dependencies/native/estragon-0.1.0-beta.68.zip.sha256 \
  /absolute/dependencies/templates/Godot_v4.7-stable_export_templates.tpz \
  /absolute/new-output --all --preview-version ide-v0.1.0-beta.1
node --experimental-strip-types tools/attach-dist.ts /absolute/new-output \
  --dry-run ide-v0.1.0-beta.1 "$(git rev-parse HEAD)"
```

macOS reports the tag's numeric release version as
`CFBundleShortVersionString`. Its numeric `CFBundleVersion` is the
first-parent commit count of the packaged source. It advances with
reviewed main, including prerelease builds, and is stable if the same
source is packaged again. The complete tag and commit remain in the
release provenance. The bundle identifier stays the same across builds.
Versioned macOS archives also advance the app bundle's modification
time using reviewed commit history and the ZIP format's two-second
precision. This lets macOS detect an updated bundle at the existing
installation path. Repackaging the same commit produces the same
timestamps and preserves the executable and resource permissions.

The macOS IDE package uses Forward+ with Godot's platform driver
selection. The packager reuses compiled Gogo output and imports it
in a clean macOS host stage before export. Linux and Windows IDE
packages use Compatibility. Managed project and preview renderer
choices follow their existing configuration.

The Linux smoke and packaging jobs share an exact-key cache for the
official editor archive and executable and the SDK archive/checksum.
The TPZ has its own release-only key. Restored bytes are verified
against repository pins. A missing or corrupt file is downloaded or
re-extracted individually. GitHub cache branch scope and eviction can
produce misses. A corrupt remote entry stays immutable until it is
evicted or removed by a maintainer. Local acquisition verifies and
replaces those bytes before use. Node comes from the setup action, and
the scripts use no package dependencies. MinGW is a release-only build tool.

[Distribution evidence](evidence/ide-dist-01/README.md) ·
[Prior Linux readiness](evidence/ide-07/README.md)

## Report a problem

Open an issue with the IDE version or source commit, OS and architecture,
Godot and SDK pins, reproduction steps and the shortest relevant mapped
diagnostic. For a failed package, include the SHA-256 and release workflow
run. For interrupted project publication, preserve the lock and staged
files before recovery.
[Issue tracker](https://github.com/papercraftgames/estragon-ide/issues)
