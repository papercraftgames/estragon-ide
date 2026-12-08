# Intel Retina window isolation

Follow-up for [IDE-MAC-01 #28](https://github.com/papercraftgames/estragon-ide/issues/28)
on the existing [PR #29](https://github.com/papercraftgames/estragon-ide/pull/29).
This compares the previously verified candidate with a stock Godot window,
a minimal AppKit window, the installed Go Do, and a blank TextEdit document.
The owner operated the windows. The collectors only observed geometry and
sampled composed pixels. The probes are disposable diagnostics outside the
IDE and managed projects.

## Inputs and context

Intel x86-64 macOS 26.6.2 (25G83), 2× Retina. Core Graphics screen
`[0,0,1792,1120]` points, AppKit usable frame `[0,30,1792,1090]`
in top-left screen coordinates. Native probes used system Swift 6.3.2
in Swift 5 language mode. Pixel strips used ImageMagick 7.1.2-12 and
Node 24.16.0. The owner operated the native controls with Option-click
on the green button. The IDE also exposes **Maximize or restore** through
its in-window **View** button beside **ESTRAGON** or through F10.

| Input | Identity and launch |
| --- | --- |
| Stock Godot probe | Verified installed editor binary `4.7.stable.official.5b4e0cb0f`, SHA-256 `445c6f95030e2ca767dd921be1e91bd99e50c3703f91d22a22cd31216c93a80f`. Direct executable launch into an empty temporary project with one diagnostic node. |
| Minimal AppKit probe | Ordinary titled, closable, miniaturizable, resizable buffered `NSWindow`, opaque fill, Launch Services. |
| Go Do | Installed Universal 2 `1.0.0`, executable `4.7.stable.official.5b4e0cb0f`, SHA-256 `95168b75dce9b248e6fab10775c0aabb62063a3d64b73aee07759710b7ac4018`. Launch Services on `/Applications/Go Do.app`, normal launch with no renderer flags. |
| Estragon IDE | Installed beta.3 and the same temporary PR candidate from source `e5f2b36bd0e0b8e81337be86b8ed299514cacdb5`, launched through Launch Services with window diagnostics. See the [prior candidate provenance](../candidate-provenance.json). |
| Existing native control | System TextEdit with a disposable plain-text document. |

The installed Go Do PCK (SHA-256
`2a857230e264e536ea1bed4483b318dbdf4617678c3505b8caeabe856fcc6d58`)
sets Compatibility, low-processor mode, a 1200×780 initial client,
and project stretch scale 2. Its process mapped the AMD Radeon OpenGL driver,
consistent with the pinned macOS `opengl3` default. Both IDE PCKs set
Compatibility and low-processor mode, with a 960×650 base client.
The IDE applies 2× at runtime through its desktop policy. Both packages
leave transparency, borderless and title-extension settings at the
engine defaults. The observed windows had native decorations and
WindowServer alpha 1. The installed bundles both advertise
`NSHighResolutionCapable`. The stock probe explicitly disallows
per-pixel transparency and reports `opengl3`, low-processor mode,
and a 2× backing factor with a 1× content scale.
[Pinned driver and window defaults](https://github.com/godotengine/godot/blob/5b4e0cb0f/main/main.cpp#L2398)

PCK settings were read directly from `project.binary` in the actual
bundles. The inspection mounted the PCK for file reads in a separate
headless process, with only the supplied inspector script executed.

## Replay

From this evidence directory, create the two manual controls in a
fresh temporary directory.

```sh
stage=$(mktemp -d /tmp/estragon-window-isolation.XXXXXX)
engine=/Applications/Godot.app/Contents/MacOS/Godot
mkdir -p "$stage/stock" "$stage/AppKit Window Probe.app/Contents/MacOS"
cp stock.project.godot.txt "$stage/stock/project.godot"
cp stock.window.tscn.txt "$stage/stock/window.tscn"
cp stock.geometry.gd.txt "$stage/stock/geometry.gd"
cp read-pack.gd.txt "$stage/stock/read-pack.gd"
cp AppKit.swift.txt "$stage/AppKit.swift"
cp AppKit.Info.plist.txt "$stage/AppKit Window Probe.app/Contents/Info.plist"
cp collect.swift.txt "$stage/collect.swift"
cp compare-strips.mjs.txt "$stage/compare-strips.mjs"
shasum -a 256 "$engine"
"$engine" --headless --path "$stage/stock" --script "$stage/stock/read-pack.gd" -- \
  '/Applications/Go Do.app/Contents/Resources/Go Do.pck'
swiftc -swift-version 5 "$stage/AppKit.swift" \
  -o "$stage/AppKit Window Probe.app/Contents/MacOS/AppKit Window Probe"
codesign -s - "$stage/AppKit Window Probe.app"
swiftc -swift-version 5 "$stage/collect.swift" -o "$stage/collect"
"$engine" --path "$stage/stock" --audio-driver Dummy > "$stage/stock.log" 2>&1 &
stock_pid=$!
open --stdout "$stage/appkit.log" "$stage/AppKit Window Probe.app"
printf '%s\n' 'Window Coverage Probe' > "$stage/Window Coverage Probe.txt"
open -a /System/Applications/TextEdit.app "$stage/Window Coverage Probe.txt"
"$stage/collect" "$stock_pid" | tee "$stage/collector.log"
```

Use Option-click on the native green button to zoom and restore, or
the IDE's View action to compare its programmatic path. Hold each
settled state long enough to read the capture. The collector records
only the named foreground windows. The Godot probe reports decorated
frame and usable area in backing pixels, which divide by the reported
backing factor for comparison with AppKit, AX and WindowServer points.
The AppKit probe measures `NSWindow.frame` and `NSScreen.visibleFrame`
in-process. Go Do and TextEdit use AX position/size as a frame proxy
and share the collector's Core Graphics sample.
[Core Graphics window bounds API](https://developer.apple.com/documentation/coregraphics/cgwindowlistcopywindowinfo(_:_:))

From another shell, use `node "$stage/compare-strips.mjs" "$stage"`
while the target is frontmost and settled. This compares three
horizontal rows below the title bar from the composited screen with
a window-only capture at the reported origin. Only match counts and
spans are retained. The sampled images are removed with the disposable
comparison directory. Treat a frame sampled mid-animation as transient
and use the owner's whole-window observation for areas outside those rows.

## Observations

Coordinates below are in points as `[x,y,width,height]`. The settled
window values agreed across the listed frame APIs for both normal and
maximized states. During animations the AX and WindowServer samples
sometimes differed and then converged.

| Comparison | Normal frame | Maximized or zoomed frame | Composed observation |
| --- | --- | --- | --- |
| Minimal AppKit | `[416,132,960,682]` | `[0,30,1792,1090]` | AppKit, AX and WindowServer agreed. |
| Stock Godot | `[416,218,960,682]` | `[0,30,1792,1090]` | Godot, AX and WindowServer agreed. A composited row at y=500 contained green body pixels from x=5 through x=1787, with equal edge widths. |
| Installed Go Do | `[596,348,600,422]` | `[0,30,1792,1090]` | AX and WindowServer agreed. The owner reported proper maximize. |
| IDE candidate, same package and Launch Services path as the earlier failure | `[324,279,1158,729]` | `[0,30,1792,1090]` | Godot, AX and WindowServer agreed. The owner confirmed full maximize and restore from the in-window View control. |
| TextEdit | `[206,121,656,422]` | `[0,30,1792,1090]` | AX and WindowServer agreed. |

Three composited body rows of the maximized IDE and TextEdit both
matched the window from x=1 through x=1791, 3580 of 3584 pixels per row.
That symmetric one-point border is the native-control baseline for
this capture, distinct from the earlier 5-point left and 32-point right
uncovered areas. The current IDE returned to the recorded normal
frame after the View action.
[Foreground geometry](window-bounds.jsonl) ·
[Composited strip comparisons](screen-strips.jsonl) ·
[Stock Godot reports](stock-window.jsonl) ·
[AppKit reports](appkit-window.jsonl) ·
[IDE reports](ide-window.jsonl)

The stock window's native client at maximize was `3584×2116` pixels,
as in the IDE. The shared engine revision, native decorations, legacy
OpenGL, backing factor and low-processor mode therefore suffice for a
working maximize on this Mac. Go Do also passed with its 2× content
scale in the installed application. The candidate's earlier failed
samples remain distinct from the current passing measurements.

**Window correction BLOCKED.** No stable reduced compositor bounds or
asymmetric gap recurred in these controls or in the identical candidate.
The reproduction is intermittent. The comparison supports neither a
general Godot or AppKit limitation nor a specific change to IDE
geometry, renderer or scale. If the gap returns, keep that window open
and collect the diagnostic frame, AX/Quartz bounds and composited strips
while it is active. Then repeat the same action on the two disposable
controls in that session. Keeping the failing process alive preserves
the state that distinguishes it from these passing launches.

The owner-verified Dock result and prior Linux/package evidence carry
forward from [the original proof](../README.md).

## Spotlight launch and title-bar drag

The owner reopened the installed beta.3 from Spotlight on the same
Intel Mac and observed the gap again. In the normal-size window they
reported jitter between a smaller, bordered appearance and a slightly
larger one while dragging. Launch Services identified
`/Applications/Estragon-IDE.app` as PID `63410`. All IDE drag
measurements used that live process and the same window ID.

Across 184 foreground samples, accessibility reported a constant
`997×676`-point window size. WindowServer reported either
`997×676` or `977×664` points. All seven distinct pointer-up
samples had the smaller size. All 163 full-size samples occurred
with the pointer held. The smaller size also appeared in 14
pointer-down samples, including held intervals between movements.
The sequence includes repeated releases at the smaller size.
An app-only capture of the reduced window measured `1954×1328`
pixels, exactly twice the reduced WindowServer dimensions. The
recurrence is present in a normal window and the accessibility
dimensions remain constant through the visible change.

The owner dragged TextEdit and a stock Compatibility/OpenGL probe
in the same session while the affected IDE remained open. The
stock probe used 2× content scale, 2× backing, native decorations,
opaque output and low-processor mode. Its 131 pointer-down samples
had matching `960×682` sizes in AX and WindowServer. Its settled
pointer-up bounds also matched. TextEdit's settled title-bar drag
samples matched `656×422` points. A few transient samples differed
by up to six points in width and converged on release. The steady,
approximately 2% reduction did not reproduce in either control.
[Drag transitions](spotlight-drag-transitions.jsonl) ·
[Sample counts](spotlight-drag-summary.jsonl) ·
[Scaled stock Godot reports](spotlight-stock-window.jsonl)

Returning to the same IDE after the control drags reproduced both
composed sizes again. Releasing the title bar returned the reduced
size while the AX dimensions stayed at `997×676`. Some samples
also switched during pauses while the pointer was held.
[Return to the same IDE process](spotlight-return.jsonl)

To repeat, use the same collector with `--drag` and provide the
stock probe PID, or `0` to observe the IDE and TextEdit alone.
This mode requests a shorter polling interval and adds the current
left-button state. It only logs changes. The observed rate also
depends on the time to read AX and WindowServer. To run the 2×
control, add `window/stretch/scale=2.0` under `[display]` in the
disposable stock project before launching it.

The measured discrepancy describes how the affected window was
composed at rest and in motion. It does not identify why this
process entered that state. Spotlight identifies the launch path
of this occurrence. The earlier candidate also failed from a
separate Launch Services path. A supported window correction
remains **BLOCKED** on identifying the trigger or a minimal
application-level reproduction of the reduced composed bounds.

## Finder reinstall and startup comparisons

The owner removed the old copies, downloaded beta.3 again, extracted
it, moved the application to `/Applications`, and completed the macOS
approval prompts. They saw full window coverage on the first Finder
launch and the gap on the second after quitting. The application icon
was wrong on both launches. The installed executable and ICNS
matched the published beta.3 digests and the installed signature
verified. Recent Launch Services exit records from the reinstall
interval show the installed path. The exact first passing process
has no geometry capture. The documented macOS translocation behavior
does not predict path randomization when Finder moves the app before
launch. [Apple distribution guidance](https://developer.apple.com/documentation/xcode/packaging-mac-software-for-distribution)

The owner confirmed the gap on a follow-up launch of the installed
app via `open -W --env ESTRAGON_IDE_WINDOW_DIAGNOSTICS=1`. The saved
geometry available at that point had `maximized=true` and a normal
client rectangle already the size of the maximized client. To evaluate
that clue without resetting the owner's state, subsequent Launch
Services launches set `--env HOME=<temporary profile>`. Godot uses
`$HOME/Library/Application Support` on this platform. Use a canonical
path for seeded trials, because the IDE's preference reader rejects
symlinked path components. A first trial using the `/tmp` alias
fell back to default geometry and passed both startup and a manual
maximize observed by the owner.
[Godot macOS data path](https://github.com/godotengine/godot/blob/5b4e0cb0f/platform/macos/os_macos.mm#L433)

| Canonical profile and launch | Godot frame in points | WindowServer in points |
| --- | --- | --- |
| Existing profile, Launch Services, maximized | `[0,30,1792,1090]` | `[5,33,1755,1070]` |
| Valid saved restore rectangle, Launch Services, startup maximized | `[0,30,1792,1090]` | `[5,33,1755,1070]` |
| Same valid restore rectangle, Launch Services, startup windowed | `[324,279,1158,729]` | `[329,282,1134,716]` |
| No desktop configuration, offline, Launch Services | `[416,234,960,682]` | `[421,237,940,670]` |
| Empty profile, Launch Services | `[416,234,960,682]` | `[421,237,940,670]` |
| Empty profile, installed executable started directly | `[416,234,960,682]` | `[416,234,960,682]` |
| Existing profile, installed executable started directly | `[0,30,1792,1090]` | `[0,30,1792,1090]` |

The direct launches invoked
`/Applications/Estragon-IDE.app/Contents/MacOS/Estragon-IDE` with
`ESTRAGON_IDE_WINDOW_DIAGNOSTICS=1`. Only the empty-profile direct
launch supplied a temporary `HOME`. The existing geometry values
compared equal before the diagnostics and after the last direct
launch. All frame/bounds comparisons are settled startup samples
on the same Intel display with the pinned OpenGL driver. The owner
reported the original Finder and alias-profile visual results.
[Startup samples](finder-launches.jsonl)

The gap can occur with fresh preferences and in either startup window
mode. Both direct launches matched, including the same existing profile
and maximized frame that failed through Launch Services. The launch
sequence is a stronger comparison variable than the saved rectangle,
but the passing Finder launch shows that Launch Services alone is
insufficient to reproduce the gap. A production change still requires
isolating the native condition that yields the reduced bounds.
