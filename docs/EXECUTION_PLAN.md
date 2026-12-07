# Execution plan

| Work | Issue | Gate |
| --- | --- | --- |
| IDE-01 | [#2](https://github.com/papercraftgames/estragon-ide/issues/2) | Released SDK, Gogo-only bootstrap, native worker and shell proof |
| IDE-02 | [#3](https://github.com/papercraftgames/estragon-ide/issues/3) | Project manager and exact version installation |
| IDE-03 | [#4](https://github.com/papercraftgames/estragon-ide/issues/4) | Gogo workspace and language services |
| IDE-04 | [#5](https://github.com/papercraftgames/estragon-ide/issues/5) | Build, run, diagnostics and Live View |
| IDE-04B | [#13](https://github.com/papercraftgames/estragon-ide/issues/13) | Consume the released SDK and verify retained native Live View |
| IDE-05 | [#6](https://github.com/papercraftgames/estragon-ide/issues/6) | Visual designer and native preview |
| IDE-06 | [#7](https://github.com/papercraftgames/estragon-ide/issues/7) | Assets, settings and export |
| IDE-07 | [#8](https://github.com/papercraftgames/estragon-ide/issues/8) | Performance and release readiness |

IDE-01 gates are dependency identity, source-only launch, target-context native
validation, trusted shell controls, rendered Counter interaction, edit and
rollback, cold regeneration and project isolation, then export and performance
evidence. Later issues require the previous owner-approved merge and a new
handoff.

IDE-02 gates are native creation and reopening, exact public or local SDK
acquisition, verified external cache, independent project locks, safe staged
install and toolchain rollback. The scoped evidence uses the one currently
published compatible ZIP and the pinned Linux engine, plus rejected
unavailable and malformed inputs. Automatic engine acquisition is queued
with IDE-06.

IDE-03 gates are the native editor workspace, document recovery and path
operations, target-version language capabilities, authored diagnostics,
and multi-file build isolation and rollback.

IDE-04 first verifies Build, Run, Restart, owned Stop and crash recovery,
save-before-build, source and artifact identity, mapped output and idle
behavior. Standalone Live View completion in [Follow-up #13](https://github.com/papercraftgames/estragon-ide/issues/13) uses the released beta.62 SDK APIs described in ADR 0005.
Before marking Live View complete, verify Counter state retention, restart
boundaries, failed-revision retention, reconnect and acknowledgement ordering
on the pinned pair.
