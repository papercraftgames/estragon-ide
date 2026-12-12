# PR #93 focused review

[Assignment #89](https://github.com/papercraftgames/estragon-ide/issues/89) ·
[Existing PR #93](https://github.com/papercraftgames/estragon-ide/pull/93) ·
[Semantic requirements #72](https://github.com/papercraftgames/estragon-ide/issues/72)

Branch `ide-batch-02-professional-tools`, review baseline
`440bab34b4d646586318496e0132cc4a90d784ab`, merged main
`ba2f10fbb37e9ba8aaeb50a0fb9e58c5c5cd46a2`. Keymap implementation
`19fd182f6e1d943f53da9cc2f62f3284f23bba01`.

## Shortcut defaults

**PASS · Native Cocoa replay.** F2 opens Rename Symbol and focuses the
identifier field. Shift+F12 finds the Counter handler and its actual
GGX usage. Both chords pass the shared registry and native UI action checks.
Existing platform overrides on both chords take precedence, and removing
an override returns the available default. The replay also verified a
custom Rename Symbol chord and an explicit unbind for Find Usages.
[Native keyboard replay](shortcuts-cocoa.log)

**PASS · Locked worker replay.** Beta.61 and beta.62 continued to serve
completion and report semantic capability unavailable. Beta.63 kept
verified cross-file/GGX references, local and parameter rename, exact
Unicode/CRLF coordinates and collision and read-only refusals.
[Exact SDK worker results](worker-locks-cocoa.log)

**PASS · Warm native completion.** All five warm trials per fixture
accepted the completion and met the 200 ms target from key to draw. The
one-file Counter measured 135 ms median and 152 ms maximum. The 31-file
fixture measured 173 ms median and 185 ms maximum. Single cold trials took
3.81 s and 3.69 s and leave the existing cold completion limit open.
[Native completion replay](completion-cocoa.log)

## Managed application closure

The bounded source tree and language mirror cover managed Gogo, including
unopened sources and dirty drafts. The mirror runs with synthetic project
settings. The managed launcher assigns the compiled entry script to one
native root. Trusted build preparation audits the locked addon and refuses
plugins and autoloads, while allowing managed settings. Ordinary read-only
GDScript is outside the managed source tree. The SDK's ability to accept
read-only scripts can supply metadata when those scripts are known, but
does not establish how they can be called. The asset inventory records safe
paths, types, hashes and import metadata. It does not establish serialized
property or scene connection identities. External resources, unknown files
and unknown dependency paths would have to be excluded or accounted for.

Even the restrictive disk case fails to establish closure. The native
repro uses one authored Counter, the standard managed project settings and
launcher, the exact locked addon, and no external, serialized or ordinary
GDScript caller. A Gogo function creates a native Animation in memory and
constructs its property path from strings. The binder has all authored
source. With open-world scope the SDK refuses the rename. With closed-world
scope deliberately asserted in the proof, it returns five edits and leaves
the animation path unchanged. Both versions compile. The original animation
updates `count` to 7. After the proposed rename, it leaves `counter_value` at
0. A project boundary declaration, a file fingerprint and a complete set of
static dependency paths would all miss this caller.
[Released SDK v1 contract](https://github.com/papercraftgames/Estragon/blob/v0.1.0-beta.63/docs/SOURCE_QUERIES.md) ·
[Native blocker output](closed-world.log)

**BLOCKED · #72 member, bindable, handler and alias rename.** Keep
`closed_world=false`. The editor still reports verified references and
the SDK's incompleteness reason. The earlier local and parameter preview,
apply, conflict, grouped revert, recovery, Counter execution and old-pin
fallback results remain in the [beta.63 ledger](../beta63/README.md).
The animation establishes a blocker for the general managed application
scope even when that application happens to have no resource files.
The member-rename acceptance cases in #72 remain open; moves and extraction
stay proposed.

For owner disposition, the smallest useful next contract is a separately
reviewed SDK capability that can attest a bounded application profile.
Start by rejecting native member-name indirection outside compiler-known
static references, including animation paths. Reject arbitrary resource
loads, scene connections, serialized names and ordinary read-only scripts
until the profile can account for them. Require the compiler to reject
unknown calls in the profile and to return an explicit refusal for each
unsupported dependency or calling mechanism. On the IDE side, compare a
strict managed configuration and launcher, attest the bounded disk
inventory and dirty overlays, and include the profile evidence in the
snapshot and apply guard. Reuse SDK symbol binding and the existing draft
transaction. Add the animation case as a negative proof alongside plain
Counter and a statically proven cross-file rename. An inventory-only
contract would still fail this counterexample.

## Replay

Intel macOS 26.7.3 (25G342), Godot
`4.7.stable.official.5b4e0cb0f` with executable SHA-256
`445c6f95030e2ca767dd921be1e91bd99e50c3703f91d22a22cd31216c93a80f`.
The beta.63 release ZIP SHA-256 is
`3a950676949e0e5050657ba801393eff0ced1d628fa382dba389f8a96765ce22`.
The native Cocoa workbench used Forward+. The animation proof used the
pinned headless native runtime. Prior SDK provenance is in the
[beta.63 ledger](../beta63/README.md).
The pinned compiler [validated 54 host sources](host-build-cocoa.log).
Local Linux GUI replay remains untested. Docker Desktop's local engine
socket was unavailable. The PR uses the existing Linux bootstrap check.

Use a physical disposable directory `$scratch` and its `closure-counter`
child. Extract the verified archive into the child. Use the managed
`bootstrap/project.godot.in` and `bootstrap/gogo.config.json` as the fixture's
`project.godot` and `gogo.config.json`. Copy the driver and construct the
Counter from the repository root.

```sh
proof="$scratch/closure-counter"
evidence=docs/evidence/ide-batch-02/focused-review
mkdir -p "$proof/src"
cp counter/src/Counter.gogo "$proof/src/Counter.gogo"
cat "$evidence/animation-caller.gogo.txt" >> "$proof/src/Counter.gogo"
cp "$evidence/closed-world.gd.txt" "$scratch/closed-world.gd"
export BATCH2_CLOSURE_PROOF="$proof"
"$engine" --headless --path "$proof" --script "$scratch/closed-world.gd" -- query
"$engine" --headless --path "$proof" --script "$stage/bootstrap/build-worker.gd" \
  -- src/Counter.gogo "$scratch/original.json"
"$engine" --headless --path "$proof" --script "$scratch/closed-world.gd" -- original
cp "$scratch/Counter.renamed.txt" "$proof/src/Counter.gogo"
"$engine" --headless --path "$proof" --script "$stage/bootstrap/build-worker.gd" \
  -- src/Counter.gogo "$scratch/renamed.json"
"$engine" --headless --path "$proof" --script "$scratch/closed-world.gd" -- renamed
```

The refactor shortcut replay uses the existing
[native workbench driver](../beta63/native.gd.txt) with
`BATCH63_MODE=refactor-shortcuts`. Prepare the host and disposable
app-data profile using the [beta.63 replay commands](../beta63/README.md)
and pass the pinned engine and bootstrap path after `--`. Completion
uses a separate fresh profile and `BATCH63_MODE=completion`.

The existing source-worker replay uses Node 24.16.0 and the same pinned
engine. The beta.61 and beta.62 cached ZIP hashes were
`5faea000da4c10a7f1fbdb35758ec4a2beacc92dde1a9a6652669a6f47bd3fb3` and
`af3b7ea9b2cf4311833a18bb29125212a0e02d8af7beff9f1d8599b5cc995353`.
Copy `bootstrap/language-worker.gd.txt` to `$scratch/language-worker.gd`.

```sh
node --experimental-strip-types tools/prove-source-queries.ts "$engine" \
  "$scratch/language-worker.gd" "$scratch/worker-lock-replay" "$sdk61" "$sdk62" "$sdk63"
```
