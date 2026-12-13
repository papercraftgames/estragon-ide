# Estragon beta.67 adoption

[Issue #108](https://github.com/papercraftgames/estragon-ide/issues/108)
uses branch `ide-sdk-108` from owner-merged PR #107 at
`0471b56cf16e54b9e526d715fa6445a5286da490`.

## Release provenance

The released tag and upstream merge resolve to
`6cfa7ea749e6975dfc2d4fcaed34b62b6911756e`. Both upstream release workflows
succeeded for that commit.
[Release](https://github.com/papercraftgames/Estragon/releases/tag/v0.1.0-beta.67) ·
[Upstream merge](https://github.com/papercraftgames/Estragon/pull/307) ·
[Standalone ZIP workflow](https://github.com/papercraftgames/Estragon/actions/runs/49032672298) ·
[npm release workflow](https://github.com/papercraftgames/Estragon/actions/runs/49032672251)

| Reviewed artifact | SHA-256 |
| --- | --- |
| Standalone addon ZIP | `a305dc69188cb511cda75a25bff4075418f9545941c17e7f4b30dda6bf97e956` |
| Published checksum file | `9321031bac930af68f81b0c49a8e9c7a7d2e86d8d0e4f705f6c38cf6e6cd6d0e` |
| Scoped npm tarball | `a132c73d81f76f7443170905287ebc8a9637011640fd5362193cb53c1e34f567` |

Verified downloaded bytes against both GitHub asset digests and the
published ZIP checksum. The npm tarball matched the registry SHA-512
integrity. A disposable scripts-disabled install and `npm audit signatures`
verified its registry signature and provenance attestation. The
attestation names the scoped package, release tag, npm release workflow
and the same merge commit. The extracted addon files matched across
channels. The standalone addon root includes its README and the same
MIT notice as the npm package.

Catalog revision 8 adds beta.67 as the reviewed recommendation. The
independent IDE host uses the same verified archive. The catalog still
recognizes all beta.61–.66 pairs. Existing projects select their exact
locked pair through the existing tools flow. Godot stays on
`4.7.stable.official.5b4e0cb0f`. The Linux x86-64 editor SHA-256 is
`f85bbc6b15e22416c7d797cd60b63286dd67b9cb13498847056c18520ae55a75`.
The review retains the exact template pin and macOS Vulkan Mobile
host. Project renderer choice stays under the existing project settings.

## Observable component IDs

The first beta.67 host build reported a collision in Welcome. The
`filter` ID now generates `filter_changed`, which Welcome already
used as the name of its text handler. Welcome connects the LineEdit's
existing `text_changed` signal to `update_project_filter`.

The IDE uses the released compiler, source-only completion service and
native runtime from each project's lock. A render expression like
`<Anim target={self.cube} />` observes the native node identity. The
consumer accepts null before the ID is published and when the node is
absent. Changes to ID declarations or generated change signals affect
the retained Live View contract and require a validated Build and Restart.
[Upstream ID contract](https://github.com/papercraftgames/Estragon/blob/v0.1.0-beta.67/docs/COMPONENT_IDS.md)

The disposable Run fixture uses the released
[Anim](https://github.com/papercraftgames/Estragon/blob/v0.1.0-beta.67/examples/core_reactivity/Anim.gogo)
unchanged. It adapts the released
[AnimatedTarget](https://github.com/papercraftgames/Estragon/blob/v0.1.0-beta.67/examples/core_reactivity/AnimatedTarget.gogo)
to the managed entry and addon path. The fixture changes a bindable
light property and observes the native ID, node and tween identities
and the mesh's vertical travel. It leaves target assignment to the
ordinary GGX expression.

## Native verification

Linux x86-64 used the exact official Godot editor with Xvfb, Openbox,
Mesa llvmpipe and a disposable ALSA null output. The post-fix build
validated all 68 host sources. The unchanged bootstrap wrapper reached
its 120-second limit in the local VM, so the local replay used the same
native build worker directly in the staged host. The standalone IDE
drew Welcome, created a Counter with the recommended beta.67 lock and
created another Counter explicitly on beta.66. The latter's native
CodeEdit completed its authored `count` member using the beta.66 worker.

In this historical replay, Change versions built the older Counter against
beta.67 before publishing its updated lock.
[#120 supersedes that installation policy](../ide-toolchain-120/README.md). The editor and remaining project
settings matched the prior lock. The unrelated Counter lock was
byte-identical after the upgrade.

In the upgraded workspace, the native popup offered `cube` and
`cube_changed` with their respective member and signal kinds. The
invalid Vector3 target reached Problems at `src/Counter.gogo:11:22`
through column 35 as an expected `Node3D` and actual `Vector3` error.
The valid source built and launched through the IDE's owned Run flow.
Anim initially held null, received the actual MeshInstance3D, and
retained both its instance and its running Tween when the unrelated
light change committed. The native mesh traveled 0.74997 units in Y.

The focused `tools/prove-language.ts` checks passed on Linux for beta.66
and .67. They cover ordinary aliases, GGX properties and signals,
inferred and explicit native members, UTF-32 authored definition
coordinates, and the new beta.67 typed `cube` and `cube_changed` options.
The beta.67 probe also passed on the Intel macOS editor. This was a
standalone worker check. The macOS and Windows packaged runtimes and
physical audio were unrun.

```sh
corepack yarn@1.22.22 node --experimental-strip-types tools/bootstrap.ts \
  "$editor" "$sdk_zip" "$sdk_checksum" "$stage" --build-only

"$editor" --headless --path "$stage/IDE host" \
  --script "$stage/bootstrap/build-worker.gd" -- src/Workspace.gogo "$receipt"

corepack yarn@1.22.22 node --experimental-strip-types tools/prove-language.ts \
  "$editor" "$stage/bootstrap" "$new_language_fixture" "$sdk_zip" "0.1.0-beta.67"
```

Local probe code and receipts are in `/private/tmp/estragon108`.
