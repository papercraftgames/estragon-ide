Estragon IDE · Linux x86-64 portable review build

Extract the directory and run ./estragon-ide from a graphical session.
The native runtime uses the standard Godot Linux desktop libraries and
OpenGL compatibility renderer. Node and Yarn are contributor tools.

Select Tools to download the pinned Godot 4.7 editor and matching export
templates, or provide the verified official local archives. If you already
have the official editor binary, pass its absolute path to ./estragon-ide.
The project manager lets you select the exact Estragon SDK for each project.

Application settings and verified downloads use the normal XDG data,
config and cache directories. Project files stay in their selected folders.
The licenses directory contains the Godot and Estragon notices. This is an
owner-review build. Distribution licensing is pending owner approval.

The IDE uses the upstream Estragon centered logo from commit
9513543864b05a91727d52c85ea83e12c409d999 in papercraftgames/Estragon.
Copyright (c) 2026 Resist Design. See licenses/Estragon-MIT.txt.
