# Estragon IDE

A standalone native IDE for creating Godot games and applications with
[Estragon](https://github.com/papercraftgames/Estragon). Gogo and GGX author the
application and its native interface. Godot executes and renders both the IDE
and the projects it launches.

IDE-01 is a Linux x86-64 architecture proof. The workspace creates or opens a
disposable Counter project, builds it with the released Estragon SDK, and runs
it in a separate native window. The [roadmap](https://github.com/papercraftgames/estragon-ide/issues/1)
tracks the remaining IDE work.

## Start the proof

Use a Linux x86-64 desktop, Node 24 with Corepack/Yarn for contributor setup,
and `unzip`. Obtain the
[beta.61 ZIP and matching checksum](https://github.com/papercraftgames/Estragon/releases/tag/v0.1.0-beta.61)
and extract the editor binary from the
[official Godot 4.7 Linux x86-64 archive](https://github.com/godotengine/godot-builds/releases/tag/4.7-stable).
Supply the executable and archives explicitly. Bootstrap verifies the published
checksum and the exact upstream engine pin.

```sh
corepack yarn@1.22.22 node --experimental-strip-types tools/bootstrap.ts \
  /absolute/Godot_v4.7-stable_linux.x86_64 \
  /absolute/estragon-0.1.0-beta.61.zip \
  /absolute/estragon-0.1.0-beta.61.zip.sha256 \
  /absolute/new-proof-directory
```

Select **New Counter**, then **Build** or **Run** and confirm trust. A managed
project can be reopened by entering its absolute path and choosing **Open**.
Open also accepts a copy of this repository's `counter/` folder. To try a
rebuild, edit that project's `src/Counter.gogo`, save, and select **Run**.
**Stop** ends the process started by this workspace. The separate process
runs with your user permissions. Build and run only projects you trust.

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
  corepack yarn@1.22.22 node --experimental-strip-types tools/prove.ts "$1" "$2"
' bash /absolute/Godot_v4.7-stable_linux.x86_64 /absolute/new-proof-directory
```

See the [execution plan](docs/EXECUTION_PLAN.md), [work status](docs/WORK_STATUS.md)
and [proposed architecture decision](docs/DECISIONS.md). Licensing and
distribution policy for the IDE require owner approval. The installed
Estragon SDK retains its upstream MIT license.
