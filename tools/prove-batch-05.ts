import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { execFileSync, spawnSync } from "node:child_process";
import { copyFileSync, cpSync, mkdirSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { basename, isAbsolute, join } from "node:path";
import { engineVersion, sdkHash } from "./dist-pins.ts";

// The optional export leg uses the exact local template cache. The reviewed
// Pocket Fidget fixture is supplied read-only and the native driver runs only
// against the disposable copy.
const [editor, host, bootstrap, fixture, sdkZip, output, mode] = process.argv.slice(2);
assert(editor && host && bootstrap && fixture && sdkZip && output &&
  [editor, host, bootstrap, fixture, sdkZip, output].every(isAbsolute) &&
  (mode === undefined || mode === "--with-exports"), [
    "Usage: prove-batch-05.ts EDITOR STAGED_HOST BOOTSTRAP POCKET_FIDGET SDK_ZIP NEW_OUTPUT [--with-exports]",
    "Use an original, unmodified Pocket Fidget with a lock for this host and the reviewed local SDK ZIP.",
  ].join("\n"));
const digest = (file: string) => createHash("sha256").update(readFileSync(file)).digest("hex");
const binary = realpathSync(editor);
const lock = JSON.parse(readFileSync(join(fixture, "estragon.ide.json"), "utf8"));
assert.equal(execFileSync(binary, ["--version"], { encoding: "utf8" }).trim(), engineVersion);
assert.equal(digest(binary), lock.engine.sha256);
assert.equal(digest(sdkZip), sdkHash);
assert.equal(lock.sdk.sha256, sdkHash);
assert.equal(lock.entry, "src/PocketFidget.gogo");

mkdirSync(output);
const proof = realpathSync(output);
const project = join(proof, "Pocket Fidget");
const proofHost = join(proof, "native-host");
cpSync(host, proofHost, { recursive: true, errorOnExist: true, force: false });
const preferencesName = "Estragon Batch 05 proof " + createHash("sha256").update(proof).digest("hex").slice(0, 12);
const hostConfig = join(proofHost, "project.godot");
writeFileSync(hostConfig, readFileSync(hostConfig, "utf8").replace(/^config\/name=.*$/m,
  "config/name=" + JSON.stringify(preferencesName)));
cpSync(fixture, project, {
  recursive: true,
  errorOnExist: true,
  force: false,
  filter: (path) => ![".git", ".godot", ".estragon-ide-lock", ".estragon-ide-running.json"].includes(basename(path)),
});
mkdirSync(join(proof, "sdk-cache"));
copyFileSync(sdkZip, join(proof, "sdk-cache", sdkHash + ".zip"));
writeFileSync(join(proof, "master.svg"), "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"256\" height=\"256\" viewBox=\"0 0 256 256\">\n  <path fill=\"#156b68\" d=\"M128 11l113 68v98l-113 68L15 177V79z\"/>\n  <path fill=\"#e8d177\" d=\"M61 131l55 37 79-83v47l-79 77-55-39z\"/>\n</svg>\n");
writeFileSync(join(proof, "override.svg"), "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"256\" height=\"192\" viewBox=\"0 0 256 192\">\n  <path fill=\"#6133ad\" d=\"M12 65l116-52 116 52v62l-116 52-116-52z\"/>\n  <path fill=\"#ef947e\" d=\"M72 65h112v62H72z\"/>\n</svg>\n");
const script = join(proof, "native-replay.gd");
writeFileSync(script, String.raw`extends SceneTree
var app
var pane
var stage: String
var project: String
var failures := 0
var engine := OS.get_cmdline_user_args()[1]
func _initialize():
	run.call_deferred()
func until(predicate: Callable, seconds := 40.0) -> bool:
	var deadline := Time.get_ticks_msec() + int(seconds * 1000)
	while Time.get_ticks_msec() < deadline:
		if predicate.call(): return true
		await process_frame
	return false
func check(label: String, ok: bool) -> bool:
	print("PASS " if ok else "FAIL ", label, " | ", app.status)
	failures += 0 if ok else 1
	return ok
func capture(name: String) -> void:
	await process_frame
	RenderingServer.force_draw()
	root.get_texture().get_image().save_png(stage.path_join(name + ".png"))
func write(path: String, data: String) -> void:
	var file := FileAccess.open(project.path_join(path), FileAccess.WRITE)
	file.store_string(data)
	file.close()
func disk(path: String) -> String:
	return FileAccess.get_file_as_string(project.path_join(path))
func digest(path: String) -> String:
	return FileAccess.get_sha256(project.path_join(path))
func replace(text: String) -> void:
	pane.code.select_all()
	pane.code.insert_text_at_caret(text)
	pane.sync_current_buffer()
func approve() -> void:
	if await until(func(): return app.trust_dialog.visible or app.busy, 8.0) and app.trust_dialog.visible:
		app.trust_dialog.hide()
		app.confirm_action()
func native_click(point: Vector2) -> void:
	var box: Vector2 = pane.canvas_texture.size
	var frame: Vector2 = pane.preview_texture.get_size()
	var scale: float = pane.preview_scale(frame, box)
	var local := (box - frame * scale) * 0.5 + point * scale
	for pressed in [true, false]:
		var event := InputEventMouseButton.new()
		event.position = local
		event.global_position = local
		event.button_index = MOUSE_BUTTON_LEFT
		event.pressed = pressed
		pane.canvas_input(event)
		await process_frame
func run() -> void:
	stage = OS.get_environment("BATCH114_STAGE")
	project = OS.get_environment("BATCH114_PROJECT")
	if not FileAccess.file_exists("user://preferences.json"):
		var prefs := FileAccess.open("user://preferences.json", FileAccess.WRITE)
		prefs.store_string(JSON.stringify({"schema": 1, "theme": "Light", "offline": true, "reopen_project": false}))
		prefs.close()
	app = load("res://src/generated/launch.tscn").instantiate()
	root.add_child(app)
	if not check("native host started", await until(func(): return not app.startup, 90.0)):
		quit(1)
		return
	app.client.cache = stage.path_join("sdk-cache")
	app.known_editors[FileAccess.get_sha256(engine)] = engine
	app.request_open(project)
	if not check("original managed Pocket Fidget copy opened", await until(func(): return app.editing and not app.busy)):
		quit(1)
		return
	pane = app.editor
	await pane.set_mode("code")
	await test_documents()
	await test_diagnostics()
	await test_preview()
	await test_other_viewports()
	await test_existing_previews()
	await test_native_diagnostics()
	if OS.get_environment("BATCH114_EXPORTS") == "1":
		await test_icons()
	print("FAILURES ", failures)
	quit(0 if failures == 0 else 1)
func open_settings() -> void:
	var deadline := Time.get_ticks_msec() + 30000
	while not app.project_tools_open and Time.get_ticks_msec() < deadline:
		if not app.busy and not app.opening_project_tools:
			app.show_project_tools(1)
		await create_timer(0.15).timeout

func test_documents() -> void:
	pane.open_path("project.godot")
	var original: String = pane.code.text
	check("native config opens writable with independent text capability", pane.code.editable and not pane.editable_source)
	var portrait := original.replace("viewport_width=390", "viewport_width=400").replace("viewport_height=780", "viewport_height=800") + "\n[fixture]\n; Preserve this comment\nanswer=42\n"
	replace(portrait)
	pane.save_current()
	check("raw portrait save preserved native keys and comment", disk("project.godot") == portrait)
	var hash := digest("project.godot")
	replace(portrait + 'incomplete = "')
	pane.save_current()
	check("incomplete native draft blocks saving without losing draft", digest("project.godot") == hash and pane.documents.entries["project.godot"].dirty)
	replace(portrait.replace("res://src/generated/launch.tscn", "res://unsafe.tscn"))
	pane.save_current()
	check("managed launcher edit rejected", digest("project.godot") == hash and pane.documents.entries["project.godot"].dirty)
	replace(portrait)
	pane.save_current()
	await open_settings()
	if check("graphical Settings opened", await until(func(): return app.project_tools_open and not app.opening_project_tools)):
		var settings = app.project_tools
		check("graphical Settings read effective portrait", settings.width_input.text == "400" and settings.height_input.text == "800")
		settings.height_input.text = "780"
		settings.width_input.text = "390"
		settings.settings_changed(null)
		settings.apply_settings()
		check("graphical settings patched native file and preserved unrelated key", disk("project.godot").contains("viewport_width=390") and disk("project.godot").contains("; Preserve this comment\nanswer=42"))
		app.leave_project_tools()
	var docs = pane.documents
	check("ordinary root and asset documents created through shared store", docs.new_file("NOTES.md", "one\n").is_empty() and docs.new_file("assets/Notes.csv", "word,value\r\npoem,café\r\n").is_empty())
	pane.refresh_tree()
	pane.open_path("NOTES.md")
	var first = pane.code
	pane.code.set_caret_line(0)
	pane.code.set_caret_column(3)
	pane.code.insert_text_at_caret(" two")
	pane.open_path("assets/Notes.csv")
	var language_serial: int = pane.language.serial
	await create_timer(0.3).timeout
	check("ordinary file opens with no new Gogo analysis", pane.active == "assets/Notes.csv" and pane.code.editable and not pane.editable_source and language_serial == pane.language.serial)
	pane.code.set_caret_line(1)
	pane.code.set_caret_column(pane.code.get_line(1).length())
	pane.code.insert_text_at_caret(" ☕")
	pane.open_path("NOTES.md")
	pane.undo_edit()
	check("per-tab undo restores only this text buffer", pane.code == first and pane.code.text == "one\n" and docs.entries["assets/Notes.csv"].text.contains("☕"))
	pane.redo_edit()
	pane.save_all()
	var crlf := FileAccess.get_file_as_bytes(project.path_join("assets/Notes.csv")).get_string_from_utf8()
	check("save all preserves UTF-8 and CRLF", crlf == "word,value\r\npoem,café ☕\r\n" and disk("NOTES.md") == "one two\n")
	pane.open_project_find(true)
	var find = pane.project_find
	find.query.text = "café"
	find.replacement.text = "coffee"
	await find.search()
	check("project search includes ordinary text and excludes native configuration",
		find.records.has("assets/Notes.csv") and not find.paths.has("project.godot"))
	find.apply_checked()
	check("project replacement creates an ordinary text draft without changing disk",
		docs.entries["assets/Notes.csv"].text.contains("coffee") and disk("assets/Notes.csv") == crlf)
	pane.revert_search_edits()
	check("replacement revert restores the original ordinary text", docs.entries["assets/Notes.csv"].text.contains("café"))
	pane.select_bottom(0)
	pane.code.insert_text_at_caret("draft")
	pane.sync_current_buffer()
	write("NOTES.md", "external\n")
	pane.refresh()
	check("external change retains the text conflict and recovery journal", docs.entries["NOTES.md"].conflict and docs.has_draft("NOTES.md") and disk("NOTES.md") == "external\n")
	var expected: String = docs.disk_hash("NOTES.md")
	docs.reload_disk("NOTES.md", expected)
	pane.select_document("NOTES.md", false)
	write("bad.json", "ok" + char(1) + "bad")
	check("binary text, generated, lock and library edits refused", docs.open_file("bad.json").is_empty()
		and not docs.new_file("src/generated/fake.gd", "bad").is_empty()
		and not docs.new_file("gogo.config.json", "{}").is_empty()
		and not docs.new_file("src/estragon_library/blocked.md", "bad").is_empty())
func test_diagnostics() -> void:
	pane.open_path("src/PocketFidget.gogo")
	await create_timer(0.3).timeout
	var original: String = pane.code.text
	var revised := original.replace("rotation_degrees={Vector3(-18, 28, 0)} />", "rotation_degrees={Vector3(-18, 28, 0)}\n                                    junk=\n                                />")
	var row := revised.left(revised.find("junk=")).count("\n")
	var original_digest := digest("src/PocketFidget.gogo")
	replace(revised)
	pane.code.set_caret_line(row + 1)
	pane.code.center_viewport_to_caret()
	var present := await until(func(): return not pane.syntax.is_empty() and not pane.code.diagnostics.is_empty())
	pane.code.set_line_as_first_visible(row - 4)
	pane.code.scroll_horizontal = 38
	await until(func(): return not pane.code.underline_hits.is_empty(), 3.0)
	await capture("diagnostic-light")
	print("DIAGNOSTIC ", pane.syntax, " GEOMETRY ", pane.code.underline_hits)
	check("incomplete attribute creates real native live range and keeps source on disk", present and digest("src/PocketFidget.gogo") == original_digest and not pane.code.underline_hits.is_empty())
	if not pane.code.underline_hits.is_empty():
		var hit: Rect2 = pane.code.underline_hits[0].rect
		check("hover reports real parser text", pane.code.get_tooltip(hit.get_center()).contains("Expected a quoted string"))
	app.session.update({"theme": "Dark"})
	app.apply_appearance()
	await capture("diagnostic-dark")
	pane.undo_edit()
	check("undo clears live decorations without Save or Build", await until(func(): return pane.syntax.is_empty() and pane.code.diagnostics.is_empty()) and digest("src/PocketFidget.gogo") == original_digest)
	if pane.code.text != original:
		replace(original)
	pane.save_current()
func test_preview() -> void:
	await pane.set_mode("2d")
	if not check("real Designer projection available", await until(func(): return pane.design_current)):
		return
	app.preview_project()
	await approve()
	if not check("portrait Preview delivers full bounded frame", await until(func(): return pane.preview_has_frame, 55.0)):
		print(app.output.right(5000))
		return
	await until(func(): return pane.preview_texture.get_size() == Vector2(384, 768), 15.0)
	await capture("portrait-preview")
	var before: String = digest("src/PocketFidget.gogo")
	var frame_size: Vector2 = pane.preview_texture.get_size()
	root.size += Vector2i(48, 24)
	app.control_preview("zoom_in")
	await create_timer(0.25).timeout
	check("workbench resize and zoom retain frame and layout reference",
		pane.preview_texture.get_size() == frame_size and pane.preview_logical_size == Vector2i(390, 780))
	app.control_preview("fit")
	await create_timer(0.25).timeout
	pane.set_canvas_tool("project_input")
	await create_timer(0.25).timeout
	await native_click(Vector2(190, 695))
	await create_timer(0.4).timeout
	pane.preview_texture.get_image().save_png(stage.path_join("portrait-after-click.png"))
	pane.set_canvas_tool("select")
	app.control_preview("fit")
	await create_timer(0.25).timeout
	await native_click(Vector2(190, 695))
	await create_timer(0.4).timeout
	var selected: Dictionary = pane.designer.current()
	var text_field: Array = selected.get("fields", []).filter(func(field): return field.name == "text")
	check("lower Nudge button resolves to a real source occurrence", not text_field.is_empty() and text_field[0].spec.value == '"Nudge"')
	check("preview click does not mutate source and retains full 390 × 780 layout", before == digest("src/PocketFidget.gogo") and pane.preview_logical_size == Vector2i(390, 780))
	app.stop_project()
	await until(func(): return not app.running)
	await pane.set_mode("code")
func test_other_viewports() -> void:
	var original := disk("project.godot")
	var source_path := "src/PocketFidget.gogo"
	for example in [
			["tall", Vector2i(520, 1340), Vector2i(480, 960), "viewport", "keep", Vector2i(520, 1340)],
			["landscape", Vector2i(1080, 720), Vector2i(960, 640), "canvas_items", "expand", Vector2i(1080, 720)],
			["responsive", Vector2i(390, 780), Vector2i(640, 960), "canvas_items", "expand", Vector2i(520, 780)],
		]:
		pane.open_path("project.godot")
		var config := original
		var values := example[1] as Vector2i
		var window := example[2] as Vector2i
		config = config.replace("viewport_width=390", "viewport_width=" + str(values.x))
		config = config.replace("viewport_height=780", "viewport_height=" + str(values.y))
		config = config.replace("window_width_override=480", "window_width_override=" + str(window.x))
		config = config.replace("window_height_override=960", "window_height_override=" + str(window.y))
		config = config.replace('window/stretch/mode="canvas_items"', "window/stretch/mode=" + JSON.stringify(example[3]))
		config = config.replace('window/stretch/aspect="expand"', "window/stretch/aspect=" + JSON.stringify(example[4]))
		replace(config)
		pane.save_current()
		pane.open_path(source_path)
		await pane.set_mode("2d")
		if await until(func(): return pane.design_current):
			app.preview_project()
			await approve()
			var rendered := await until(func(): return pane.preview_has_frame, 70.0)
			var expected := example[5] as Vector2i
			var ok: bool = rendered and pane.preview_logical_size.distance_to(expected) <= 1.0 \
				and pane.preview_texture.get_width() <= 1024 and pane.preview_texture.get_height() <= 768
			check("native " + str(example[0]) + " geometry and frame budget", ok)
			print("NATIVE_GEOMETRY ", example[0], " ", pane.preview_size)
			if rendered:
				pane.preview_texture.get_image().save_png(stage.path_join(str(example[0]) + "-frame.png"))
			app.stop_project()
			await until(func(): return not app.running)
		else:
			check("native " + str(example[0]) + " projection", false)
		await pane.set_mode("code")
	pane.open_path("project.godot")
	replace(original)
	pane.save_current()

func test_existing_previews() -> void:
	var payload: String = OS.get_cmdline_user_args()[0]
	for sample in [["Counter", "counter", "2d"], ["Design3D", "design3d", "3d"]]:
		var path: String = "src/" + sample[0] + ".gogo"
		var fixture: String = payload.path_join(sample[1]).path_join(path)
		if not check(sample[0] + " fixture present", FileAccess.file_exists(fixture)):
			continue
		write(path, FileAccess.get_file_as_string(fixture))
		pane.refresh_tree()
		pane.open_path(path)
		await pane.set_mode(sample[2])
		var projected := await until(func(): return pane.design_current)
		if projected:
			app.preview_project()
			await approve()
		var rendered := projected and await until(func(): return pane.preview_has_frame, 70.0)
		check(sample[0] + " native Preview regression", rendered)
		if rendered:
			pane.preview_texture.get_image().save_png(stage.path_join(sample[1] + "-frame.png"))
		app.stop_project()
		await until(func(): return not app.running)
		await pane.set_mode("code")

func test_native_diagnostics() -> void:
	pane.open_path("src/PocketFidget.gogo")
	var original: String = pane.code.text
	var invalid := original.replace("rotation_degrees={Vector3(-18, 28, 0)}", 'rotation_degrees={Vector3(-18, 28, 0) + "invalid"}')
	replace(invalid)
	app.build_project()
	await approve()
	await until(func(): return not app.busy and app.pending_action.is_empty(), 90.0)
	var builds: Array = pane.builds
	print("NATIVE_BUILD ", builds)
	check("actual native expression error maps to the authored source", not builds.is_empty() and not pane.code.diagnostics.is_empty())
	replace(original.replace("ui_theme = Skin.make()", 'ui_theme = Skin.make()\n    push_warning("Pocket Fidget proof warning"); push_warning("Second warning at the same authored point")'))
	check("edited buffer invalidates the mapped Build report", not pane.code.diagnostics.any(func(mark): return mark.description.contains("Build")))
	app.run_project()
	await approve()
	var warning := await until(func(): return pane.runtime_problems.any(func(item):
		return item.source == "src/PocketFidget.gogo" and item.get("severity") == "warning"), 90.0)
	print("NATIVE_RUNTIME ", pane.runtime_problems)
	check("actual Godot warning maps to the authored source", warning)
	if warning:
		var diagnostic: Dictionary = pane.runtime_problems.filter(func(item): return item.get("severity") == "warning" and not item.source.is_empty())[0]
		app.return_from_run()
		pane.navigate_diagnostic(diagnostic)
		await capture("native-warning")
		check("mapped native warning paints amber", pane.code.diagnostics.any(func(mark): return mark.severity == "warning"))
		check("overlapping native warnings retain both messages",
			pane.code.diagnostics.any(func(mark): return mark.description.contains("Pocket Fidget proof warning"))
			and pane.code.diagnostics.any(func(mark): return mark.description.contains("Second warning at the same authored point")))
	app.stop_project()
	await until(func(): return not app.running, 10.0)
	pane.open_path("src/PocketFidget.gogo")
	replace(original)
	pane.save_current()

func test_icons() -> void:
	await open_settings()
	if not check("Application Icon settings rendered", await until(func(): return app.project_tools_open and not app.opening_project_tools)):
		return
	var settings = app.project_tools
	var source := stage.path_join("master.svg")
	var master_hash := FileAccess.get_sha256(source)
	settings.application_icon.select_artwork(PackedStringArray([source]))
	await capture("application-icon-draft")
	check("selecting external icon keeps source out of project before Apply", not FileAccess.file_exists(project.path_join("assets/master.svg")) and settings.dirty)
	settings.apply_settings()
	check("master imported without altering original and saved in native config",
		digest("assets/master.svg") == master_hash and FileAccess.get_sha256(source) == master_hash and disk("project.godot").contains('config/icon="res://assets/master.svg"'))
	if settings.dirty:
		print("ICON_NOTICE ", settings.application_icon.notice, " SETTINGS ", settings.notice)
		return
	settings.application_icon.clear_selection()
	check("reset remains a draft until Apply", settings.dirty and disk("project.godot").contains("assets/master.svg"))
	settings.cancel_settings_draft()
	check("Cancel restores the applied artwork", settings.application_icon.explicit and not settings.dirty and digest("assets/master.svg") == master_hash)
	await capture("application-icon-applied")
	app.leave_project_tools()
	DirAccess.copy_absolute(stage.path_join("override.svg"), project.path_join("assets/override.svg"))
	app.show_project_tools(2)
	if not await until(func(): return app.project_tools_open and app.project_tools.page == 2):
		check("export panel opened", false)
		return
	var view = settings.export_view
	var Presets = load("res://src/generated/ExportPresets.gd")
	var rows := []
	var targets := ["linux.x86_64", "windows.x86_64"]
	if OS.get_name() == "macOS":
		targets.append("macos.universal")
	for target in targets:
		for explicit in [false, true]:
			var preset: Dictionary = Presets.new_preset(project, "Fidget Artifact", target, false, rows.size() + 1)
			preset.name = ["Inherited", "Override"][int(explicit)] + " " + str(rows.size())
			preset.filename = ("override-" if explicit else "inherited-") + target.replace(".", "-")
			preset.destination = stage.path_join(preset.filename)
			preset.icon = "assets/override.svg" if explicit else ""
			preset.all_assets = false
			preset.identifier = "games.papercraft.fidget.test"
			rows.append(preset)
	view.rows = rows
	view.rebuild_presets(0)
	view.request_preflight()
	await capture("export-inheritance")
	var config_hash := digest("project.godot")
	var source_hash := digest("src/PocketFidget.gogo")
	app.request_export(rows)
	await approve()
	var done := await until(func(): return not app.busy and app.pending_action.is_empty(), 250.0)
	print("EXPORT ", view.results, "\n", app.output.right(5500), "\n", view.preflight)
	check("real native exports with inherited and explicit icons", done and app.status.contains("Exported %d of %d" % [rows.size(), rows.size()]))
	check("export preserves source, native config and original asset hashes", config_hash == digest("project.godot") and source_hash == digest("src/PocketFidget.gogo") and digest("assets/master.svg") == master_hash)
	await capture("export-results")
`);
const result = spawnSync(binary, ["--path", proofHost, "--audio-driver", "Dummy",
  "--rendering-method", "gl_compatibility", "--script", script, "--", realpathSync(bootstrap), binary], {
  stdio: "inherit",
  timeout: 660_000,
  env: { ...process.env, BATCH114_STAGE: proof, BATCH114_PROJECT: project,
    BATCH114_EXPORTS: mode === "--with-exports" ? "1" : "0",
    ESTRAGON_IDE_PROFILE: "1", ESTRAGON_IDE_TEST_SILENT_TARGET: "1" },
});
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
