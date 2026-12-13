import { createHash } from "node:crypto";
import { copyFileSync, mkdirSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { basename, dirname, isAbsolute, join } from "node:path";
import { spawnSync } from "node:child_process";
import { sdkHash } from "./dist-pins.ts";

const inputs = process.argv.slice(2);
if (inputs.length !== 5 || !inputs.every(isAbsolute)) {
  throw new Error("Usage: prove-semantic-diagnostics.ts ENGINE HOST BOOTSTRAP BETA67_ZIP NEW_OUTPUT");
}
const [engine, host, bootstrap, oldArchive] = inputs.slice(0, 4).map(path => realpathSync(path));
const output = join(realpathSync(dirname(inputs[4])), basename(inputs[4]));
const oldHash = "a305dc69188cb511cda75a25bff4075418f9545941c17e7f4b30dda6bf97e956";
const engineHash = process.platform === "darwin"
  ? "445c6f95030e2ca767dd921be1e91bd99e50c3703f91d22a22cd31216c93a80f"
  : "f85bbc6b15e22416c7d797cd60b63286dd67b9cb13498847056c18520ae55a75";
const sdk = join(bootstrap, "estragon.zip");
for (const [path, expected] of [[engine, engineHash], [sdk, sdkHash], [oldArchive, oldHash]]) {
  if (createHash("sha256").update(readFileSync(path)).digest("hex") !== expected) throw new Error("Unexpected proof input: " + path);
}
mkdirSync(output);
mkdirSync(join(output, "cache"));
copyFileSync(sdk, join(output, "cache", sdkHash + ".zip"));
copyFileSync(oldArchive, join(output, "cache", oldHash + ".zip"));
const replay = join(output, "replay.gd");
writeFileSync(replay, String.raw`extends SceneTree

var app
var pane
var profile: String
var engine: String
var engine_hash: String
var project: String
var failures := 0
var frame_us := 0
var previous_frame := 0

const HEADER := """extends Node3D
const Element = preload("../../addons/estragon/runtime/composition/element.gd")

func build_view() -> Element:
    return <Node3D>
        <MeshInstance3D id="cube" name="Cube 🧪" mesh={BoxMesh.new()} />
    </Node3D>
"""

func _initialize() -> void:
    run.call_deferred()

func until(predicate: Callable, seconds := 28.0) -> bool:
    var deadline := Time.get_ticks_msec() + int(seconds * 1000)
    while Time.get_ticks_msec() < deadline:
        if predicate.call():
            return true
        await process_frame
    return false

func sample_frame() -> void:
    var now := Time.get_ticks_usec()
    if previous_frame > 0:
        frame_us = maxi(frame_us, now - previous_frame)
    previous_frame = now

func check(label: String, passed: bool) -> bool:
    print("PASS " if passed else "FAIL ", label)
    if not passed:
        failures += 1
        if pane != null:
            print("CURRENT ", pane.active, " ", pane.problem_pane.analysis_status, " ", pane.semantic_report)
        else:
            print("CURRENT ", app.status)
    return passed

func write(path: String, text: String) -> void:
    var absolute := project.path_join(path)
    DirAccess.make_dir_recursive_absolute(absolute.get_base_dir())
    var file := FileAccess.open(absolute, FileAccess.WRITE)
    file.store_string(text)
    file.close()

func read(path: String) -> String:
    return FileAccess.get_file_as_string(project.path_join(path))

func lock(folder: String) -> Dictionary:
    var parsed: Variant = JSON.parse_string(FileAccess.get_file_as_string(folder.path_join("estragon.ide.json")))
    return parsed if parsed is Dictionary else {}

func create(name: String, exact := "") -> bool:
    app.new_command()
    if app.navigation_dialog.visible:
        app.navigation_dialog.hide()
        app.confirm_navigation()
    if not await until(func(): return app.name_input != null and app.project_screen == "new"):
        return false
    app.name_input.text = name
    app.parent_input.text = profile
    app.choose_template(0)
    if not exact.is_empty():
        var row: int = app.exact_rows.find_custom(func(option): return option.tag == exact)
        if row < 0:
            return false
        app.release_list.select(row + 1)
        app.select_release(row + 1)
    app.create_project()
    project = profile.path_join(name)
    return await until(func(): return app.editing and not app.busy and app.project_path == project, 90)

func replace(text: String) -> void:
    pane.code.select_all()
    pane.code.insert_text_at_caret(text)
    pane.sync_current_buffer()

func mesh(attribute: String) -> String:
    return HEADER.replace("mesh={BoxMesh.new()} />", "mesh={BoxMesh.new()} " + attribute + "/>")

func ready() -> bool:
    return pane.semantic_report.get("status") == "ok"

func clear_authored() -> bool:
    return pane.problem_pane.fully_checked and pane.code.diagnostics.is_empty()

func find(message: String, severity := "error") -> Dictionary:
    for index in pane.problems.item_count:
        var item: Variant = pane.problems.get_item_metadata(index)
        if item is Dictionary and item.severity == severity and str(item.message).to_lower().contains(message.to_lower()):
            return item
    return {}

func wait_report(text: String, message: String, severity := "error") -> Dictionary:
    var started := Time.get_ticks_usec()
    frame_us = 0
    previous_frame = started
    replace(text)
    var changed := Time.get_ticks_usec() - started
    process_frame.connect(sample_frame)
    var found := await until(func(): return ready() and not find(message, severity).is_empty(), 9)
    if found:
        await process_frame
        RenderingServer.force_draw()
    process_frame.disconnect(sample_frame)
    print("TIMING ", message, " edit_us=", changed, " visible_us=", Time.get_ticks_usec() - started,
        " frame_gap_us=", frame_us, " sdk=", pane.semantic_report.get("timings", {}),
        " cached=", pane.semantic_report.get("cached"))
    return find(message, severity) if found else {}

func capture(name: String, item: Dictionary) -> void:
    if item.is_empty():
        return
    var row := int(item.line) - 1
    var column := int(item.column) - 1
    pane.code.set_caret_line(row)
    pane.code.set_caret_column(column)
    pane.code.center_viewport_to_caret()
    await process_frame
    await process_frame
    RenderingServer.force_draw()
    await process_frame
    var messages: Array = pane.code.underline_hits
    if not messages.any(func(hit): return hit.description.contains(item.message)):
        var horizontal: HScrollBar = pane.code.get_h_scroll_bar()
        pane.code.scroll_horizontal = int(horizontal.max_value - horizontal.page)
        await process_frame
        RenderingServer.force_draw()
        await process_frame
    root.get_texture().get_image().save_png(profile.path_join(name + ".png"))
    var hits: Array = pane.code.underline_hits
    check(name + " native squiggle and hover", hits.any(func(hit):
        return pane.code._get_tooltip(hit.rect.get_center()).contains(item.message)))
    var gutter: Dictionary = pane.code.gutter_hits
    check(name + " native gutter hover", gutter.has(row) and pane.code._get_tooltip(gutter[row].get_center()).contains(item.message))

func span(item: Dictionary) -> String:
    if item.is_empty() or item.line != item.end_line:
        return ""
    return pane.code.get_line(int(item.line) - 1).substr(int(item.column) - 1, int(item.end_column) - int(item.column))

func consent() -> void:
    if await until(func(): return app.trust_dialog.visible or app.busy, 12) and app.trust_dialog.visible:
        app.trust_dialog.hide()
        app.confirm_action()

func finish() -> void:
    print("QA failures=", failures)
    if pane != null:
        pane.pause_analysis()
    await create_timer(0.25).timeout
    quit(mini(failures, 1))

func run() -> void:
    var args := OS.get_cmdline_user_args()
    profile = OS.get_environment("ESTRAGON_SEMANTIC_PROOF")
    engine = args[1]
    engine_hash = OS.get_environment("ESTRAGON_SEMANTIC_ENGINE_HASH")
    root.size = Vector2i(1380, 900)
    app = load("res://src/generated/launch.tscn").instantiate()
    root.add_child(app)
    if not check("standalone IDE draws Welcome", await until(func(): return not app.startup and app.client != null, 90)):
        await finish()
        return
    app.client.cache = profile.path_join("cache")
    app.known_editors[engine_hash] = engine
    app.session.values.offline = true
    app.session.values.reopen_project = false
    app.offline = true
    if app.session.values.theme != "Light":
        app.session.values.theme = "Light"
        app.apply_appearance()
    if not check("recommended Counter locks beta.68", await create("Fresh Counter") and lock(project).get("sdk", {}).get("tag") == "v0.1.0-beta.68"):
        await finish()
        return
    pane = app.editor
    await pane.set_mode("code")
    write("src/Counter.gogo", read("src/Counter.gogo").replace("\n", "\r\n"))
    pane.refresh()
    pane.open_path("src/Counter.gogo")
    var disk_before := read("src/Counter.gogo")
    var gd_before := FileAccess.get_sha256(project.path_join("src/generated/Counter.gd"))
    var map_before := FileAccess.get_sha256(project.path_join("src/generated/Counter.gd.map.json"))
    var fresh := project
    var fresh_lock := read("estragon.ide.json")

    var junk := await wait_report(mesh('junk="nothing" '), "junk")
    check("unknown name maps only junk after supplementary Unicode in a CRLF buffer", span(junk) == "junk"
        and junk.get("origin") == "Compiler" and pane.documents.entries[pane.active].crlf)
    await capture("unknown-light", junk)
    var material := await wait_report(mesh("material_overlay={32} "), "material_overlay")
    check("engine selects exactly {32} and reports Material/int", span(material) == "{32}" and material.get("native", {}).get("expected_type") == "Material" and material.get("native", {}).get("actual_type") == "int")
    app.session.values.theme = "Dark"
    app.apply_appearance()
    await capture("material-dark", material)
    if not material.is_empty():
        var item_index: int = pane.problems.get_item_count() - 1
        pane.navigate_problem(item_index)
        check("Problems navigates to the same Unicode codepoint", pane.code.get_caret_line() == int(material.line) - 1 and pane.code.get_caret_column() == int(material.column) - 1)
        pane.code.fold_line(3)
        await process_frame
        RenderingServer.force_draw()
        await process_frame
        check("folded authored row does not retain a visible gutter hit", pane.code.is_line_folded(3)
            and not pane.code.gutter_hits.has(int(material.line) - 1))
        pane.code.unfold_line(3)
    var syntax := await wait_report(mesh("junk="), "Expected a quoted string")
    check("incomplete assignment preserves parser point", not syntax.is_empty() and syntax.get("precision") == "point" and pane.semantic_report.coverage.native == "not_run")
    await capture("syntax-dark", syntax)
    replace(mesh("material_overlay={StandardMaterial3D.new()} "))
    check("valid replacement clears all markers while dirty", await until(clear_authored) and pane.documents.entries[pane.active].dirty)
    var details: Array = pane.semantic_report.get("native_details", [])
    check("unmappable native warnings are listed without authored locations", details.any(func(item): return item.code == "UNUSED_SIGNAL")
        and pane.problem_count == details.size() and pane.problems.get_item_metadata(0) == null)
    replace(mesh("material_overlay={dynamic_material()} ") + "\nfunc dynamic_material():\n    return null\n")
    check("legal Variant expression retains native coverage", await until(clear_authored))
    var island := await wait_report(HEADER.replace("BoxMesh.new()", "\n            missing_identifier\n        "), "missing_identifier")
    check("native expression island error has the SDK's authored line precision",
        not island.is_empty() and island.get("origin") == "Godot" and island.get("precision") == "line")
    replace(HEADER.replace("BoxMesh.new()", "missing_identifier"))
    check("unmappable native expression error remains visible without a squiggle", await until(func():
        return (ready() and pane.semantic_report.coverage.native == "incomplete" and pane.problem_count == 1
            and pane.problems.get_item_text(0).contains("missing_identifier") and pane.code.diagnostics.is_empty())))
    var warning := await wait_report(HEADER + "\nfunc warning_probe() -> void:\n    var live_unused := 1\n", "live_unused", "warning")
    check("native warning severity and code", warning.get("native", {}).get("code") == "UNUSED_VARIABLE")
    await capture("warning-dark", warning)

    var diverse := HEADER + "\nfunc first_unused() -> void:\n    var marker_a := 1\n\nfunc second_unused() -> void:\n    var marker_b := 2\n"
    replace(diverse)
    check("independent live warnings coexist", await until(func(): return not find("marker_a", "warning").is_empty() and not find("marker_b", "warning").is_empty()))
    replace(HEADER)
    check("repair clears both current warnings", await until(clear_authored))
    pane.undo_edit()
    check("undo rechecks the restored revision", await until(func(): return not find("marker_b", "warning").is_empty()))
    pane.redo_edit()
    check("redo clears the restored warnings", await until(clear_authored))

    var marker := profile.path_join("sentinel-fired")
    var forbidden := HEADER + "\nstatic func _static_init() -> void:\n    FileAccess.open(" + JSON.stringify(marker) + ", FileAccess.WRITE)\n"
    replace(forbidden)
    check("SDK refuses static initialization before native analysis", await until(func():
        return ready() and pane.semantic_report.coverage.native == "blocked" and str(pane.semantic_report.reason).contains("static")))
    check("no execution, source save or generated publication during live editing", not FileAccess.file_exists(marker)
        and read("src/Counter.gogo") == disk_before and FileAccess.get_sha256(project.path_join("src/generated/Counter.gd")) == gd_before
        and FileAccess.get_sha256(project.path_join("src/generated/Counter.gd.map.json")) == map_before and not app.running and not app.trust_dialog.visible)
    var config := read("project.godot")
    var initial_revision: String = pane.semantic_report.get("project_revision", "")
    write("project.godot", config.replace("[debug]", "[debug]\ngdscript/warnings/unused_variable=0"))
    pane.refresh()
    replace(diverse)
    check("effective project warning settings enter the snapshot revision", await until(func():
        return clear_authored() and pane.semantic_report.project_revision != initial_revision))
    write("project.godot", config + '\n[autoload]\nDiagnosticFixture="*res://helpers/Absent.gd"\n')
    pane.refresh()
    replace(HEADER)
    check("an autoload configuration receives explicit partial coverage", await until(func():
        return ready() and pane.semantic_report.coverage.native == "unavailable" and pane.problem_pane.analysis_status.contains("autoloads")))
    write("project.godot", config)
    pane.refresh()
    replace(HEADER)
    var base := "extends Node3D\n\nvar strength: int = 0\n"
    write("src/Base.gogo", base)
    write("src/Child.gogo", 'extends "Base.gd"\n')
    pane.refresh()
    var consumer := HEADER.replace("func build_view()", 'const Child = preload("Child.gd")\n\nfunc build_view()').replace('<MeshInstance3D id="cube" name="Cube 🧪" mesh={BoxMesh.new()} />', '<Child strength={1} />')
    replace(consumer)
    check("custom component inherits a valid Gogo property", await until(clear_authored))
    pane.open_path("src/Base.gogo")
    replace(base.replace("strength", "power"))
    pane.open_path("src/Counter.gogo")
    check("dirty inactive dependency invalidates the inherited contract", await until(func(): return not find("strength").is_empty()) and read("src/Base.gogo") == base)
    pane.open_path("src/Base.gogo")
    replace(base)
    pane.open_path("src/Counter.gogo")
    check("repairing the dependency clears the consumer", await until(clear_authored))
    write("helpers/NativeBase.gd", "extends Node3D\n\nvar native_weight: int = 0\n")
    pane.refresh()
    var native_parent := HEADER.replace("func build_view()", 'const NativeBase = preload("res://helpers/NativeBase.gd")\n\nfunc build_view()').replace('<MeshInstance3D id="cube" name="Cube 🧪" mesh={BoxMesh.new()} />', '<NativeBase native_weight={4} />')
    replace(native_parent)
    check("ordinary native dependency is checked via the authored text snapshot", await until(func():
        return clear_authored() and pane.semantic_report.dependencies.has("res://helpers/NativeBase.gd")))
    write("helpers/NativeBase.gd", "class_name DiagnosticNativeBase\nextends Node3D\n\nvar native_weight: int = 0\n")
    write(".godot/global_script_class_cache.cfg", 'list=[{"class": &"DiagnosticNativeBase", "base": &"Node3D", "path": "res://helpers/NativeBase.gd", "language": &"GDScript", "icon": "", "is_abstract": false, "is_tool": false}]\n')
    pane.refresh()
    replace(HEADER.replace('<MeshInstance3D id="cube" name="Cube 🧪" mesh={BoxMesh.new()} />', '<DiagnosticNativeBase native_weight={4} />'))
    check("native analysis resolves the registered authored global class", await until(clear_authored))
    var handler := HEADER.replace('<MeshInstance3D id="cube" name="Cube 🧪" mesh={BoxMesh.new()} />', '<Button pressed={on_press} />')
    handler += "\nfunc on_press(value: int) -> void:\n    print(value)\n"
    check("incorrect named signal handler is reported", not (await wait_report(handler, "Callable arity")).is_empty())

    var missing := HEADER.replace("func build_view()", 'const Absent = preload("Absent.gd")\n\nfunc build_view()')
    replace(missing)
    check("missing dependency has explicit blocked coverage", await until(func(): return ready() and pane.semantic_report.reason == "dependency_outside_snapshot"))
    replace(mesh("material_overlay={32} "))
    await until(func(): return pane.diagnostics_client.phase == "reply", 7)
    var prefix := HEADER + "\nfunc completion_probe() -> void:\n    self.cu"
    replace(prefix)
    var caret_row := prefix.count("\n")
    pane.code.set_caret_line(caret_row)
    pane.code.set_caret_column(pane.code.get_line(caret_row).length())
    var completion_start := Time.get_ticks_usec()
    pane.complete()
    check("foreground worker completes a native ID while semantic work is superseded", await until(func():
        return pane.code.get_code_completion_options().any(func(option): return option.insert_text == "cube"), 8))
    print("TIMING foreground_completion visible_us=", Time.get_ticks_usec() - completion_start)
    replace(HEADER)
    check("late native reply cannot restore a stale error", await until(clear_authored))
    material = await wait_report(mesh("material_overlay={32} "), "material_overlay")
    app.build_project()
    await consent()
    await until(func(): return not app.busy, 70)
    check("real Build agrees with the live native mismatch", pane.builds.any(func(item): return str(item.message).contains("Material") and str(item.message).contains("int")))
    check("matching live and Build messages collapse", await until(func():
        var matching := 0
        for index in pane.problems.item_count:
            if pane.problems.get_item_text(index).contains("material_overlay"):
                matching += 1
        return ready() and matching == 1))
    replace(HEADER)
    pane.save_current()

    if check("explicit old Counter stays on beta.67", await create("Old Counter", "v0.1.0-beta.67") and lock(project).get("sdk", {}).get("tag") == "v0.1.0-beta.67"):
        var prior := lock(project)
        var old := project
        replace(mesh('junk="nothing" '))
        check("older locked SDK says syntax only and preserves parser", await until(func():
            return pane.semantic_report.get("status") == "capability_unavailable" and pane.problem_pane.analysis_status.begins_with("Syntax only") and not pane.problem_pane.fully_checked))
        replace(mesh("junk="))
        check("beta.67 still renders a real parser diagnostic", await until(func(): return not find("Expected a quoted string").is_empty()))
        var clean: String = read("src/Counter.gogo")
        replace(clean)
        app.show_project_toolchain()
        if check("Change versions shows the reviewed beta.68 pair", await until(func(): return app.project_tools_open and app.project_tools.candidates.any(func(candidate): return candidate.tag == "v0.1.0-beta.68"))):
            var controls = app.project_tools
            var index: int = controls.candidates.find_custom(func(candidate): return candidate.tag == "v0.1.0-beta.68")
            controls.candidate_list.select(index)
            controls.choose_candidate(index)
            controls.request_toolchain_change()
            app.toolchain_change_dialog.hide()
            app.confirm_toolchain_change()
            check("explicit upgrade activates beta.68", await until(func(): return not app.busy and app.status.begins_with("Activated SDK"), 90)
                and lock(old).get("sdk", {}).get("tag") == "v0.1.0-beta.68")
            var upgraded := lock(old)
            prior.erase("sdk")
            upgraded.erase("sdk")
            check("engine, settings and unrelated project lock survive upgrade", prior == upgraded and FileAccess.get_file_as_string(fresh.path_join("estragon.ide.json")) == fresh_lock)
    await finish()
`);
const native = spawnSync(engine, ["--path", host, "--audio-driver", "Dummy", "--script", replay,
  "--", bootstrap, engine], {
  env: { ...process.env, ESTRAGON_IDE_PROFILE: "1", ESTRAGON_SEMANTIC_PROOF: output,
    ESTRAGON_SEMANTIC_ENGINE_HASH: engineHash, XDG_DATA_HOME: join(output, "data"),
    XDG_CONFIG_HOME: join(output, "config"), XDG_CACHE_HOME: join(output, "cache-home") },
  stdio: "inherit", timeout: 600_000,
});
if (native.error || native.status !== 0) throw new Error("Native diagnostics replay failed: " + (native.error ?? native.status));
