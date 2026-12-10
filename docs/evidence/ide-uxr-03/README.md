# IDE-UXR-03 · Welcome, project creation and resume

[Issue #33](https://github.com/papercraftgames/estragon-ide/issues/33) ·
[Approved design](../../design/approved-ux/README.md) ·
[ADR 0017](../../DECISIONS.md#adr-0017--native-project-entry-and-source-only-resume)

Branch `ide-uxr-03-welcome`, implementation
`abf33c844fe292f88f69e68a5f9443dac7c0c5e6`, based on the merge of PR #39 at
`ea6161a7aec8440bbadbd1e7a67687f8f73aac14`. Owner review and merge
remain the acceptance gate.

## Environment

Debian 12 Linux x86-64, Node 24.22.2, X11 with Xvfb and Openbox, Mesa
22.3.6 llvmpipe, GTK portal in a private D-Bus session. The pinned host
compiler was Estragon `v0.1.0-beta.61`. The project resolver used the
reviewed revision 2 seed and official project archives. The canonical
GitHub Contents endpoint for the merged seed was confirmed separately.

| Input | SHA-256 |
| --- | --- |
| Godot `4.7.stable.official.5b4e0cb0f` Linux editor executable | `f85bbc6b15e22416c7d797cd60b63286dd67b9cb13498847056c18520ae55a75` |
| Host Estragon beta.61 ZIP | `5faea000da4c10a7f1fbdb35758ec4a2beacc92dde1a9a6652669a6f47bd3fb3` |
| Resolved project Estragon beta.62 ZIP | `af3b7ea9b2cf4311833a18bb29125212a0e02d8af7beff9f1d8599b5cc995353` |
| Official Godot 4.7 Linux editor archive | `0b1a6c54c2c619c12e169fe9241edda4b81080b519451cec2984bf0d2c6cb73c` |

## Reproduction

Run the [native replay](replay.sh.txt) and [workflow probe](workflow.gd.txt)
with the pinned artifacts. Use a new profile directory directly under the
Linux test user's home so the portal replay can select it by name. The
probe drives the native application and its ordinary services. Network
acquisition uses the real official sources. The UI checks use Godot's
viewport capture and the GTK portal is driven through the actual X11 window.

```bash
engine=/pins/native/Godot_v4.7-stable_linux.x86_64
sdk=/pins/native/estragon-0.1.0-beta.61.zip
stage=/tmp/uxr03-e
evidence="$PWD/docs/evidence/ide-uxr-03"
profile="$HOME/uxr03-proof-e"
node --experimental-strip-types tools/bootstrap.ts "$engine" "$sdk" \
  "$sdk.sha256" "$stage" --build-only
for mode in full restore disabled; do
  xvfb-run -a -s '-screen 0 1600x1024x24' bash \
    "$evidence/replay.sh.txt" "$mode" "$profile" "$stage" "$engine" "$evidence"
done
mv "$profile/First" "$profile/Moved"
xvfb-run -a -s '-screen 0 1600x1024x24' bash \
  "$evidence/replay.sh.txt" missing "$profile" "$stage" "$engine" "$evidence"
xvfb-run -a -s '-screen 0 1600x1024x24' dbus-run-session -- bash \
  "$evidence/replay.sh.txt" portal "$profile" "$stage" "$engine" "$evidence"
for theme in Light Dark; do
  UXR03_THEME="$theme" xvfb-run -a -s '-screen 0 1600x1024x24' bash \
    "$evidence/replay.sh.txt" startup "$HOME/uxr03-start-$theme" "$stage" "$engine" "$evidence"
done
```

The startup capture adds disposable unverified candidate files on the
test search path. The real executable digest checks leave enough time to
capture the startup frame and exercise Continue to welcome. The app
rejects those candidates before launching them.

## Verification

| Check | Result |
| --- | --- |
| Native host build | PASS. The pinned compiler validated 35 scripts. |
| Cold Create, retry and cancellation | PASS. The empty profile downloaded the official editor and beta.62 SDK. Download-disabled setup and cancellation both released the empty-folder reservation. Retry created a Blank 2D project, recorded the exact lock and opened its source workspace. |
| Exact folder and cache | PASS. An offline Counter project reused the verified tools and opened from an existing empty directory. An occupied folder, name collision and parent traversal were refused. |
| Navigation and trust | PASS. Dirty navigation required confirmation and kept the draft and original authored file. Source-only Open and Resume launched no trusted worker. Explicit trust launched the owned Run, and confirmed navigation stopped it. |
| Restore and recents | PASS. Offline relaunch restored the previous project, multiple Gogo tabs, the active file and caret. The opt-out showed Welcome. A moved folder fell back to Welcome and could be located again. Removing a recent entry preserved its files. |
| System picker | PASS. A real GTK folder chooser updated the New Project location without creating files. Cancel preserved Welcome. Confirming the managed folder opened its locked workspace. |
| Native visual comparison | PASS on Linux at 1440 × 900 and 1024 × 768 at 125%. The compact form kept the action row visible. Owner visual acceptance is pending. |
| Windows and macOS | UNTESTED. The platform-specific picker and Windows new-subfolder guard retain their existing paths. |
| Full workbench restoration and new portable package runtime | UNTESTED in this phase. Full layout and selection restoration are assigned to IDE-UXR-04. |

[Create and navigation log](native-full.log) · [Relaunch and recents log](native-restore.log) ·
[GTK portal log](native-portal.log) · [Startup log](native-startup.log)

## Native captures

Welcome follows the approved split layout and stacks at compact width.
New Project keeps advanced paths out of the ordinary form. Setup follows
the approved stage list and uses measured progress from the live transfer.
The sample completion action is replaced by automatic editor entry.

| View | Native captures |
| --- | --- |
| [Welcome light](../../design/approved-ux/previews/welcome.png) and [dark](../../design/approved-ux/previews/welcome-dark.png) | [Light](welcome-light.png), [Dark](welcome-dark.png), [Compact dark](welcome-small-dark.png), [Empty recents](welcome-empty-light.png) |
| [New project](../../design/approved-ux/previews/new.png) | [Standard light](new-light.png), [Compact dark](new-small-dark.png) |
| [Automatic setup](../../design/approved-ux/previews/setup.png) | [Real editor acquisition](setup-light.png) |
| Startup and native picker | [Startup light](startup-light.png), [Startup dark](startup-dark.png), [GTK Open](picker-open.png) |
