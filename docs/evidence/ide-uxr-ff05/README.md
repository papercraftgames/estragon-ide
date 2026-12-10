# IDE-UXR-FF05 · Native visual fidelity

The candidate starts from `d1f61a5fda5daa4a917ab92c4c82035f4d556ed5`,
the owner merge of PR #51. The baseline is the native host built from that
tree's application sources. Implementation commit
`44454cf203239f047d3a44ea23cb014d30438d91`. The approved source remains immutable at
`4000ba3ae031a56ae4f8d24bacd2542fc8d5047c`.
[Issue #46](https://github.com/papercraftgames/estragon-ide/issues/46) ·
[ADR 0024](../../DECISIONS.md#adr-0024--native-visual-fidelity)

Native captures show the app's 1440×900 root viewport without window
chrome. The approved screenshots include a 49 px browser review bar at
the top. The comparison sheet excludes it and uses the same horizontal
scale without stretching either image. This leaves 851 px of approved
content vertically. Full native captures retain the entire viewport,
including the status strip. Comparisons use actual managed Counter and
Designer fixtures, so their titles, paths, sections and statuses reflect
the replay. [Comparison sheet](comparison.jpg) ·
[Approved visual contract](../../design/approved-ux/README.md)

## Per-view comparison

| View | Approved | Native baseline | Native candidate | Finding and correction |
| --- | --- | --- | --- | --- |
| Startup | [Light](../../design/approved-ux/previews/startup.png) | [Before](before/startup-light.png) | [After](after/startup-light.png) | Widened the brand-to-detail gap and layered the heading, actual startup work label and thin indeterminate indicator. |
| Welcome | [Light](../../design/approved-ux/previews/welcome.png) · [Dark](../../design/approved-ux/previews/welcome-dark.png) | [Light](before/welcome-light.png) · [Dark](before/welcome-dark.png) | [Light](after/welcome-light.png) · [Dark](after/welcome-dark.png) | Raised and aligned columns, separated the brand width from action width, restored folder tiles and displayed the actual command shortcuts. |
| New Project | [New](../../design/approved-ux/previews/new.png) | [Before](before/new-light.png) | [After](after/new-light.png) | Template cards have stacked icons and descriptions, an explicit check and a higher-contrast selection border. Advanced fields use a disclosure icon and the same commands. |
| Automatic setup | [Setup](../../design/approved-ux/previews/setup.png) | [Offline failure](before/setup-offline.png) · [Official transfer](before/setup-transfer.png) | [Offline failure](after/setup-offline.png) · [Official transfer](after/setup-transfer.png) | Added step numbers, result hierarchy and a disclosure for the native log. Offline failure shows Retry and leaves the target uncommitted. Active progress comes from the native dependency service. |
| Toolchains | [Toolchains](../../design/approved-ux/previews/toolchains.png) | [Before](before/toolchains-light.png) | [After](after/toolchains-light.png) | Improved section spacing, table alignment and component identity while keeping actual verified and offline states. |
| Code workspace | [Light](../../design/approved-ux/previews/editor.png) · [Dark](../../design/approved-ux/previews/editor-dark.png) | [Light](before/editor-light.png) · [Dark](before/editor-dark.png) | [Light](after/editor-light.png) · [Dark](after/editor-dark.png) | High-contrast mode selection, a denser native toolbar and tabs, thinner draggable rules, aligned document metadata and an underline for the selected bottom panel. |
| Preferences | [Light](../../design/approved-ux/previews/preferences.png) · [Dark](../../design/approved-ux/previews/preferences-dark.png) | [Light](before/preferences-light.png) · [Dark](before/preferences-dark.png) | [Light](after/preferences-light.png) · [Dark](after/preferences-dark.png) | Kept distinct navigation selection and keyboard focus, reused square theme-selection borders and aligned compact toggles within the real settings groups. |
| 2D Designer | [Light](../../design/approved-ux/previews/designer.png) · [Dark](../../design/approved-ux/previews/designer-dark.png) | [Light](before/designer-light.png) · [Dark](before/designer-dark.png) | [Light](after/designer-light.png) · [Dark](after/designer-dark.png) | Refined hierarchy rows and dividers, compacted the preview toolbar and made its real active tool visible. The rendered project retains its own palette. |
| 3D Designer | [3D](../../design/approved-ux/previews/scene.png) | [Before](before/scene-light.png) | [After](after/scene-light.png) | Shares the selected toolbar and hierarchy styles. The actual viewport and camera replace the reference's illustrative geometry and stage markings. |
| Run | [Run](../../design/approved-ux/previews/run.png) | [Session](before/run-light.png) · [Native game](before/run-game.png) | [Session](after/run-light.png) · [Native game](after/run-game.png) | Grouped the owned process state and aligned session metadata. The Counter remains a real separate native Run window, as implemented in #35. |

The first visual reinspection found that the default tint made the
unchecked Live View control look filled. The final theme uses distinct
checked, unchecked and disabled glyphs. It also removed a repeated error
sentence in the Setup footer and aligned the normal header padding with
the reference. The existing status strip and the affected Setup step
both retain the actual operation status.

## Compact layout and interaction

The replay uses a 1024×768 window at 125% display scale for compact
verification. It checks Create and Run remain in the viewport, captures
focus and hover in the real app, changes interface and code font sizes
independently, and drags a workbench divider using X11 input.

- [Welcome](after/welcome-compact.png) · [New Project](after/new-compact.png) · [Code](after/editor-compact.png) · [Preferences](after/preferences-compact.png)
- [3D Designer](after/scene-compact.png) · [Run](after/run-compact.png)
- [Empty Welcome](after/welcome-empty.png) · [Mode hover](after/editor-hover-dark.png) · [Appearance](after/appearance-light.png) · [Dirty buffer](after/editor-dirty.png) · [Recovery conflict](after/editor-recovery.png)

## Linux replay

Debian 12 x86-64 in Docker, Node 24.22.2, Xvfb, Openbox and Mesa llvmpipe.
The replay verifies restored dependencies before use. Startup checks
unreviewed local editor candidates in a disposable PATH to make genuine
discovery visible. Setup first tries a cold offline editor lookup, then an
official download that the replay cancels. It restores the reviewed local
editor and creates the Counter. No display state or transfer progress is
injected.

| Input | SHA-256 |
| --- | --- |
| Godot `4.7.stable.official.5b4e0cb0f` | `f85bbc6b15e22416c7d797cd60b63286dd67b9cb13498847056c18520ae55a75` |
| Host Estragon `v0.1.0-beta.61` ZIP | `5faea000da4c10a7f1fbdb35758ec4a2beacc92dde1a9a6652669a6f47bd3fb3` |
| Managed Estragon `v0.1.0-beta.62` ZIP | `af3b7ea9b2cf4311833a18bb29125212a0e02d8af7beff9f1d8599b5cc995353` |

```bash
engine=/pins/native/Godot_v4.7-stable_linux.x86_64
sdk61=/pins/native/estragon-0.1.0-beta.61.zip
restored="$HOME/ff04-proof-f/cache/estragon-ide"
stage=/tmp/ff05-d
node --experimental-strip-types tools/bootstrap.ts "$engine" "$sdk61" "$sdk61.sha256" "$stage" --build-only
xvfb-run -a -s '-screen 0 1600x1024x24' bash docs/evidence/ide-uxr-ff05/replay.sh.txt \
  "$HOME/ff05-final-d" "$stage" "$engine" "$restored"
```

| Check | Result |
| --- | --- |
| Pinned native bootstrap | PASS · 38 validated |
| Empty and populated Welcome, real startup, setup transfer, offline failure and cancellation | PASS |
| Native project create and reopen, keyboard and mouse input, drag and independent text sizes | PASS |
| Source edit, external conflict and undo preserve the exact project lock | PASS |
| Trusted 2D and 3D Preview frames, selection and zoom | PASS |
| Native Run and Live View session, Counter input, Return and Stop | PASS |
| macOS and Windows runtime and native chrome | UNTESTED |

[Native transcript](native.log) · [Gallery probe](gallery.gd.txt) · [Replay](replay.sh.txt)

## Remaining differences for owner review

- Font metrics and native chrome follow Godot and the platform. Screenshot
  verification covers Linux X11. macOS and Windows runtime remain UNTESTED.
- Verified toolchain messages, authored symbol lists, live controls and project
  paths use the current data. The 2D and 3D preview pixels come from the real
  fixture and renderer. Run keeps its owned game window and the IDE's session
  controls. Approving the visual remainder is an owner review gate.
- Phase #36 owns the final Assets, Project Settings and Export surfaces.
  Phase #37 owns whole-product and distribution acceptance.
