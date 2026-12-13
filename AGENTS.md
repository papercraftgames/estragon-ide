# AGENTS.md — Estragon IDE

Read [the product charter and roadmap (#1)](https://github.com/papercraftgames/estragon-ide/issues/1), [README](README.md), the live assigned issue, latest handoff, current main and open PRs before coding. Once created, also read docs/EXECUTION_PLAN.md, docs/WORK_STATUS.md and docs/DECISIONS.md. The live task issue contains the complete assignment.

## Product invariants

- Standalone native application built in Gogo/GGX with Estragon. Native Godot components are permitted; no HTML/Electron, secondary rendering or composition stack, or Godot fork.
- Only Gogo authoring for IDE and managed project application/code/scene sources; code-only Gogo is fine. Generated GD, launch hosts, maps/UIDs, exact toolchain locks and `gogo.config.json` are machine-managed. The supported native settings in `project.godot` and ordinary project-owned UTF-8 documents may be authored directly. Preserve the managed launcher and explicit trust boundary. Native upstream addon/dependencies and explicitly justified generated bootstrap/worker glue are not authored app sources. Media and resources are legitimate assets. No ordinary GD/TSCN editor, dual source of truth, silent legacy conversion, or duplicate compiler/reconciler.
- Independent IDE host SDK and per-project locked SDK/engine. Project worker runs under its own project context; never load user scripts into IDE host or execute merely by browsing. Explicit trust before execution; process separation is not a security sandbox.
- Use the real upstream compiler and build validation, source maps and actual native rendering. Reuse shared language/Live View services when possible. Record necessary upstream API work separately; do not silently modify the upstream repo or fake compatibility. Godot's headless editor binary may serve as importer/exporter; never make stock editor GUI a requirement.
- Proposed decisions become accepted only through proof and owner review; actual merged evidence, not roadmap claims, determines support.

## Delivery protocol

1. One open PR total, including drafts, across this repository. Check live PRs and current main before starting. Exactly one active issue; do not start successors while review remains open. Owner merges only; no auto-merge, release or external publication.
2. Record mini-plan, branch, prerequisites and acceptance in the task issue before coding. Reuse the existing task/branch and latest handoff; inspect git status and preserve unfinished work. No destructive reset/clean or force push unless explicitly authorized for this repository.
3. Work locally, use focused integration/native checks and review the complete diff. Open one non-draft review-ready PR with issue link, scope, evidence and known limitations; do not use CI as an iterative development loop. Batch fixes before follow-up pushes. No skip-CI or weakening checks.
4. Finish the assigned implementation, correct reproduced defects and use proportionate focused checks plus existing CI to establish the result. Record branch/commit, commands, environment, exact pins, evidence and genuine implementation blockers in the durable plan/status/decisions and issue handoff. Track optional manual, platform and physical-device verification separately as unrun until performed. Missing optional verification alone does not make implementation partial or block a review-ready PR. Owner review controls merge, issue disposition and any later manual checks.
5. Native Gogo/Godot production. TypeScript/Yarn only for contributor scripts/orchestration if needed; no Python, npm/npx-driven consumer setup, Bun or additional runtime language toolchain. Prefer focused real end-to-end verification over heavy unit testing.
6. Linux is the only automated application testing platform. Use the pinned engine and filtered native smoke workflow. Windows and macOS are experimental packages pending manual owner runtime verification. Restore exact dependency caches before downloading, verify restored bytes against reviewed pins, and keep release templates separate from the smoke cache.
7. Preserve upstream MIT notices and license attribution. No product licensing assumption or credential use. Never log secrets. Respect user-owned directories; use disposable proof projects, staged transactions and rollback.
8. The roadmap is not a blanket implementation assignment. The native proof began with IDE-01 (#2). The [approved product redesign (#31)](https://github.com/papercraftgames/estragon-ide/issues/31) begins with IDE-UXR-01 (#32). Its subsequent phases are queued for explicit owner handoff after predecessor acceptance. The [approved design reference](docs/design/approved-ux/README.md) is immutable reference documentation.
9. Owner-published GitHub Releases trigger packaging of the exact reviewed main tag and attachment to the existing release. Keep packaging separate from routine certification and uploads separate from read-only builds. Windows distributes unsigned executables and macOS uses built-in ad-hoc signing. Paid signing and notarization are outside the distribution scope.

The [execution plan](docs/EXECUTION_PLAN.md), [work status](docs/WORK_STATUS.md)
and [decisions](docs/DECISIONS.md) track the native proof. The
[IDE-01 evidence](docs/evidence/ide-01/README.md) records the native worker proof.
The [IDE-02 evidence](docs/evidence/ide-02/README.md) records exact installation
and project toolchain switching. The
[IDE-03 evidence](docs/evidence/ide-03/README.md) records the editor and
language services. The [IDE-04 evidence](docs/evidence/ide-04/README.md)
records the native Build and Run lifecycle and the Live View dependency.
The [IDE-05 evidence](docs/evidence/ide-05/README.md) records the Gogo
Designer and separate native 2D and 3D Preview.
The [IDE-06 evidence](docs/evidence/ide-06/README.md) records native assets,
project settings, Linux export and the portable IDE.
The [IDE-07 evidence](docs/evidence/ide-07/README.md) records Linux readiness,
repeated packaging, export coverage and measured performance.
Use the [project SDK catalog procedure](catalog/README.md#register-a-compatible-project-sdk)
for routine compatible SDK releases. Host SDK adoption has its own review.

## Source links

- [Estragon upstream AGENTS](https://github.com/papercraftgames/Estragon/blob/main/AGENTS.md)
- [Architecture](https://github.com/papercraftgames/Estragon/blob/main/docs/ARCHITECTURE.md)
- [Gogo language](https://github.com/papercraftgames/Estragon/blob/main/docs/GOGO_LANGUAGE.md)
- [Packaging](https://github.com/papercraftgames/Estragon/blob/main/docs/PACKAGING.md)
- [Editor tooling](https://github.com/papercraftgames/Estragon/blob/main/docs/EDITOR.md)
- [Godot CLI](https://docs.godotengine.org/en/stable/tutorials/editor/command_line_tutorial.html)

Upstream repo's standing permissions (including disposable checkout cleanup) do not transfer to this repository.
