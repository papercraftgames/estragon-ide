# IDE-PROJ-01 · Project folder and first-run evidence

Tested on Debian 12 x86-64 with Xvfb, Openbox, Mesa llvmpipe 22.3.6,
Node 24.22.2 and Godot `4.7.stable.official.5b4e0cb0f`. All projects and
tool caches were disposable. Candidate Gogo source commit
`2e19f79e50fdf746c8eb96ac1633d551416d70ea`.

| Verified input | SHA-256 |
| --- | --- |
| Linux Godot editor executable | `f85bbc6b15e22416c7d797cd60b63286dd67b9cb13498847056c18520ae55a75` |
| Official Linux editor ZIP | `0b1a6c54c2c619c12e169fe9241edda4b81080b519451cec2984bf0d2c6cb73c` |
| Estragon beta.61 ZIP (IDE host and project) | `5faea000da4c10a7f1fbdb35758ec4a2beacc92dde1a9a6652669a6f47bd3fb3` |
| Estragon beta.62 ZIP (project) | `af3b7ea9b2cf4311833a18bb29125212a0e02d8af7beff9f1d8599b5cc995353` |
| Official Godot export template TPZ (package verification) | `9714459dc071907c0f3d5f17d608faf69e7cda21331fc5d39c4503ffa4e99eec` |

## Results

| Check | Result |
| --- | --- |
| Cancel folder picker, choose **Select Current Folder**, show the exact path with spaces and leave the folder empty until Create | PASS · [Folder selected](exact-folder-selected.png) |
| First-run Get Godot route, missing/wrong editor feedback, official ZIP install into managed cache and visible verified editor state | PASS · [Editor ready](engine-ready.png) |
| Offline SDK acquisition failure leaves the originally empty folder empty; verified beta.62 ZIP creates the exact directory's project and opens Editor before execution | PASS · [Fresh project Editor](editor-ready.png) |
| Explicit trust, actual native Build and native Counter Run | PASS · [Counter window](native-game.png) |
| Nonempty and legacy selection, existing project reopen and active unsaved Gogo recovery | PASS · [Recovered buffer](recovered-active.png) |
| New subfolder in a parent path with spaces, beta.61 lock and immediate Editor | PASS · [New child Editor](child-editor.png) |
| Hidden file added during acquisition, replacement directory, symlink and relative path refusal, cancelled request, failed template stage on both routes, occupied new child and external file added during SDK extraction | PASS · [Native transaction log](transactions.log) |
| macOS bundle and direct executable path normalization | PASS in the compiled helper with synthetic paths on Linux |
| Original Intel Mac first-project scenario and actual bundle selection | UNTESTED · owner verifies on a subsequent candidate |
| Native Windows UI and filesystem behavior | UNTESTED · exact existing folders are declined with the new-subfolder route offered |

The transaction stages in a sibling. On POSIX, publication replaces the
empty directory entry in one rename. A private empty marker identifies the
directory during acquisition and staging. Removal of that marker is
nonrecursive, and the final POSIX rename leaves a concurrently populated
destination intact. The successful rename preserves Unix mode bits and
creates a new directory inode. Custom ACLs and other extended metadata
are outside this treatment. If another process moves the target during the
operation, an empty operation marker can remain inside the moved directory.
Windows uses the existing native no-overwrite helper to publish at a new
child path. The exact-folder route stops before staging on Windows.

## Replay

Use an unused output directory for each run. Set `engine`, `host`,
`sdk61`, `sdk62` and `editor_zip` to absolute paths and run from the
repository root. The first command verifies and compiles the Gogo host.
The second drives the actual native controls in a fresh offline profile
and uses the official archives from disk.

```sh
node --experimental-strip-types tools/bootstrap.ts "$engine" "$sdk61" \
  "$sdk61.sha256" "$host" --build-only
export GODOT_SILENCE_ROOT_WARNING=1 LIBGL_ALWAYS_SOFTWARE=1 LP_NUM_THREADS=2 OMP_THREAD_LIMIT=1
xvfb-run -a -s '-screen 0 1280x900x24' sh -c '
  openbox >/tmp/ide-project-openbox.log 2>&1 &
  sleep 0.5
  exec node --experimental-strip-types tools/prove-project-folder.ts "$@"
' sh "$engine" "$host" /tmp/ide-project-replay "$sdk61" "$sdk62" "$editor_zip"
cp docs/evidence/ide-proj-01/transaction-probe.gd.txt /tmp/ide-transactions.gd
mkdir /tmp/ide-transaction-replay
"$engine" --headless --path "$host/IDE host" --script /tmp/ide-transactions.gd -- \
  /tmp/ide-transaction-replay "$host/bootstrap" "$sdk61"
```

The transaction probe calls compiled Gogo from a disposable script. The
intentional missing template produces native copy errors before the expected
rollback assertions. For owner macOS verification, use an empty folder with
spaces in its name, choose **Select Current Folder**, verify the path and
**Create in** target, then use **Get Godot** or choose the official
`Godot.app`. Confirm the version status, create directly in the folder,
and trust Build and Run explicitly from the opened Editor.

[Combined assignment](https://github.com/papercraftgames/estragon-ide/issues/26)
