Estragon IDE portable packages

Linux x86-64: extract the complete directory and start ./estragon-ide
or Estragon-IDE.x86_64 from a graphical session.
Windows x86-64 (experimental): extract the complete ZIP and start
Estragon-IDE.exe beside its PCK and bootstrap directory.
macOS Intel and Apple Silicon (experimental): open Estragon-IDE.app.
The macOS worker files and licenses are inside the app's Resources.

Verify the archive using the release SHA256SUMS and consult the release
guide for per-app approval on Windows and macOS. The unsigned Windows
and ad-hoc macOS builds can be restricted by local policy.

Use Project Tools to install the pinned matching official Godot 4.7.0
editor. Managed Linux project export also requires the matching Godot
templates. Project SDKs remain independently locked. Node and Yarn
are contributor tools.

Godot and Estragon notices are provided in the licenses directory.
The IDE uses the upstream Estragon centered logo from commit
9513543864b05a91727d52c85ea83e12c409d999 in papercraftgames/Estragon.
Copyright (c) 2026 Resist Design. See licenses/Estragon-MIT.txt.

The native application icon uses the Tree from that artwork. Linux
includes icons/estragon-tree.png for user-managed desktop integration.
