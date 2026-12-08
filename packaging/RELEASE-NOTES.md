# Estragon IDE portable release

Download the archive for your host and verify it using the accompanying
SHA256SUMS and provenance.json.

- Linux x86-64 is the verified host. Extract the directory and start the IDE.
- Windows x86-64 is experimental. The portable executable and included
  Windows file helper are unsigned.
- macOS Intel and Apple Silicon are experimental. The Universal 2 app is
  ad-hoc signed and ships without notarization.

Windows and macOS runtime verification is pending. Managed project export
is available on Linux x86-64. The portable host acquires a separate pinned
Godot 4.7.0 editor and keeps each project on its selected Estragon SDK.

[Installation, checksums and per-app first launch](https://github.com/papercraftgames/estragon-ide/blob/main/docs/RELEASE.md)
