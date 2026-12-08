# IDE-06 native assets, export and portable package evidence

The Linux x86-64 proof uses Debian 12 in Docker Desktop, Xvfb at
1280×900×24, Openbox and Mesa llvmpipe. Node 24.22.2, Yarn 1.22.22, GNU
tar and unzip are contributor packaging tools. The packaged IDE uses the
native compatibility renderer with the standard Godot Linux desktop
libraries and GNU coreutils. The fresh-launch proof supplies separate XDG
directories and omits Node, Yarn and a Godot editor from the application's
PATH.

| Dependency | Verified selection |
| --- | --- |
| Official Godot editor archive | `Godot_v4.7-stable_linux.x86_64.zip`, SHA-256 `0b1a6c54c2c619c12e169fe9241edda4b81080b519451cec2984bf0d2c6cb73c` |
| Editor executable | `4.7.stable.official.5b4e0cb0f`, SHA-256 `f85bbc6b15e22416c7d797cd60b63286dd67b9cb13498847056c18520ae55a75` |
| Export template archive | Official `Godot_v4.7-stable_export_templates.tpz`, SHA-256 `9714459dc071907c0f3d5f17d608faf69e7cda21331fc5d39c4503ffa4e99eec` |
| Debug template | `linux_debug.x86_64`, SHA-256 `edaf3670eefe230dc711319e7bd4d08e546652a1c93922910d07baaf2d775fa0` |
| Release template | `linux_release.x86_64`, SHA-256 `3154bb4465f616e24b811dd576e9230022872cd80f8d5ab854efed2716b926d4` |
| Portable host and Counter project SDK | Published Estragon `v0.1.0-beta.61` ZIP SHA-256 `5faea000da4c10a7f1fbdb35758ec4a2beacc92dde1a9a6652669a6f47bd3fb3` |

[Official Godot release](https://github.com/godotengine/godot-builds/releases/tag/4.7-stable) ·
[Published Estragon SDK](https://github.com/papercraftgames/Estragon/releases/tag/v0.1.0-beta.61)

## Replay

Use fresh absolute output directories. The fixture creates a disposable
Counter project and copies a real PNG into its asset directory.

```sh
engine=/old/Godot_v4.7-stable_linux.x86_64
engine_zip=/old/Godot_v4.7-stable_linux.x86_64.zip
sdk=/old/estragon-0.1.0-beta.61.zip
tpz=/old/Godot_v4.7-stable_export_templates.tpz
package=/proof/portable-review
work=/proof/export-review

corepack yarn@1.22.22 node --experimental-strip-types tools/package-linux.ts \
  "$engine" "$sdk" "$sdk.sha256" "$tpz" "$package"
LIBGL_ALWAYS_SOFTWARE=1 LP_NUM_THREADS=2 xvfb-run -a -s '-screen 0 1280x900x24' bash -c '
  openbox >/tmp/estragon-export-openbox.log 2>&1 &
  exec corepack yarn@1.22.22 node --experimental-strip-types tools/prove-export.ts "$@"
' bash "$package/Estragon-IDE-linux-x86_64.tar.gz" "$work" "$engine_zip" "$sdk" "$tpz"
```

## Scope

The Tools UI targets official Linux x86-64 Godot 4.7.0. Asset copying keeps
its original basename and owns no custom database. Import sidecars and UID
metadata come from Godot. The IDE checks the asset listing while its Assets
tab is visible. An external asset edit can be imported using the same
trusted native path.

The settings UI owns one optional keyboard action and the project display,
renderer, name and entry. Unmanaged permitted native keys survive generation.
The project engine and SDK remain locked. Existing manually authored Godot
export presets are preserved and cause the IDE-generated preset operation
to stop. Export creates a new output directory.

The portable IDE is for owner review. Windows, macOS, web, Android SDK/JDK
configuration, iOS and signing remain outside the supported path. The product
license and distribution policy await owner approval.
