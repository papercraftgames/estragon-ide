# Proposed Estragon issue · Avoid repeating static sibling work inside a dirty host

On reviewed Estragon beta.61 and Godot `4.7.stable.official.5b4e0cb0f`, use the
[authored fixture](Fixture.gogo), [child](FixtureStatus.gogo), and
[native probe](fixture-probe.gd.txt). Source, exact pins, execution and traces
are in the [comparison ledger](README.md).

Thirty single-label changes in the large declarative host produce 30 renders
and only 30 changed native properties. Even with cached row descriptions,
the runtime normalizes, preflights and reconciles 7,350 elements. Median host
computation is about 77–78 ms on the tested environments. Moving the state
into a separate host reduces that work to 30 elements. The behavior matches
the documented component-scoped contract and is actionable where one host
must retain a large, otherwise static sibling tree.

Investigate whether cached, unchanged render-call subtrees can reuse safe
owner-local normalization or validation metadata within the current single
runtime. Separate render-call cache hits from normalization, preflight,
reconciliation and actual layout costs. Keep complete validation for new
or invalidated input and preserve rejection-before-mutation.

A focused acceptance run should reduce the work on the same-host variant,
retain the existing nodes and native property semantics, and keep idle
counters at zero. Cover changed sibling lists, keys and order, spread and
binding changes, same-description mounts in two places, ownership changes,
suspend/reentry and invalid-desired-tree recovery. Record counts and elapsed
native results for each changed phase. An identity-only shortcut is
insufficient because cached descriptions may be used by more than one mount.

Existing upstream work includes [CORE-01 #195](https://github.com/papercraftgames/Estragon/issues/195),
[CORE-03 #243](https://github.com/papercraftgames/Estragon/issues/243) and
[F03 #96](https://github.com/papercraftgames/Estragon/issues/96). The current
issue search found no open item specific to repeated static-sibling
normalization after a small update. This proposal is for separate owner
disposition. PR #92 uses the pinned, documented independent-host boundary.
