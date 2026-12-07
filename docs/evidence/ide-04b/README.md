# IDE-04B standalone Live View evidence

The native proof used Debian 12 Linux x86-64 in Docker Desktop, Xvfb at
1280×900×24, Openbox and Mesa llvmpipe, with Node 24.22.2 and Yarn 1.22.22.
The Godot executable reported `4.7.stable.official.5b4e0cb0f` and matched
SHA-256 `f85bbc6b15e22416c7d797cd60b63286dd67b9cb13498847056c18520ae55a75`.

The project ZIP came from owner-published tag `v0.1.0-beta.62` at
`a3279f9bd2d8578939830414bacdae31e9eeca56`. The 920,196-byte archive
matched its published checksum and reviewed SHA-256
`af3b7ea9b2cf4311833a18bb29125212a0e02d8af7beff9f1d8599b5cc995353`.
The independent host used `v0.1.0-beta.61` and ZIP SHA-256
`5faea000da4c10a7f1fbdb35758ec4a2beacc92dde1a9a6652669a6f47bd3fb3`.
The native capability probe and both connected peers reported protocol 1,
local debug support, 262,144 message bytes and 4,194,304 artifact bytes.
[Published project SDK](https://github.com/papercraftgames/Estragon/releases/tag/v0.1.0-beta.62) ·
[Released SDK API](https://github.com/papercraftgames/Estragon/blob/v0.1.0-beta.62/docs/LIVE_VIEW_SDK.md)

## Commands

Use disposable output directories with the pinned executable and both verified
ZIPs. The legacy harness opens only its own projects. Give each graphics proof
its own Xvfb display.

```sh
engine=/old/Godot_v4.7-stable_linux.x86_64
host_zip=/old/estragon-0.1.0-beta.61.zip
project_zip=/proof/estragon-0.1.0-beta.62.zip
corepack yarn@1.22.22 node --experimental-strip-types tools/bootstrap.ts \
  "$engine" "$host_zip" "$host_zip.sha256" /proof/accept --build-only

native() {
  LIBGL_ALWAYS_SOFTWARE=1 LP_NUM_THREADS=2 xvfb-run -a -s '-screen 0 1280x900x24' bash -c '
    openbox >/tmp/estragon-ide-04b-openbox.log 2>&1 &
    exec corepack yarn@1.22.22 node --experimental-strip-types "$@"
  ' bash "$@"
}
native tools/prove.ts "$engine" /proof/legacy
native tools/prove-live.ts "$engine" /proof/accept "$project_zip" \
  --isolation '/proof/legacy/Network Counter'
native tools/prove-live.ts "$engine" /proof/negative "$project_zip" --stale-probe
corepack yarn@1.22.22 node --experimental-strip-types tools/prove-language.ts \
  "$engine" /proof/accept/bootstrap /proof/language61
corepack yarn@1.22.22 node --experimental-strip-types tools/prove-language.ts \
  "$engine" /proof/accept/bootstrap /proof/language62 "$project_zip" 0.1.0-beta.62
```

Bootstrap each IDE directory before using its harness. The isolation arm runs
the legacy output in a separate headless game and compares its generated
artifact after the IDE closes the live session. The main harness instruments
only the disposable authored Counter so it can report native identities. The
negative harness changes its own generated game adapter to inject a wrong-token
and older ACK before the genuine SDK acknowledgement. Use a fresh disposable
bootstrap for that arm.

## Timings

In this Xvfb run, the title save reached the first draw in 3,180 ms and
the SDK-backed acknowledgement in 3,280 ms. The runtime reported 5.416 ms from
commit to draw. The IDE's initial window appeared in 4,930 ms. The idle sample
measured 4.39% of one core and 235,836 KiB RSS. These are single observations
from a virtualized software-rendering environment.

## Limits

The runtime only supports the reviewed project SDK and pinned Linux engine.
The development session uses explicit opt-in for the next Run and has no
native Debugger UI. Build diagnostics remain mapped to authored Gogo.
Runtime frames from detached native fragments can appear as unmapped output.
The IDE owns its Godot PIDs. Native project code runs with the user’s permissions.

## Results

| Check | Result |
| --- | --- |
| Exact beta.62 selection and install, independent beta.61 host, disabled stock plugin | PASS · [Installed lock](installed.png) |
| Native Counter title changes with count 1 and the same game, root, title and button IDs | PASS · [Before](before.png) · [After](after.png) · [SDK ACK and IDs](retained.json) |
| Invalid source maps to Gogo and retains the previous output; repair and revert work | PASS · [Mapped rejection](invalid.png) · [Native lifecycle](native-lifecycle.log) |
| Native preflight rejects without changing the accepted view or generated files | PASS · [Preflight rejection](preflight-rejected.png) |
| Rapid saves coalesce; an external conflict preserves the draft, disk and accepted game | PASS · [Conflict](conflict.png) |
| Incompatible edit requires Restart and the new game runs the fresh behavior | PASS · [Restart required](restart-required.png) |
| Game/worker crash, Stop, IDE close and unrelated project isolation | PASS · [Native lifecycle](native-lifecycle.log) |
| Wrong-token and older SDK ACKs ignored | PASS · [Instrumented adapter probe](negative-acks.log) |
| Existing beta.61 ordinary Build/Run and exact project isolation | PASS · [Legacy regression](beta61.log) |
| Target language completion, import and definition on beta.61 and beta.62 | PASS · [Language probes](language.log) |
| Host idle startup, CPU and RSS | MEASURED · [Xvfb sample](idle.json) |
| Full timeout thresholds, a forced external edit specifically after staging, forced IDE crash during publication, and other engines or platforms | UNTESTED |
