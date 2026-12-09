# Estragon IDE — HTML/CSS interface study

Design proposal for the native Gogo/GGX IDE after beta.5. This is not an Electron or browser implementation of Estragon, and it does not install or run Godot. All project names, paths, toolchain resolutions, progress and task results are sample data. Buttons navigate the concept, simulate the sample setup and Counter, show the native-dialog boundary, or identify where an actual native action belongs. No real file/network or build operations occur. The browser stores demo preference settings locally where localStorage is available.

## Review

Open `index.html` (or the self-contained `Estragon-IDE-Mockups.html` supplied separately). Use the review bar above the mock application to select one of 13 views and toggle light/dark. The review bar is not part of the proposed native product. Preferences includes General, Appearance, Toolchains, Paths, Keyboard and Updates. Project settings includes General, Toolchain and Input. The screenshots in `previews/` are actual Chromium renders of this HTML/CSS; they are not generated pictures of interfaces.

## Design system

- Genuine original angular tree and outlined Estragon wordmark, black or white variant. No redrawing. The main application theme is independent of the framework's own default theme and of the user's game or app.
- Neutral white/gray/black palette, square corners, one thin separator system, typography and spacing rather than cards. Dark mode reverses tonal roles. Syntax and diagnostic semantics use restrained colors.
- System sans-serif and monospace for UI and code; the authentic outlined logo supplies brand typography. The repository's LondonTwo font was identified but its standalone font license/embedding rights were not independently confirmed, so it is not embedded or redistributed.
- Primary flow: resume or open -> workspace; new project -> name/location/template -> automatic compatible version resolution, verification and acquisition -> workspace. Advanced options remain optional. Existing pinned projects do not silently upgrade. Setup and startup only show real progress in a native implementation, never artificial wait time. Export templates acquired on demand.
- Native OS file/folder dialogs for the real app; the HTML prototype intentionally does not draw a fake file browser or access user files. Exact version pins, verification, offline cache and platform limitations remain visible in advanced settings. Example versions are based on the reviewed beta.5-era toolchains, not a live latest-version claim.
- Workspace persistence is proposed behavior, including last project, open documents, positions, layout and drafts. The browser demonstration only persists selected mock settings and panel visibility, not real documents. The designer canvas is an HTML/SVG illustration of the repository's native examples; not a Godot renderer. Project exports remain Linux-only in the documented current implementation. The real IDE must stay native Gogo/GGX.

## Asset provenance

Estragon upstream `Assets/Estragon Horizontal Logo Black.svg`, Git blob `ad20e6752f97cb7f1c8bece895f38a1e6f7c9345`; and `Assets/Estragon Horizontal Logo White.svg`, Git blob `3f854671e58e84e47a48ae6be08b2732a44dfafe`. Both asset byte hashes matched the current repository tree. Source: https://github.com/papercraftgames/Estragon/tree/main/Assets . See the upstream MIT notice in `assets/LICENSE.txt`. Code samples are from https://github.com/papercraftgames/estragon-ide/tree/main/{counter,design2d,design3d}/src/ (Counter.gogo, Design2D.gogo, Design3D.gogo). No generated imagery or font files are included.

## Verification and limitations

Rendered all 13 views in Chromium at 1440x900; inspected full-size welcome, new project, dark code workspace, 2D designer and screen overview; repaired clipped primary action and export radio sizing. Checked all views at 1024x768 and 390x844 for document horizontal overflow, with local scrolling intentionally retained in code and tables. Tested create-flow navigation, name/path update, sample setup, editor, Run/Increment/Reset, dark mode, Preferences navigation; no script errors in the checks. The browser sandbox blocked file URLs, so validation loaded the self-contained HTML via Playwright set_content. Actual macOS/Windows/Godot functionality and accessibility certification are not claimed. No repository changes or Codex assignment made.
