import { createHash } from "node:crypto";
import { copyFileSync, mkdirSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { isAbsolute, join } from "node:path";
import { spawnSync } from "node:child_process";
import { sdkHash } from "./dist-pins.ts";

const [engineArg, hostArg, bootstrapArg, olderArg, output, mode] = process.argv.slice(2);
if (![engineArg, hostArg, bootstrapArg, olderArg, output].every(path => path && isAbsolute(path))
    || (mode && mode !== "--baseline")) {
  throw new Error("Usage: prove-toolchain-change.ts ENGINE HOST BOOTSTRAP BETA67_ZIP NEW_OUTPUT [--baseline]");
}
const [engine, host, bootstrap, older] = [engineArg, hostArg, bootstrapArg, olderArg].map(path => realpathSync(path));
const beta67 = "a305dc69188cb511cda75a25bff4075418f9545941c17e7f4b30dda6bf97e956";
const engineHash = process.platform === "darwin"
  ? "445c6f95030e2ca767dd921be1e91bd99e50c3703f91d22a22cd31216c93a80f"
  : "f85bbc6b15e22416c7d797cd60b63286dd67b9cb13498847056c18520ae55a75";
const newer = join(bootstrap, "estragon.zip");
for (const [file, expected] of [[engine, engineHash], [older, beta67], [newer, sdkHash]]) {
  if (createHash("sha256").update(readFileSync(file)).digest("hex") !== expected) {
    throw new Error("Unexpected digest for " + file);
  }
}
mkdirSync(output);
mkdirSync(join(output, "cache"));
copyFileSync(older, join(output, "cache", beta67 + ".zip"));
copyFileSync(newer, join(output, "cache", sdkHash + ".zip"));
const corrupt = readFileSync(newer);
corrupt[128] ^= 1;
writeFileSync(join(output, "corrupt.zip"), corrupt);
writeFileSync(join(output, "corrupt.zip.sha256"), sdkHash + "  corrupt.zip\n");

const replay = join(output, "replay.gd");
writeFileSync(replay, String.raw`extends SceneTree

const OLD := "v0.1.0-beta.67"
const NEW := "v0.1.0-beta.68"
const SOURCE := "src/Counter.gogo"
const LOCK := "estragon.ide.json"
const GENERATED := "src/generated/"
const LEASE := ".estragon-ide-running.json"
const MARKER := "executed.txt"
const JUNK := 'junk="why?"'
const MATERIAL := "material_overlay={32}"
const SYNTAX := "junk="

var app
var editor
var files
var projects
var profile: String
var engine: String
var engine_hash: String
var project: String
var failures := 0
var phases := {}
var trust_seen := false

func _initialize() -> void:
    run.call_deferred()

func until(predicate: Callable, seconds := 30.0) -> bool:
    var deadline := Time.get_ticks_msec() + int(seconds * 1000)
    while Time.get_ticks_msec() < deadline:
        if predicate.call():
            return true
        await process_frame
    return false

func check(label: String, passed: bool) -> bool:
    print("PASS " if passed else "FAIL ", label)
    if not passed:
        failures += 1
        print("  status=", app.status, " phases=", phases, " source=", editor.active if editor != null else "")
        if editor != null:
            print("  analysis=", editor.problem_pane.analysis_status, " semantic=", editor.semantic_report.get("status", ""))
    return passed

func bytes(path: String) -> PackedByteArray:
    return FileAccess.get_file_as_bytes(project.path_join(path))

func put(path: String, text: String) -> void:
    var file := FileAccess.open(project.path_join(path), FileAccess.WRITE)
    file.store_string(text)
    file.close()

func manifest() -> Dictionary:
    return projects.manifest(project)

func verified(tag: String) -> bool:
    var record := manifest()
    return not record.is_empty() and record.sdk.tag == tag and record.sdk.sha256 == app.Catalog.reviewed_digest(tag) \
        and record.engine.sha256 == engine_hash and not projects.locked_contents(record.sdk, app.client.cache).has("error") \
        and projects.Archive.audit(project.path_join(projects.LAYOUT), record.sdk.files)

func pair(tag: String) -> Dictionary:
    return app.Catalog.exact(tag, app.Platform.pin())

func create(name: String, tag: String) -> bool:
    app.new_command()
    if app.navigation_dialog.visible:
        app.navigation_dialog.hide()
        app.confirm_navigation()
    if not await until(func(): return app.name_input != null and app.project_screen == "new"):
        return false
    app.name_input.text = name
    app.parent_input.text = profile
    app.choose_template(0)
    var index: int = app.exact_rows.find_custom(func(row): return row.tag == tag)
    if index < 0:
        return false
    app.release_list.select(index + 1)
    app.select_release(index + 1)
    app.create_project()
    project = profile.path_join(name)
    if not await until(func(): return app.editing and not app.busy and app.project_path == project and not app.opening_editor, 90):
        return false
    editor = app.editor
    await editor.set_mode("code")
    editor.open_path(SOURCE)
    return verified(tag)

func fixture(attribute: String) -> String:
    var template := FileAccess.get_file_as_string(app.payload.path_join("counter").path_join(SOURCE))
    return template.replace('    get_window().title =', '    FileAccess.open("res://' + MARKER + '", FileAccess.WRITE).store_string("Counter ran")\n    get_window().title =') \
        .replace('        <VBox', '        <MeshInstance3D mesh={BoxMesh.new()} ' + attribute + ' />\n        <VBox')

func save_source(text: String) -> void:
    editor.code.select_all()
    editor.code.insert_text_at_caret(text)
    editor.sync_current_buffer()
    editor.save_current()

func problem(fragment: String) -> Dictionary:
    for index in editor.problems.item_count:
        var item: Variant = editor.problems.get_item_metadata(index)
        if item is Dictionary and item.severity == "error" and str(item.message).to_lower().contains(fragment.to_lower()):
            return item
    return {}

func observe() -> void:
    trust_seen = trust_seen or app.trust_dialog.visible
    if app.worker != null:
        phases[app.phase] = true
    if app.game != null or app.live != null:
        phases["Run"] = true
    if app.build_preparation != null:
        phases["Build preparation"] = true

func request_set() -> PackedStringArray:
    return DirAccess.get_directories_at("user://requests") if DirAccess.dir_exists_absolute("user://requests") else PackedStringArray()

func choose(tag: String, archive := "", binary := "") -> bool:
    app.show_project_toolchain()
    if not await until(func(): return app.project_tools_open and not app.opening_project_tools):
        return false
    var tools = app.project_tools
    var index: int = tools.candidates.find_custom(func(row): return row.tag == tag)
    if index < 0:
        return false
    tools.candidate_list.select(index)
    tools.choose_candidate(index)
    tools.candidate_editor.text = binary
    tools.candidate_zip.text = archive
    tools.candidate_checksum.text = ""
    tools.call("request_toolchain_change" if tools.has_method("request_toolchain_change") else "request_validation")
    return true

func confirm(dialog, method: String) -> void:
    dialog.hide()
    app.call(method)

func capture(name: String) -> void:
    await process_frame
    RenderingServer.force_draw()
    await process_frame
    root.get_texture().get_image().save_png(profile.path_join(name + ".png"))

func capture_problem(name: String, fragment: String) -> void:
    var outline_was_open: bool = editor.outline_visible
    if outline_was_open:
        editor.toggle_pane("right")
    for index in editor.problems.item_count:
        var item: Variant = editor.problems.get_item_metadata(index)
        if item is Dictionary and str(item.message).contains(fragment):
            editor.navigate_problem(index)
            await process_frame
            await process_frame
            editor.code.scroll_vertical = maxi(0, int(item.line) - 4)
            editor.code.scroll_horizontal = 0
            break
    await capture(name)
    if outline_was_open:
        editor.toggle_pane("right")

func change(tag: String, expected: String, archive := "", binary := "") -> bool:
    var requests := request_set()
    phases.clear()
    trust_seen = false
    process_frame.connect(observe)
    var chosen := await choose(tag, archive, binary)
    var dialog = app.toolchain_change_dialog
    if chosen and dialog != null and dialog.visible:
        confirm(dialog, "confirm_toolchain_change")
    var settled := await until(func(): return not app.busy and app.status.contains(expected), 60)
    process_frame.disconnect(observe)
    print("  activation outcome=", app.status, " phase_count=", phases.size(), " request_count=", request_set().size() - requests.size(), " trust=", trust_seen)
    return chosen and settled and phases.is_empty() and request_set() == requests and not trust_seen

func audited_analysis(fragment: String, span: String) -> bool:
    if not await until(func(): return editor.semantic_report.get("status") == "ok" and not problem(fragment).is_empty()):
        return false
    var item := problem(fragment)
    var client = editor.diagnostics_client
    var options: Dictionary = client.request
    var record := manifest()
    var line: String = editor.code.get_line(int(item.line) - 1)
    var range_text := line.substr(int(item.column) - 1, int(item.get("end_column", item.column)) - int(item.column))
    print("  worker sdk=", client.snapshot.mirror_tag, " digest=", options.diagnostic_context.sdk_revision, " diagnostic=", item.message)
    return client.pid > 0 and OS.is_process_running(client.pid) and client.snapshot.mirror_tag == NEW \
        and options.diagnostic_context.sdk_revision == record.sdk.sha256 \
        and client.snapshot.mirror_lock.engine == record.engine \
        and projects.Archive.audit(client.snapshot.mirror.path_join(projects.LAYOUT), record.sdk.files) \
        and (span.is_empty() or span == range_text)

func execute(action: String, settle: Callable) -> bool:
    app.call(action)
    if app.trust_dialog.visible:
        confirm(app.trust_dialog, "confirm_action")
    return await until(settle, 90)

func guard_failure(tag: String, expected: String, archive := "", binary := "") -> bool:
    var prior := bytes(LOCK)
    var paths := [SOURCE, "project.godot", GENERATED + "Counter.gd", GENERATED + "Counter.gd.map.json",
        GENERATED + "Counter.gd.uid", GENERATED + "launch.tscn", ".godot/global_script_class_cache.cfg", ".godot/uid_cache.bin"]
    var previous := paths.map(bytes)
    var settled := await change(tag, expected, archive, binary)
    return settled and bytes(LOCK) == prior and paths.map(bytes) == previous \
        and verified(str(JSON.parse_string(prior.get_string_from_utf8()).sdk.tag)) \
        and not DirAccess.dir_exists_absolute(project.path_join(projects.LOCK))

func restart() -> void:
    project = profile.path_join("Unknown Counter")
    app.request_open(project)
    if check("new IDE process reopens after explicit failed Build", await until(func():
            return app.editing and not app.busy and app.project_path == project and not app.opening_editor, 90)):
        editor = app.editor
        check("restarted IDE preserves exact beta.68 and reports the saved error", verified(NEW) and await audited_analysis("material_overlay", "{32}"))

func baseline() -> void:
    if not check("baseline creates a locked beta.67 Counter", await create("Baseline Counter", OLD)):
        return
    save_source(fixture(JUNK))
    var prior := bytes(LOCK)
    process_frame.connect(observe)
    await choose(NEW)
    check("baseline asks to validate through its execution dialog", app.trust_dialog.visible)
    confirm(app.trust_dialog, "confirm_action")
    check("baseline rejects the upgrade and retains beta.67 bytes", await until(func(): return not app.busy and app.status.contains("Previous toolchain retained."), 90)
        and verified(OLD) and prior == bytes(LOCK) and phases.has("Build"))
    process_frame.disconnect(observe)
    print("  baseline outcome=", app.status, " phases=", phases)
    await capture("baseline-rejection")

func acceptance() -> void:
    if not check("beta.67 Counter begins without a prior build", await create("Unknown Counter", OLD) and bytes(GENERATED + "Counter.gd").is_empty()):
        return
    save_source(fixture(JUNK))
    var invalid := bytes(SOURCE)
    if check("saved unknown property switches to beta.68 with zero execution launches", await change(NEW, "Activated SDK") and verified(NEW)):
        check("lock and authored bytes are unchanged by live analysis", invalid == bytes(SOURCE) and await audited_analysis("junk", "junk")
            and verified(NEW) and not FileAccess.file_exists(project.path_join(MARKER)) and bytes(GENERATED + "Counter.gd").is_empty())
        app.leave_project_tools()
        await capture_problem("activated-unknown-property", "junk")
    app.build_project()
    check("explicit Build still requires trust and starts no process before consent", app.trust_dialog.visible and app.worker == null)
    confirm(app.trust_dialog, "confirm_action")
    check("explicit failed Build diagnoses junk and keeps beta.68", await until(func(): return not app.busy and app.status.contains("Build rejected"), 90)
        and editor.builds.any(func(item): return str(item.message).contains("junk")) and verified(NEW)
        and bytes(GENERATED + "Counter.gd").is_empty())
    save_source(fixture(""))
    check("repair builds fresh beta.68 artifacts and runs the Counter", await execute("run_project", func():
        return not app.busy and app.running and FileAccess.file_exists(project.path_join(MARKER))) and verified(NEW) and not bytes(GENERATED + "Counter.gd").is_empty())
    app.change_toolchain(pair(OLD), {})
    check("the IDE blocks a change while it owns a running application", app.status.contains("active project session") and verified(NEW))
    app.stop_project()
    await until(func(): return not app.running and not app.busy)
    app.return_from_run()
    var original := project
    var original_source := bytes(SOURCE)
    var original_generated := bytes(GENERATED + "Counter.gd")
    var original_config := bytes("project.godot")
    DirAccess.make_dir_absolute(project.path_join("assets"))
    put("assets/keep.txt", "authored asset")
    check("clean built project downgrades without execution or stale outputs", await change(OLD, "Activated SDK") and verified(OLD)
        and bytes(GENERATED + "Counter.gd").is_empty() and bytes(GENERATED + "Counter.gd.map.json").is_empty()
        and bytes(GENERATED + "launch.tscn").is_empty() and not bytes(GENERATED + "Counter.gd.uid").is_empty()
        and not DirAccess.dir_exists_absolute(project.path_join(".godot")) and bytes(SOURCE) == original_source
        and bytes("project.godot") == original_config and bytes("assets/keep.txt").get_string_from_utf8() == "authored asset")
    check("clean upgrade launches zero application workers", await change(NEW, "Activated SDK") and verified(NEW)
        and bytes(GENERATED + "Counter.gd").is_empty())
    app.leave_project_tools()
    check("explicit Build repopulates retired artifacts", await execute("build_project", func(): return not app.busy and app.status == "Build passed.")
        and bytes(GENERATED + "Counter.gd") == original_generated)
    save_source(fixture(MATERIAL))
    var committed := bytes(LOCK)
    check("a new explicit compiler error after clean activation preserves the committed lock", await execute("build_project", func():
        return not app.busy and app.status.contains("Build rejected")) and verified(NEW) and bytes(LOCK) == committed
        and bytes(GENERATED + "Counter.gd") == original_generated and editor.builds.any(func(item): return str(item.message).contains("material_overlay")))
    await capture_problem("explicit-failed-build", "material_overlay")
    DirAccess.remove_absolute(project.path_join(MARKER))
    check("Run with the saved compiler error launches no application", await execute("run_project", func():
        return not app.busy and app.run_state == "Error") and not app.running and app.game == null
        and not FileAccess.file_exists(project.path_join(MARKER)) and verified(NEW))
    app.return_from_run()

    for scenario in [["Material Counter", MATERIAL, "material_overlay", "{32}"], ["Syntax Counter", SYNTAX, "Expected a quoted string", ""]]:
        if check(scenario[0] + " starts with beta.67", await create(scenario[0], OLD)):
            save_source(fixture(scenario[1]))
            var saved := bytes(SOURCE)
            check(scenario[0] + " activates first and diagnoses the unchanged source", await change(NEW, "Activated SDK")
                and verified(NEW) and await audited_analysis(scenario[2], scenario[3]) and bytes(SOURCE) == saved
                and not FileAccess.file_exists(project.path_join(MARKER)))
            if scenario[1] == MATERIAL:
                var downgraded := await change(OLD, "Activated SDK")
                # Match a native focus refresh while Project Settings still covers Code.
                editor.refresh(true)
                check("downgrade discards the previous semantic problem and uses beta.67 coverage", downgraded
                    and verified(OLD) and await until(func(): return editor.semantic_report.get("status") == "capability_unavailable")
                    and problem("material_overlay").is_empty() and bytes(SOURCE) == saved)

    if not check("transaction fixture starts on beta.67", await create("Install Guards", OLD)):
        return
    check("corrupt candidate archive preserves exact prior lock and installed bytes", await guard_failure(NEW, "checksum", profile.path_join("corrupt.zip")))
    check("a local Godot file with the wrong digest is rejected", await guard_failure(NEW, "editor checksum", "", profile.path_join("corrupt.zip")))
    var installed := bytes(LOCK)
    await choose(NEW)
    confirm(app.toolchain_change_dialog, "cancel_toolchain_change")
    check("cancelling confirmation leaves the prior installation intact", bytes(LOCK) == installed and verified(OLD) and not app.busy)
    await choose(NEW)
    confirm(app.toolchain_change_dialog, "confirm_toolchain_change")
    app.cancel_transfer()
    check("cancelling acquisition leaves the locking state untouched", await until(func(): return not app.busy and app.status.contains("cancelled"))
        and verified(OLD) and bytes(LOCK) == installed)
    var persisted := FileAccess.get_file_as_string(project.path_join(LOCK))
    await choose(NEW)
    put(LOCK, persisted + "\n")
    confirm(app.toolchain_change_dialog, "confirm_toolchain_change")
    check("stale manifest bytes block activation", app.status.contains("lock changed") and verified(OLD) and bytes(LOCK).get_string_from_utf8() == persisted + "\n")
    put(LOCK, persisted)
    await choose(NEW)
    var moved := project + "-moved"
    DirAccess.rename_absolute(project, moved)
    projects.create({"target": project, "existing": false, "marker": "", "name": "Replacement", "entry": SOURCE, "engine": app.Platform.pin()},
        JSON.parse_string(persisted).sdk, projects.locked_contents(JSON.parse_string(persisted).sdk, app.client.cache).data, app.payload)
    confirm(app.toolchain_change_dialog, "confirm_toolchain_change")
    check("replaced directory blocks activation of both directories", app.status.contains("directory or lock changed") and verified(OLD)
        and FileAccess.get_file_as_string(moved.path_join(LOCK)) == persisted)
    files.remove_tree(project)
    DirAccess.rename_absolute(moved, project)
    editor.refresh()

    var lease = load("res://src/generated/RunLease.gd")
    check("active Run lease blocks activation", lease.record(project, OS.get_process_id(), "native-acceptance")
        and await guard_failure(NEW, "active Run"))
    lease.release(project, "native-acceptance")
    var candidate := pair(NEW)
    candidate.pin = candidate.pin.duplicate()
    candidate.pin.sha256 = "0".repeat(64)
    app.change_toolchain(candidate, {})
    check("unreviewed engine pair is rejected", app.status.contains("reviewed toolchain") and verified(OLD))

    var record := manifest()
    var library_path := "src/estragon_library"
    var library_source := "extends RefCounted\n"
    record.runtime_library = {"schema": 1, "sha256": "1".repeat(64),
        "package": {"schema": 1, "id": "fixture", "version": "1.0.0", "sdk": OLD,
            "godot": record.engine.version, "license": "MIT"},
        "files": {"LICENSE": "2".repeat(64), "src/Fixture.gogo": library_source.sha256_text()}}
    DirAccess.make_dir_absolute(project.path_join(library_path))
    put(library_path.path_join("Fixture.gogo"), library_source)
    check("fixture uses a valid locked library inventory", files.write_json(project.path_join(LOCK), record)
        and projects.Library.audit(project, record.runtime_library))
    await choose(NEW)
    check("incompatible locked library blocks activation and preserves its source", app.status.contains("runtime library")
        and verified(OLD) and bytes(library_path.path_join("Fixture.gogo")).get_string_from_utf8() == library_source)
    put(LOCK, persisted)
    files.remove_tree(project.path_join(library_path))


    app.leave_project_tools()
    check("old-version Build creates the rollback fixture", await execute("build_project", func(): return not app.busy and app.status == "Build passed.")
        and not bytes(GENERATED + "launch.tscn").is_empty())
    # A read-only generated directory fails publication after the old addon
    # and engine cache have already been moved into the private stage.
    var generated := project.path_join(GENERATED.trim_suffix("/"))
    var permissions := FileAccess.get_unix_permissions(generated)
    FileAccess.set_unix_permissions(generated, 365) # Unix 0555
    check("filesystem failure rolls back staged addon/cache and preserves generated bytes", await guard_failure(NEW, "Previous toolchain retained"))
    FileAccess.set_unix_permissions(generated, permissions)
    if OS.get_name() == "macOS":
        var lock_path := project.path_join(LOCK)
        var frozen := OS.execute("/usr/bin/chflags", ["uchg", lock_path]) == 0
        var restored := await guard_failure(NEW, "Could not publish the selected toolchain lock") if frozen else false
        OS.execute("/usr/bin/chflags", ["nouchg", lock_path])
        check("atomic manifest publication failure rolls back all moves", restored)

    app.leave_project_tools()
    editor.code.insert_text_at_caret("\n# recovery draft")
    editor.sync_current_buffer()
    var dirty := bytes(SOURCE)
    await choose(NEW)
    check("unsaved draft prevents acquisition and preserves disk source", app.status.contains("recovery drafts") and verified(OLD) and bytes(SOURCE) == dirty)
    put(SOURCE, dirty.get_string_from_utf8() + "\n# external source")
    editor.refresh()
    await choose(NEW)
    check("recovery conflict prevents activation", app.status.contains("recovery drafts") and verified(OLD)
        and editor.documents.entries[SOURCE].conflict and bytes(SOURCE).get_string_from_utf8().ends_with("# external source"))
    check("other project keeps its committed lock, SDK and authored state", projects.manifest(original).sdk.tag == NEW
        and FileAccess.get_file_as_bytes(original.path_join(LOCK)) == committed
        and FileAccess.get_file_as_string(original.path_join(SOURCE)).contains(MATERIAL))

func run() -> void:
    var args := OS.get_cmdline_user_args()
    profile = OS.get_environment("ESTRAGON_TOOLCHAIN_PROOF")
    engine = args[1]
    engine_hash = FileAccess.get_sha256(engine)
    projects = load("res://src/generated/Projects.gd")
    files = projects.Files
    app = load("res://src/generated/launch.tscn").instantiate()
    root.size = Vector2i(1360, 920)
    root.add_child(app)
    if check("standalone IDE starts", await until(func(): return not app.startup and app.client != null, 90)):
        app.client.cache = profile.path_join("cache")
        app.known_editors[engine_hash] = engine
        app.session.values.offline = true
        app.session.values.reopen_project = false
        app.offline = true
        match OS.get_environment("ESTRAGON_TOOLCHAIN_PHASE"):
            "baseline":
                await baseline()
            "restart":
                await restart()
            _:
                await acceptance()
    if editor != null:
        editor.pause_analysis()
    print("QA failures=", failures)
    await create_timer(0.25).timeout
    quit(mini(failures, 1))
`);

for (const phase of mode ? ["baseline"] : ["acceptance", "restart"]) {
  const native = spawnSync(engine, ["--path", host, "--audio-driver", "Dummy", "--script", replay,
    "--", bootstrap, engine], {
    env: { ...process.env, ESTRAGON_TOOLCHAIN_PROOF: output, ESTRAGON_TOOLCHAIN_PHASE: phase,
      XDG_DATA_HOME: join(output, "data"), XDG_CONFIG_HOME: join(output, "config"),
      XDG_CACHE_HOME: join(output, "cache-home") },
    stdio: "inherit", timeout: 540_000,
  });
  if (native.error || native.status !== 0) throw new Error(`Native ${phase} replay failed: ${native.error ?? native.status}`);
}
