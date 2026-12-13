import { createHash, randomUUID } from "node:crypto";
import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { basename, dirname, isAbsolute, join } from "node:path";
import { engineHash, sdkHash } from "./dist-pins.ts";

const [engineInput, hostInput, bootstrapInput, projectInput, outputInput, mode, ...extra] = process.argv.slice(2);
if (extra.length || (mode !== undefined && mode !== "--baseline") ||
    ![engineInput, hostInput, bootstrapInput, projectInput, outputInput].every(path => path && isAbsolute(path))) {
  throw Error("Usage: prove-header.ts ENGINE HOST BOOTSTRAP MANAGED_PROJECT NEW_OUTPUT [--baseline]");
}
const [engine, originalHost, bootstrap, originalProject] = [engineInput, hostInput, bootstrapInput, projectInput].map(path => realpathSync(path));
const output = join(realpathSync(dirname(outputInput)), basename(outputInput));
const hash = process.platform === "darwin"
  ? "445c6f95030e2ca767dd921be1e91bd99e50c3703f91d22a22cd31216c93a80f"
  : engineHash;
for (const [file, pin] of [[engine, hash], [join(bootstrap, "estragon.zip"), sdkHash]]) {
  if (createHash("sha256").update(readFileSync(file)).digest("hex") !== pin) throw Error("Unreviewed proof input " + file);
}
mkdirSync(output);
const host = join(output, "host");
const project = join(output, "project");
cpSync(originalHost, host, { recursive: true });
cpSync(originalProject, project, { recursive: true });
const hostConfig = join(host, "project.godot");
const profile = "Estragon Header Proof " + randomUUID();
writeFileSync(hostConfig, readFileSync(hostConfig, "utf8").replace(/^config\/name=.*$/m, 'config/name="' + profile + '"'));

