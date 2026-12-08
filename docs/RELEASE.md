# Linux review builds and release operations

The verified review host is Linux x86-64 on official Godot 4.7.0
(`4.7.stable.official.5b4e0cb0f`). The portable IDE uses Estragon
beta.61. Managed projects explicitly choose the verified beta.61
or beta.62 SDK. Retained Run requires beta.62 and explicit Live View
opt-in. The editor and export templates are independently verified.
[Readiness evidence](evidence/ide-07/README.md)

## Install and update

Verify the published archive checksum before extracting. Keep the complete
`Estragon-IDE` directory together and run `./estragon-ide` in a graphical
session. The runtime needs the standard Godot Linux desktop libraries,
a compatible OpenGL renderer, and GNU coreutils. **Tools → Export** locates
the downloaded editor or installs the exact official editor ZIP and
matching template TPZ. The launcher can also take the absolute path to
an existing verified editor. [Start and package commands](../README.md)

Extract a later verified archive alongside the old directory and start
the new launcher. Saved preferences, drafts and verified caches use XDG
directories. Projects retain their SDK and engine locks. Keep the older
portable directory if it is needed to reopen an earlier supported workflow.

If the launcher cannot find the editor, open **Tools → Export** and install
the verified editor ZIP, or pass the absolute path to that executable.
If export reports missing templates, install the matching TPZ in the same
tab and retry with an unused output directory outside the project. To
work without network access, enable **Work offline** and use the exact
SDK ZIP and its companion checksum.

## Keyboard

| Action | Shortcut |
| --- | --- |
| Editor or Project manager | Alt+E or Alt+M |
| Project tools | Alt+T |
| Files or Designer outline | Alt+1 |
| Source buffer | Alt+2 |
| Problems and location | Alt+3, then Enter |
| Build | F7 |
| Run or restart | F5 |
| Stop | Shift+F5 |
| Increase, decrease or reset interface scale | Ctrl+Plus, Ctrl+Minus or Ctrl+0 |
| Save or save all | Ctrl+S or Ctrl+Shift+S |
| Completion | Ctrl+Space |
| Undo or redo | Ctrl+Z or Ctrl+Shift+Z |

Tab and Shift+Tab move among native controls. Use arrow keys inside native
lists and menus. Project launch, import and export still require explicit
trust. Accessibility, IME and platform file dialog behavior remain bounded
by the verified Linux workflow.

## Prepare and publish after owner approval

The owner approves the product license, platform support and distribution
before creating an upstream `ide-vX.Y.Z` tag on reviewed main. Fetch origin
and check out that tag in a clean contributor checkout. Run the documented
`tools/package-linux.ts` command with the additional arguments
`--tag ide-vX.Y.Z`. The package records the version, exact source commit,
input digest, dependencies and binary digest. Packaging is separate from
publication, and the routine PR check builds only the pinned native host.

The operator supplies approved release notes and verifies the prepared
archive with:

```sh
corepack yarn@1.22.22 node --experimental-strip-types tools/publish-linux.ts \
  ide-vX.Y.Z /absolute/reviewed-package-directory /absolute/release-notes.md
```

After the owner approves publication, rerun that command with `--publish`.
It checks the upstream tag and package checksum and uploads the
prepared archive and checksum. Packaging and certification are completed
before this step. The GitHub CLI uses the operator's authorized session.
The owner approves product licensing and publication separately.

## Future host slices

Windows and macOS require separate owner assignments and real native tests.
A Windows slice should start with official x86-64 editor and templates and
prove process ownership, native file picking, portable install and export
before the owner selects signing credentials or distribution. ARM64 would be
a separate pin and proof.

A macOS slice should confirm which official ARM64 or universal binaries
are distributable, then prove app-bundle layout, child-process acquisition
and permissions, native dialogs and export. Signing identity, hardened
runtime needs and notarization require an approved distribution decision.
Routine CI stays on the reviewed Linux engine.

## Report a problem

Open a repository issue with the IDE version or source commit, operating
system and architecture, exact Godot/SDK pins, repro steps and the shortest
relevant mapped diagnostic. Include a disposable Gogo reproduction when
possible, with credentials and private source removed. For performance
reports, include the operation, fixture size and renderer. For interrupted
publication, preserve the project lock or staging directory for inspection
before trying recovery. [Issue tracker](https://github.com/papercraftgames/estragon-ide/issues)
