# Estragon IDE

A standalone, native IDE for creating Godot games and applications with [Estragon](https://github.com/papercraftgames/Estragon).

**Built with Estragon, for Estragon.**

## Product direction

Gogo is the only authored application/component/code format. GGX composes native Godot Nodes; Godot handles execution, rendering, physics, asset import and export. Generated native scripts, launch artifacts and Godot configuration are implementation details. No authored TSCN or ordinary GDScript editor, no alternate scene model, no required traditional Godot editor window.

The IDE will provide project creation, automatic exact-version Estragon installation, per-project engine/SDK selection, Gogo code and visual editing, real preview, build/run and export. The IDE's own Estragon version is independent of the project's version.

## Status

**Planning / architecture proof pending.** This repository contains planning documents, not a working IDE. Features above are goals, not shipped capabilities.

- [Product charter and master roadmap](https://github.com/papercraftgames/estragon-ide/issues/1)
- [Contributor workflow](AGENTS.md)

| Work ID | Issue | Initial state |
| --- | --- | --- |
| IDE-01 | [#2 — Standalone Gogo-only bootstrap, worker and self-hosted shell](https://github.com/papercraftgames/estragon-ide/issues/2) | Ready |
| IDE-02 | [#3 — Project manager and versioned installation](https://github.com/papercraftgames/estragon-ide/issues/3) | Queued |
| IDE-03 | [#4 — Gogo workspace and language tooling](https://github.com/papercraftgames/estragon-ide/issues/4) | Queued |
| IDE-04 | [#5 — Build/run/debug output and Live View](https://github.com/papercraftgames/estragon-ide/issues/5) | Queued |
| IDE-05 | [#6 — Visual designer, inspector and 2D/3D preview](https://github.com/papercraftgames/estragon-ide/issues/6) | Queued |
| IDE-06 | [#7 — Assets, settings, export and desktop build](https://github.com/papercraftgames/estragon-ide/issues/7) | Queued |
| IDE-07 | [#8 — Performance and release readiness](https://github.com/papercraftgames/estragon-ide/issues/8) | Queued |

The live issue/PR and merged evidence supersede this initial snapshot. Implementation starts with IDE-01.

See [Estragon documentation](https://estragon.papercraft.games/docs/) and [upstream releases](https://github.com/papercraftgames/Estragon/releases). Licensing and distribution policy for this IDE are pending owner approval; preserve upstream license notices.
