# IDE-01 native evidence

## Inputs and environment

- Estragon `0.1.0-beta.61`, tag commit
  `3c1d975c0062678a8d471bfc5a928497eed8e36f`. The published ZIP SHA-256 is
  `5faea000da4c10a7f1fbdb35758ec4a2beacc92dde1a9a6652669a6f47bd3fb3`.
  The downloaded checksum matched. [Release](https://github.com/papercraftgames/Estragon/releases/tag/v0.1.0-beta.61)
- Official Linux x86-64 Godot 4.7.0 editor-capable executable reported
  `4.7.stable.official.5b4e0cb0f`. ZIP SHA-256
  `0b1a6c54c2c619c12e169fe9241edda4b81080b519451cec2984bf0d2c6cb73c`,
  executable SHA-256
  `f85bbc6b15e22416c7d797cd60b63286dd67b9cb13498847056c18520ae55a75`.
  [Engine release](https://github.com/godotengine/godot-builds/releases/tag/4.7-stable)
  [Upstream pin](https://github.com/papercraftgames/Estragon/blob/main/tests/compatibility/linux-engines.json)
- Debian 12 x86-64, Docker Desktop LinuxKit 6.12.76, non-root UID 501,
  Intel i7-9750H host with 12 virtual CPUs available to Docker. Xvfb ran
  at 1280×900×24 with Openbox and Mesa 22.3.6 llvmpipe. Node v24.22.2 and
  Yarn 1.22.22 ran the contributor scripts. Graphics output came from
  the native OpenGL Compatibility renderer.

## Reproduce

Download the pinned release files with GitHub CLI, then run the
[IDE-01 README bootstrap and rendered proof](https://github.com/papercraftgames/estragon-ide/blob/b2ccb55fa5dc24680ee33c67bac1a160f41a125d/README.md) from a clean
checkout. The actual native invocation was:

```sh
corepack yarn@1.22.22 node --experimental-strip-types tools/bootstrap.ts \
  /proof/Godot_v4.7-stable_linux.x86_64 \
  /proof/estragon-0.1.0-beta.61.zip \
  /proof/estragon-0.1.0-beta.61.zip.sha256 /proof/ide-01-review --build-only

LIBGL_ALWAYS_SOFTWARE=1 xvfb-run -a -s '-screen 0 1280x900x24' bash -c '
  openbox >"$2/evidence-openbox.log" 2>&1 &
  corepack yarn@1.22.22 node --experimental-strip-types tools/prove.ts "$1" "$2"
' bash /proof/Godot_v4.7-stable_linux.x86_64 /proof/ide-01-review
```

Godot `--help` was captured from the pinned binary as `engine-help.txt`
in the disposable evidence root. Full per-attempt import, build and run logs
and native receipts are under the proof directory's
`data/godot/app_userdata/Estragon IDE Proof/requests/`. The kept evidence
here covers the scoped checks. Automated native pointer input ran under
Xvfb. A physical desktop session and other platforms are untested.

## Acceptance

| Gate | Result |
| --- | --- |
| Release identity, clean source bootstrap, standalone shell, target import and actual-path validation | PASS · [Host receipt](host-build.json) and [cold Counter receipt](counter-cold-build.json) |
| Trust, separate game, native pointer Increment and Reset, Stop and valid source edit | PASS · [Counter run log](counter-run.log) and captures below |
| Syntax and native semantic errors block a fresh Run and retain generated output | PASS · [Syntax receipt](counter-syntax-rejected.json), [semantic receipt](counter-semantic-rejected.json) and [shell rejection](shell-rejected-semantic.png) |
| Repair and native worker or game crash recovery | PASS · [Rendered regression log](regression.log) |
| 120-second build deadline | PASS · [Timeout log](timeout.log) |
| Source-only reopen in a second root, spaces, stable GD/map/UID/launcher bytes and unchanged SDK files | PASS · [Generated hashes in both roots](generated.sha256) and [regression log](regression.log) |

An early harness attempt matched the previous error status while a new build
was still starting. The final harness waits for the new receipt and for the
worker to release the project lock before checking the rejection and rollback.

For the separate deadline check, start Run after trust and suspend only the
spawned build worker with `kill -STOP "$worker_pid"`. The shell killed its
owned worker, released the lock and withheld Run. The check observed the
worker gone 121 seconds after suspension.

## Measurements and screenshots

The shell rendered its workspace in **3.109 s** from process spawn, including
the X11 visibility and OCR sampling interval. During the next **5.012 s** of
idle, process user and system ticks from `/proc/<pid>/stat` measured
**8.18% of one CPU core**. RSS from `ps -o rss` was **256,460 KiB**.
This is one software-rendered VM sample. [Raw values](baseline.json)

- [Shell](shell-idle.png), [trust dialog](shell-trust.png), and [build output](shell-build.png)
- [Counter after Increment](counter-increment.png), [after Reset](counter-reset.png), and [after a source edit](counter-edited.png)
- [Exported debug shell](exported-shell.png)

## Export

**PASS** for the Linux debug shell with an embedded PCK using
`export_filter="all_resources"`. The official 4.7 template archive SHA-256
was `9714459dc071907c0f3d5f17d608faf69e7cda21331fc5d39c4503ffa4e99eec`.
Extract `templates/linux_debug.x86_64` to the isolated
`$XDG_DATA_HOME/godot/export_templates/4.7.stable/linux_debug.x86_64` and make
it executable. In the disposable host, use the following preset:

```ini
[preset.0]
name="Linux Debug"
platform="Linux"
runnable=true
export_filter="all_resources"
include_filter="addons/estragon/LICENSE"
exclude_filter=""
[preset.0.options]
binary_format/architecture="x86_64"
binary_format/embed_pck=true
```

Run `"$engine" --headless --path "$host" --export-debug "Linux Debug"
"$export_dir/Estragon.x86_64"` and launch the exported executable with
`-- "$payload" "$engine"`. It passed a headless startup with
`--quit-after 5` and a rendered startup under Xvfb. The debug executable SHA-256 was
`46e1b80888b6973322fd7459f39c9902efcd0461d041bf34c8cdaef538c22cef`.
The proof retained the
external bootstrap payload and the pinned editor-capable executable. There
is no distributable bundle in this change.

**FAIL** for a preset selecting only the launcher scene, including after
post-build import. The generated Script reported missing Estragon runtime
preloads even though the export command produced an executable. The
failure is in the [startup errors](selected-export-errors.log). Upstream verification is tracked in
[Estragon #286](https://github.com/papercraftgames/Estragon/issues/286).