const replay = join(output, "replay.gd");
writeFileSync(replay, String.raw`extends SceneTree

var app
var data: Dictionary
var failures := 0
var first := {}
var start := Time.get_ticks_usec()
var display_scale := 1.0

func _initialize() -> void:
    run.call_deferred()

func check(label: String, valid: bool) -> void:
    print("PASS " if valid else "FAIL ", label)
    if not valid:
        failures += 1

func until(test: Callable) -> bool:
    var end := Time.get_ticks_msec() + 24000
    while Time.get_ticks_msec() < end:
        if test.call():
            return true
        await process_frame
    return false

func surface() -> Dictionary:
    var holder: Control = app.header.get_child(app.header_brand.get_index() + 1)
    var rule: Control = holder if holder is VSeparator else holder.get_child(0)
    var title: Label = app.header.get_child(holder.get_index() + 1)
    return {"rule": rule, "title": title}

func geometry(event: String) -> Dictionary:
    var mark: Rect2 = app.header_wordmark.get_global_rect()
    var label: Label = app.header_suffix
    var font := label.get_theme_font("font")
    var fs := label.get_theme_font_size("font_size")
    var descent := font.get_descent(fs)
    var fit := minf(mark.size.x / 348.578, mark.size.y / 122.346)
    var target := mark.position.y + (mark.size.y - 122.346 * fit) / 2.0 + 108.9 * fit
    var baseline := label.get_global_rect().end.y - descent
    var rule: Control = surface().rule
    var title: Label = surface().title
    var left: float = rule.get_global_rect().position.x - app.header_brand.get_global_rect().end.x
    var right: float = title.get_global_rect().position.x - rule.get_global_rect().end.x
    var current := {"event": event, "theme": app.session.values.theme, "layout": str(root.get_visible_rect().size),
        "pixels": str(root.get_texture().get_size()), "scale": root.content_scale_factor, "narrow": app.workbench_narrow,
        "mark": str(mark), "suffix": str(label.get_global_rect()), "font_size": fs,
        "descent": descent, "effective_inset": mark.end.y - label.get_global_rect().end.y, "expected": target,
        "baseline": baseline, "delta": baseline - target, "left_gap": left, "right_gap": right,
        "header": str(app.header.get_global_rect()), "title": str(title.get_global_rect()), "elapsed_us": Time.get_ticks_usec() - start}
    print(JSON.stringify(current))
    return current

func screenshot(event: String) -> void:
    var image := root.get_texture().get_image()
    var bottom: float = app.header_inset.get_global_rect().end.y + 2.0
    var pixels := ceili(float(image.get_height()) * bottom / root.get_visible_rect().size.y)
    image.get_region(Rect2i(0, 0, image.get_width(), mini(image.get_height(), pixels))).save_png(
        str(data.output).path_join(str(data.name) + "-" + event + ".png"))

func drawn() -> void:
    if first.is_empty() and not app.startup and app.editing and app.header_wordmark != null and app.header_wordmark.is_visible_in_tree():
        first = geometry("first")
        screenshot("first")

func settle() -> void:
    await process_frame
    await process_frame
    RenderingServer.force_draw()
    await process_frame

func aligned(row: Dictionary) -> bool:
    return absf(row.delta) <= 0.51

func stable(a: Dictionary, b: Dictionary) -> bool:
    return a.mark == b.mark and a.suffix == b.suffix and a.header == b.header and a.title == b.title

func spacing(row: Dictionary) -> bool:
    return is_equal_approx(row.left_gap, row.right_gap) and row.left_gap == (16.0 if row.narrow else 24.0)

func save_seed() -> void:
    var cache := ProjectSettings.globalize_path("user://preferences.json")
    DirAccess.make_dir_recursive_absolute(cache.get_base_dir())
    var prefs := FileAccess.open(cache, FileAccess.WRITE)
    var area := DisplayServer.screen_get_usable_rect(root.current_screen)
    var origin := area.position + Vector2i(24, 45)
    var zoom: float = data.get("zoom", 1.0)
    var narrow := zoom > 1.0
    var width := int((540 if narrow else 960) * display_scale * zoom)
    var height := int((515 if narrow else 630) * display_scale * zoom)
    prefs.store_string(JSON.stringify({"schema": 1, "theme": data.theme, "ui_size": 18 if narrow else 14, "offline": true,
        "reopen_project": not data.welcome, "last_project": data.project, "engine_paths": {data.engine_hash: OS.get_cmdline_user_args()[1]},
        "scale_mode": "manual", "zoom": zoom, "desktop": {"normal": [origin.x, origin.y, width, height], "display_scale": display_scale}}))
    prefs.close()

func run() -> void:
    data = JSON.parse_string(OS.get_environment("ESTRAGON_HEADER_CASE"))
    display_scale = DisplayServer.screen_get_max_scale() if OS.get_name() == "macOS" else 1.0
    if data.seed:
        save_seed()
    app = load("res://src/generated/launch.tscn").instantiate()
    if data.baseline:
        app.render_complete.connect(trace_mount, CONNECT_ONE_SHOT)
    RenderingServer.frame_post_draw.connect(drawn)
    root.add_child(app)
    if data.welcome:
        if not await until(func(): return not app.startup and app.client != null):
            printerr("Welcome startup timed out. ", app.status)
            quit(1)
            return
        check("Welcome brand fallback and divider visibility", not app.header_wordmark.is_visible_in_tree() and not surface().rule.is_visible_in_tree())
        app.request_open(data.project)
    if not await until(func(): return not first.is_empty()):
        printerr("The first workspace frame timed out. ", app.status)
        quit(1)
        return
    check("first frame used the saved " + str(data.theme) + " appearance", first.theme == data.theme)
    await settle()
    var later := geometry("settled")
    check("first and settled geometry match", stable(first, later))
    if data.baseline:
        await change_theme("Dark" if data.theme == "Light" else "Light")
        var toggled := geometry("toggled")
        screenshot("toggled")
        check("baseline divider measured", first.left_gap == 8 and first.right_gap == 8)
        print("BASELINE first_delta=", first.delta, " toggled_delta=", toggled.delta)
    else:
        check("first workspace baseline and local divider gaps", aligned(first) and spacing(first))
        check("expected scale and narrow mode", is_equal_approx(first.scale, display_scale * float(data.get("zoom", 1.0)))
            and first.narrow == data.has("zoom"))
        if data.has("next"):
            await change_theme(data.next)
            var toggled := geometry("toggled")
            check("palette change preserves geometry", stable(first, toggled) and aligned(toggled) and spacing(toggled))
        if data.welcome:
            var original := root.size
            root.size = Vector2i(int(540 * display_scale), original.y)
            check("window resize enters the narrow workspace", await until(func(): return app.workbench_narrow))
            await settle()
            var resized := geometry("resized")
            check("native resize realigns the mark and adapts both gaps", aligned(resized) and spacing(resized))
            root.size = original
            check("window resize returns to the normal workspace", await until(func(): return not app.workbench_narrow))
            await settle()
            check("normal geometry returns after resizing", stable(first, geometry("restored_size")))
            await app.open_secondary("preferences")
            await settle()
            check("Preferences keeps brand and hides divider and title", app.header_wordmark.is_visible_in_tree()
                and not surface().rule.is_visible_in_tree() and not surface().title.is_visible_in_tree())
            app.return_secondary()
            await settle()
            check("return from Preferences restores header", app.editing and surface().rule.is_visible_in_tree()
                and aligned(geometry("returned")))
            app.show_welcome()
            await settle()
            check("return to Welcome restores text brand", not app.header_wordmark.is_visible_in_tree() and not surface().rule.is_visible_in_tree())
        if first.narrow:
            app.project_name = "A very long workspace name ".repeat(10)
            await settle()
            var title: Label = surface().title
            check("narrow title ellipsizes while all header buttons fit", title.text_overrun_behavior == TextServer.OVERRUN_TRIM_ELLIPSIS
                and title.get_theme_font("font").get_string_size(title.text, HORIZONTAL_ALIGNMENT_LEFT, -1, title.get_theme_font_size("font_size")).x > title.size.x
                and app.header_preferences.get_global_rect().end.x <= app.header.get_global_rect().end.x
                and app.header_preferences.get_global_rect().end.y <= app.header.get_global_rect().end.y)
            await settle()
            screenshot("long-title")
    if app.editor != null:
        app.editor.pause_analysis()
    app.save_preferences()
    check("profile saved for a new native process", app.session.flush())
    print("QA failures=", failures)
    quit(mini(failures, 1))

func trace_mount() -> void:
    geometry("mounted")
    app.header_wordmark.visibility_changed.connect(func(): geometry("visibility"))
    app.header_wordmark.resized.connect(func(): geometry("wordmark_resize"))
    app.header_suffix.theme_changed.connect(func(): geometry("suffix_theme"))

func change_theme(value: String) -> void:
    # Apply the same saved preference and appearance update as the UI callback.
    app.session.update({"theme": value})
    app.apply_appearance()
    await settle()
`);

