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

## Standalone stock release export and activation

The owner reproduced the gap in a standalone, ad-hoc-signed
Universal 2 Godot export with an ordinary decorated Compatibility
window and stock controls. The project contains one stock scene,
with no script, Estragon SDK, or IDE logic. Godot
`4.7.stable.official.5b4e0cb0f` exported it using the official macOS
template SHA-256
`b9b036261c18dac2c6ade52ffb592e3842cb9b76d8c8d0f55bc7b99ac4dfeae0`.
The executable SHA-256 was
`6832d5678a83055ce6f8c362d3566ec6ce9f622aa0ae11acb53ee6fc8500b7e2`
and the PCK SHA-256 was
`e57cc7f771862fb65165cdf146dfc8f49623bb4f55154cf47bfbece0d93c7c08`.

On the owner-operated Applications launch, AX reported
`[0,30,1792,1090]` points and WindowServer
`[5,33,1755,1070]`. A fresh export had matching executable and PCK
hashes. The owner opened it from Downloads without an agent launch
and reported the gap again. The same PID showed those maximized
bounds. In a restored state, AX read `[656,381,480,357]` and
WindowServer read `[661,384,470,351]`. Both observed Launch
Services processes had a matching `__CFBundleIdentifier` and all
three standard descriptors pointing to `/dev/null`.
[Applications launch](exported-stock-applications.jsonl) ·
[Downloads launch](exported-stock-downloads.jsonl)

During the Downloads observation, dragging restored the composed
bounds to `[-1,30,1792,1090]`. The same process deactivated at
20:43:41.779 UTC and reactivated at 20:43:42.755. At 20:43:42.806
its AX and WindowServer bounds still agreed. The first reduced
sample after that was at 20:43:44.453, about 1.7 seconds after
reactivation. AX kept its nominal frame while WindowServer
reported `[4,33,1755,1070]`. The owner also reproduced the
switch during a subsequent drag. No launch, ordering or focus
commands were sent to the Downloads app by the collector.
[Workspace activation events](exported-stock-downloads-activation.log) ·
[Active and inactive WindowServer samples](exported-stock-downloads-focus.log)

For replay, copy `exported-stock.project.godot.txt`,
`exported-stock.main.tscn.txt` and `exported-stock.export_presets.cfg.txt`
to `project.godot`, `main.tscn` and `export_presets.cfg` in a
disposable project. Use the pinned editor and installed official
template. Run the imports and export headlessly, then open the result
manually from Finder.

```sh
engine=/Applications/Godot.app/Contents/MacOS/Godot
"$engine" --headless --path "$project" --import
"$engine" --headless --path "$project" \
  --export-release macOS "$output/Stock Godot UI.app"
```

### Activation predicate comparison

