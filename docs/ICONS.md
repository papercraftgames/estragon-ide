# Estragon Tree icon source

The Tree path is copied verbatim from the centered Estragon logo at upstream
revision `a3279f9bd2d8578939830414bacdae31e9eeca56` (Git blob
`6e1413853158ef451e39f62f3a13b625a35b1533`). The original Vectorcraft document
at the same revision has blob `b34e1505cbde60b4c48ba559da035c434071e700`.
The existing IDE logo renders the same black Tree on white. The application
icon retains that palette and shape with a rounded white backing for contrast
in dark and light desktop shells and transparent corners. The original logo
continues to appear in the project manager.
[Centered SVG](https://github.com/papercraftgames/Estragon/blob/a3279f9bd2d8578939830414bacdae31e9eeca56/Assets/Estragon%20Centered%20Logo.svg) ·
[Vectorcraft original](https://github.com/papercraftgames/Estragon/blob/a3279f9bd2d8578939830414bacdae31e9eeca56/Assets/Estragon%20Logo.vectorcraft) ·
[Existing IDE logo](../shell/assets/estragon-logo.png)

Copyright (c) 2026 Resist Design. Portable archives carry the upstream MIT
notice at `licenses/Estragon-MIT.txt` in their native package layout.
[Upstream license](https://github.com/papercraftgames/Estragon/blob/a3279f9bd2d8578939830414bacdae31e9eeca56/LICENSE)

## Regenerate

Run from a writable checkout with Node 24.22.2 and ImageMagick 6.9.11-60
(Debian 12 package `8:6.9.11.60+dfsg-1.6+deb12u15` with librsvg
`2.54.7+dfsg-1~deb12u1` and libpng `1.6.39-2+deb12u6`).

```sh
node --experimental-strip-types tools/generate-icons.ts
```

The SVG is canonical. The generator rasterizes it with transparency, emits
the nine PNG sizes, writes five BGRA DIB frames and a compressed 256 px frame
into the ICO, and builds native-size and explicit Retina ICNS records
through 1024 px from the same PNGs. The native host
uses the 256 px PNG. The existing Linux packager reads the committed assets
directly. [Visual and package verification](evidence/ide-brand-01/README.md)