const baseline = mode === "--baseline";
const cases = baseline ? [
  { name: "light", theme: "Light", seed: true },
  { name: "dark", theme: "Dark", seed: true },
  { name: "narrow-scaled", theme: "Dark", seed: true, zoom: 1.25 },
] : [
  { name: "light", theme: "Light", seed: true, next: "Dark" },
  { name: "dark-reopen", theme: "Dark", next: "System" },
  { name: "system-reopen", theme: "System", next: "Light" },
  { name: "light-reopen", theme: "Light" },
  { name: "narrow-scaled", theme: "Dark", seed: true, zoom: 1.25 },
  { name: "welcome-open", theme: "Light", seed: true, welcome: true },
];
for (const test of cases) {
  const child = spawnSync(engine, ["--path", host, "--audio-driver", "Dummy", "--script", replay, "--", bootstrap, engine], {
    env: { ...process.env, ESTRAGON_IDE_PROFILE: "1", ESTRAGON_HEADER_CASE: JSON.stringify({
      seed: false, welcome: false, ...test, baseline, output, project, engine_hash: hash,
    }), XDG_DATA_HOME: join(output, "data"), XDG_CACHE_HOME: join(output, "cache"), XDG_CONFIG_HOME: join(output, "config") },
    encoding: "utf8", timeout: 60_000, maxBuffer: 2 * 1024 * 1024,
  });
  const log = (child.stdout ?? "") + (child.stderr ?? "");
  const report = join(output, test.name + ".log");
  writeFileSync(report, log);
  if (child.status !== 0 || child.error || log.includes("SCRIPT ERROR:") || !log.includes("QA failures=0")) {
    throw Error("Native header replay failed for " + test.name + ". See " + report + "\n" + log.slice(-5500));
  }
  console.log("PASS", test.name, report);
}