The pinned export binary opts into an extra registration/activation
sequence if the bundle has no name, a standard file descriptor is a
TTY, or its process-local `__CFBundleIdentifier` differs from the
bundle ID. The signed temporary copy had a `CFBundleName`, and its
executable and PCK matched the owner-operated export. Two diagnostic
direct startups used the same bundle, same temporary HOME,
`--maximized`, stdin from `/dev/null`, and stdout and stderr
redirected to a regular file. They differed only in the
process-local identifier value.
[Pinned Godot activation predicate](https://github.com/godotengine/godot/blob/5b4e0cb0f/platform/macos/godot_application.mm#L54-L69)

```sh
app="$output/Stock Godot UI.app"
env "HOME=$probe_home" __CFBundleIdentifier=org.example.stock-godot-ui \
  "$app/Contents/MacOS/Stock Godot UI" --maximized \
  </dev/null >"$probe_home/matching.log" 2>&1
env -u __CFBundleIdentifier "HOME=$probe_home" \
  "$app/Contents/MacOS/Stock Godot UI" --maximized \
  </dev/null >"$probe_home/absent.log" 2>&1
```

Both direct startups measured full coverage at the sampled moment.
The workspace observer saw SystemUIServer take focus and the app
regain it in the absent arm. It saw no SystemUIServer activation in
the matching arm. This distinguishes the extra activation sequence
in practice. That sequence was unnecessary for the initial passing
geometry in the matching arm. The owner subsequently saw a passing
stock window switch to the problem when returning from another app.
The two direct snapshots do not establish whether either arm stays
clear across repeated focus changes.
[Direct-launch geometry](exported-stock-direct.jsonl) ·
[Activation events](exported-stock-direct-activation.log) ·
[Observer source](activation-observer.swift.txt)

The export establishes a reproduction outside the IDE's layout and
geometry code. The activation comparison narrows the startup
hypothesis. The remaining trigger and supported remedy stay open in
[#28](https://github.com/papercraftgames/estragon-ide/issues/28).

## Rendering driver comparison on the Intel Retina Mac

Both apps ran from Downloads through Launch Services on macOS 26.6.2
(25G83), with an AMD Radeon Pro 5300M and a 1792 × 1120 point Retina
desktop. Godot reported `4.7.stable.official.5b4e0cb0f`. The owner
launched the first four variants and authorized Codex to launch ANGLE.
The owner operated the native window controls, dragged the windows
and closed each instance. The observers read Accessibility
and WindowServer bounds in points. Both apps started at the same
Accessibility bounds within their respective comparisons when a usable
window opened. The comparison left the app bundles, projects, profiles
and signing settings in place.

```sh
stage=/private/tmp/estragon-renderer.RvUMPc
basic="$HOME/Downloads/Basic Godot Demo.app"
stock="$HOME/Downloads/Stock Godot UI Idle.app"
open -n "$basic" --args --log-file "$stage/basic-default.log"
open -n "$basic" --args --log-file "$stage/basic-opengl.log" \
  --rendering-method gl_compatibility --rendering-driver opengl3
open -n "$stock" --args --log-file "$stage/stock-default.log"
open -n "$stock" --args --log-file "$stage/stock-vulkan.log" \
  --rendering-method forward_plus --rendering-driver vulkan
open -n --stdout "$stage/stock-angle.stdout" --stderr "$stage/stock-angle.stderr" \
  "$stock" --args --log-file "$stage/stock-angle.log" \
  --rendering-method gl_compatibility --rendering-driver opengl3_angle
```

| App and launch | Actual renderer from startup output | Window result |
| --- | --- | --- |
| Basic Godot Demo, default | Forward+ on Vulkan 1.2.334 | PASS in this run. Maximized AX and WindowServer both reported `[0,30,1792,1090]`. Settled normal-window sizes also matched. |
| Basic Godot Demo, OpenGL override | Compatibility on native OpenGL 4.1 ATI-7.1.6 | FAIL. The owner saw the gap. Maximized AX was `[0,30,1792,1090]` and WindowServer was `[6,33,1755,1070]`. Title-bar movement briefly restored the full width and height. The released normal window measured 577 × 357 in AX and 565 × 351 in WindowServer. |
| Stock Godot UI Idle, default | Compatibility on native OpenGL 4.1 ATI-7.1.6 | FAIL. The owner saw the gap. Maximized AX was `[0,30,1792,1090]` and WindowServer was `[5,33,1755,1070]`. After a normal-window drag, AX was 1167 × 746 and WindowServer was 1143 × 732. |
| Stock Godot UI Idle, Vulkan override | UNVERIFIED. The startup log was empty. | BLOCKED. The owner reported a startup freeze and the observer saw no usable window. This arm supplies no window-coverage result. |
| Stock Godot UI Idle, ANGLE override | Compatibility on OpenGL ES 3.0, ANGLE 2.1.1 (`aaebda1c5a40`) using Metal | FAIL. Maximized AX was `[0,30,1792,1090]` and WindowServer was `[5,33,1755,1070]`. The normal window was reduced at startup and reached matching settled bounds after a later drag. |

Executable and PCK SHA-256 values, respectively:

- Basic Godot Demo — `b1e62147fa2969a161cf3f0e69e3708b9115633c25b6091d6e0c674bf7d96055` and `45effc50fbb9bba75ba99fc5e375b22a1e9252c6e2410815ec3999543e921078`
- Stock Godot UI Idle — `5c483c21eee492722b7b2bff24907f3a3bbc4b8c8e4083108d45f2887170e2b2` and `6e624cddb75f953fb2d3623440495c964034344db5f45264ae881f300d2f533c`

Switching the owner's app from its default Vulkan Forward+ path to
native OpenGL Compatibility reproduced the gap with the same bundle.
This narrows the trigger to behavior sensitive to the rendering path
in that app. In the idle fixture the gap also occurred on ANGLE's
Metal backend, so native NSOpenGLContext is not required for the
failure. The stock Vulkan freeze prevented a reciprocal result.
The underlying WindowServer mechanism and a supported IDE remedy
remain unresolved. The IDE renderer and package settings stayed in place.
[Startup and geometry samples](renderer-crossover.log) ·
[Pinned ANGLE implementation](https://github.com/godotengine/godot/blob/5b4e0cb0f/platform/macos/gl_manager_macos_angle.mm#L50-L54) ·
[Owner comparison baseline](https://github.com/papercraftgames/estragon-ide/issues/28#issuecomment-7531182240) ·
[Experiment instructions](https://github.com/papercraftgames/estragon-ide/issues/28#issuecomment-7531230611)

## Mobile renderer trial

The same Basic Godot Demo bundle opened through Launch Services on
Vulkan 1.2.334 with Godot's Forward Mobile renderer and the AMD Radeon
Pro 5300M. It filled the 1792 × 1090 usable area. After restore and
title-bar movement, AX and WindowServer settled to the same 577 × 357
point size. This run passed the stock window check.

```sh
stage=/private/tmp/estragon-mobile.ukHCNZ
open -n "$HOME/Downloads/Basic Godot Demo.app" --args \
  --log-file "$stage/basic-mobile.log" \
  --rendering-method mobile --rendering-driver vulkan
```

The disposable IDE candidate was built from `5e678a7` using the official
Universal 2 Godot editor bundle in a self-contained temporary directory.
The reviewed macOS editor binary SHA-256 was
`445c6f95030e2ca767dd921be1e91bd99e50c3703f91d22a22cd31216c93a80f`;
the official export template SHA-256 was
`b9b036261c18dac2c6ade52ffb592e3842cb9b76d8c8d0f55bc7b99ac4dfeae0`.
The temporary copy of the bootstrap tool used that editor pin and added
the Mobile method, Vulkan driver and ASTC import setting to the host
configuration before the first headless import. The worker template
was copied without modification. The native build validated 26 Gogo
outputs with the pinned Estragon beta.61 SDK
(`5faea000da4c10a7f1fbdb35758ec4a2beacc92dde1a9a6652669a6f47bd3fb3`).

The headless export packaged the host and worker resources with the
original Tree ICNS. The packaged settings confirm Mobile, Vulkan on
macOS, 960 × 650 viewport and low-processor mode with a 16,666 µs sleep
interval. Universal 2 architecture, the ad-hoc bundle signature and
the resource inventory passed static checks. The diagnostic bundle has
its own name and identifier to keep its preferences separate from the
existing installation.

- Diagnostic executable SHA-256
  `ee3c76e8d9cb5dd7769b023737c7df3d413309cb6cfb8b35a1b1ed386e44574f`
- Diagnostic PCK SHA-256
  `666901be969e934051c8ba5626fcc503e6099c6c6b36256a274d8766a93da005`
- Tree ICNS SHA-256
  `008222f9eb6bd40e824bb61eaa04aec2b74c015528ee0da3f3e9e7a7ee896149`

The owner launched the diagnostic from Finder, confirmed it showed
the Tree in the Dock and saw no window gap. At maximize, both AX and
WindowServer reported `[0,30,1792,1090]`. After a normal-window drag,
both reported `[428,228,961,683]`. The first AX window at the
normal IDE size appeared about 22 seconds after process launch. A
bounded process sample taken while startup appeared slow found the
app in its AppKit event loop once the window had appeared.

After the owner reopened the diagnostic from Spotlight, the first
AX window at the normal IDE size appeared about 8–9 seconds after
process launch. Maximized bounds again agreed at `[0,30,1792,1090]`.
After the last normal-window drag, both reported `[342,257,1084,669]`.

[Mobile startup and settled bounds](mobile-diagnostic.log) ·
[Next-step instructions](https://github.com/papercraftgames/estragon-ide/issues/28#issuecomment-7531554945)

## Forward+ IDE trial

The owner asked whether Godot's desktop default should be the IDE
renderer. Godot documents Forward+ as the default on desktop and
lists a higher base rendering cost for it than for Mobile.
[Godot renderer comparison](https://docs.godotengine.org/en/stable/tutorials/rendering/renderers.html)

The Forward+ diagnostic used a second clean staging root and the
same editor, SDK, template, project source and export process as
the Mobile trial. It used Forward+ and Vulkan before the first import
and retained the low-processor settings. Godot omits the default
Forward+ method from the packaged settings. The packed Vulkan
driver setting, actual Vulkan pipeline activity, Universal 2 binary,
Tree icon and ad-hoc signature were checked. The bundle and
profile have a diagnostic name and identifier.

- Diagnostic executable SHA-256
  `e58a4c9a6a61a28f600100b1c1ea82219356ee6c0a1ad8ffda4423e651193623`
- Diagnostic PCK SHA-256
  `ac9e90ea8785556689502295bfe406ec11b83a12f26a8b9a37a84893cc5746bd`

The initial Forward+ launch took about 59 seconds from process
launch to the first normal-sized AX window. A three-second process
sample during the delay showed `vkCreateComputePipelines` and
Metal compiler activity. The window then opened, filled the usable
area, and settled to matching AX and WindowServer bounds after
restoring and dragging. A subsequent launch reached the first
normal-sized AX window in about 8 seconds and reached matching
settled bounds after a drag.

| Diagnostic IDE trial | First launch to normal-sized AX window | Relaunch to normal-sized AX window |
| --- | --- | --- |
| Mobile/Vulkan | About 22 seconds | About 8–9 seconds |
| Forward+/Vulkan | About 59 seconds | About 8 seconds |
| Existing Compatibility build | UNTESTED in this cycle | About 6–7 seconds |

Each entry represents a single observation with a distinct bundle
and profile. The observer reports when it first sees the named
foreground window at its normal size. The owner launched the existing
reviewed Compatibility build through Launch Services. Its maximized
WindowServer bounds were `[5,33,1755,1070]` with full AX bounds.
Both RenderingDevice variants cleared the window gap in these trials.

The monitoring windows overlapped drags or ended before the app
settled. Snapshots from the repeat-launch processes were about
182 MiB RSS for Compatibility, 241 MiB for Mobile and 257 MiB for
Forward+ at different window sizes. These readings leave the matched
idle CPU and RSS comparison open. Per-process GPU use, native editing,
Build/Run and Preview acceptance also remain open.
[Forward+ startup sample and composed bounds](forward-plus-diagnostic.log)
