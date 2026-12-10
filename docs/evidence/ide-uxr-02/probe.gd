extends SceneTree

const Workspace = preload("res://src/generated/Workspace.gd")
const Projects = preload("res://src/generated/Projects.gd")
const Catalog = preload("res://src/generated/ReleaseCatalog.gd")
const Store = preload("res://src/generated/CatalogStore.gd")
const Native = preload("res://src/generated/NativeToolchain.gd")
const Files = preload("res://src/generated/ProjectFiles.gd")
const Platform = preload("res://src/generated/HostPlatform.gd")

var ws: Workspace
var work := OS.get_environment("UXR_PROOF")
var mode := OS.get_environment("UXR_MODE")
var first: String
var second: String
var failures := 0
var transfers: Array[String] = []

func _initialize() -> void:
    run.call_deferred()

func check(value: bool, description: String) -> bool:
    print(("PASS " if value else "FAIL ") + description)
    if not value:
        failures += 1
    return value

func until(description: String, predicate: Callable, timeout := 45000) -> bool:
    var end := Time.get_ticks_msec() + timeout
    while not predicate.call() and Time.get_ticks_msec() < end:
        await create_timer(0.08).timeout
    return check(predicate.call(), description)

func capture(name: String) -> void:
    await create_timer(0.25).timeout
    RenderingServer.force_draw()
    check(root.get_texture().get_image().save_png(work.path_join(name + ".png")) == OK, name + " screenshot")

func tag(path: String) -> String:
    return Projects.manifest(path).get("sdk", {}).get("tag", "")

func approve() -> bool:
    if not check(ws.trust_dialog.visible, "Explicit trust confirmation"):
        return false
    ws.trust_dialog.hide()
    ws.confirm_action()
    return true

func finish() -> void:
    if failures:
        printerr("FAIL integration, workspace status: ", ws.status)
        quit(1)
    else:
        ws.close_workspace()

func create(name: String) -> void:
    ws.name_input.text = name
    ws.parent_input.text = work
    ws.create_mode.select(0)
    ws.create_project()

func select(tag_name: String) -> void:
    for index in ws.exact_rows.size():
        if ws.exact_rows[index].tag == tag_name:
            ws.release_list.select(index + 1)
            ws.select_release(index + 1)
            return

func switch_to(project: String, target: String, expected: String) -> bool:
    if ws.project_path != project:
        ws.show_manager()
        ws.show_project(project)
        if not await until("Exact project opens before switch", func(): return not ws.busy):
            return false
    select(target)
    ws.change_toolchain()
    if not approve():
        return false
    if not await until("Switch validation completed", func(): return not ws.busy, 105000):
        return false
    check(tag(project) == expected, "Switch retained exact expected lock " + expected)
    return failures == 0

func capture_overview() -> void:
    ws.show_engine_tools()
    ws.toolchains_view.installed.button_pressed = true
    ws.toolchains_view.show_installed()
    check(not ws.toolchains_view.offered.button_pressed, "Only Installed is selected")
    ws.change_preference("theme", "Light")
    ws.change_preference("zoom", 1.0)
    root.size = Vector2i(1440, 900)
    await capture("toolchains-light")
    ws.change_preference("theme", "Dark")
    await capture("toolchains-dark")
    ws.change_preference("zoom", 1.25)
    root.size = Vector2i(1024, 768)
    await capture("toolchains-dark-smaller")
    ws.change_preference("theme", "Light")
    await capture("toolchains-light-smaller")
    ws.toolchains_view.offered.button_pressed = true
    ws.toolchains_view.show_available()
    check(not ws.toolchains_view.installed.button_pressed, "Only Available is selected")
    await capture("toolchains-available-light")
    ws.toolchain_policy()
    await capture("policy-light-smaller")
    ws.change_preference("zoom", 0.0)
    ws.manager_command()

func run() -> void:
    first = work.path_join("First")
    second = work.path_join("Second")
    ws = load("res://src/generated/launch.tscn").instantiate()
    root.add_child(ws)
    if not await until("Native workspace ready", func(): return not ws.startup):
        finish()
        return
    if mode == "offline":
        check(Catalog.revision() == 2 and not Catalog.sdk("v0.1.0-beta.62").is_empty(), "Authenticated catalog survives offline restart")
        var first_pair := Catalog.exact(tag(first), Projects.manifest(first).engine)
        var manual := work.path_join(Catalog.asset_name(first_pair.tag))
        var cached_first: String = ws.client.cache.path_join(first_pair.sdk.sha256 + ".zip")
        check(DirAccess.copy_absolute(cached_first, manual) == OK
            and Files.write_bytes(manual + ".sha256", (first_pair.sdk.sha256 + "\n").to_utf8_buffer()),
            "Prepared a disposable copy of the verified official ZIP and matching SHA-256 file")
        ws.begin_setup("install", first_pair, {"zip": manual}, false, true)
        check(not ws.busy and ws.status.contains("Verified SDK"), "Manual official ZIP and checksum work offline")
        ws.show_project(first)
        if not await until("Offline first exact pair resolved", func(): return not ws.busy):
            finish()
            return
        check(tag(first) == "v0.1.0-beta.61" and ws.status.contains("ready"), "First project retains beta.61 offline")
        ws.show_project(second)
        if await until("Offline second exact pair resolved", func(): return not ws.busy):
            check(tag(second) == "v0.1.0-beta.62" and ws.status.contains("ready"), "Second project retains beta.62 offline")
            check(ws.game == null and ws.worker == null, "Opening source starts no trusted worker")
            ws.show_editor()
            ws.run_project()
            if approve() and await until("Locked project runs offline after explicit trust", func(): return ws.game != null and ws.game.alive(), 105000):
                check(ws.record.sdk.tag == "v0.1.0-beta.62", "Run uses the exact second project SDK")
                ws.stop_project()
                check(await until("Owned project stopped", func(): return ws.game == null and not ws.running), "Run and Stop preserved")
        finish()
        return
    if mode == "tampered":
        check(Catalog.revision() == 1 and Catalog.sdk("v0.1.0-beta.62").is_empty(), "Tampered local catalog rejected on restart")
        finish()
        return
    if mode == "visual":
        await capture_overview()
        finish()
        return

    ws.setup.progress.connect(func(message: String): transfers.append(message); print("SETUP " + message))
    check(Catalog.revision() == 1 and ws.chosen_pair().tag == "v0.1.0-beta.61", "Fixture installed with reviewed beta.61 as the only eligible SDK")
    check(not ws.client.cached("v0.1.0-beta.61") and not FileAccess.file_exists(Native.editor_path()), "Cold profile has no engine or project SDK")
    check(Catalog.newest({"tag": "v0.1.0-beta.62"}, {"tag": "v0.1.0-beta.9"})
        and Catalog.newest({"tag": "v0.1.0"}, {"tag": "v0.1.0-beta.62"}), "Numeric prerelease ordering and stable precedence")

    create("Cancelled")
    if not await until("Cold setup starts the real editor download", func(): return ws.toolchain.request != null):
        finish()
        return
    ws.cancel_transfer()
    check(await until("Cancel releases acquisition state", func(): return not ws.busy), "Cancellation returned to manager")
    check(not DirAccess.dir_exists_absolute(work.path_join("Cancelled")) and ws.toolchain.stage.is_empty(), "Cancel left no destination or owned staging directory")

    create("First")
    if not await until("Cold create completed from official artifacts", func(): return not ws.busy, 150000):
        finish()
        return
    if not check(tag(first) == "v0.1.0-beta.61" and ws.status.contains("Project ready"), "First project is pinned to beta.61"):
        finish()
        return
    check(Projects.verify_engine(Native.editor_path(), Projects.manifest(first).engine), "Downloaded editor executable matches exact platform and build")
    check(ws.client.cached("v0.1.0-beta.61") and Native.template_path(false).is_empty(), "SDK cached and export templates still on demand")

    ws.show_manager()
    var update: Variant = Files.read_json(work.path_join("github-response.json"))
    var bad := update.duplicate(true) as Dictionary
    bad.sha = "0000000000000000000000000000000000000000"
    check(not ws.client.store.accept_https(bad).is_empty() and Catalog.revision() == 1, "Tampered Git blob rejected")
    check(not ws.client.store.accept_https({"schema": 1}).is_empty(), "Unrecognized envelope rejected")
    ws.cancel_transfer()
    ws.refresh_catalog()
    if not check(ws.client.phase == "compatibility" and ws.client.request != null, "Canonical compatibility request started"):
        finish()
        return
    var compatibility_request := ws.client.request
    compatibility_request.cancel_request()
    ws.client.completed(HTTPRequest.RESULT_SUCCESS, 200, [], JSON.stringify(update).to_utf8_buffer(), compatibility_request)
    check(Catalog.revision() == 2, "GitHub Contents fixture accepted with the reviewed beta.62 artifact")
    check(await until("Official release discovery finished", func(): return not ws.catalog_refreshing), "New revision offered through catalog refresh")
    check(ws.chosen_pair().tag == "v0.1.0-beta.62", "Same host resolves beta.62 after the data-only update")
    check(not Catalog.extends_catalog(Catalog.load_bundled(), Catalog.current()), "Older catalog revision cannot replace the current one")
    check(Catalog.exact("v999.0.0", Projects.manifest(first).engine).is_empty(), "Unknown SDK has no reviewed pair")

    transfers.clear()
    ws.toggle_offline()
    create("Missing")
    if await until("Missing offline dependency stops setup", func(): return not ws.busy):
        check(ws.status.contains("Offline") and not DirAccess.dir_exists_absolute(work.path_join("Missing")), "Missing offline SDK reported without project creation")
    ws.toggle_offline()
    ws.change_preference("auto_download", false)
    create("Disabled")
    if await until("Automatic acquisition can be disabled", func(): return not ws.busy):
        check(ws.status.contains("disabled") and not DirAccess.dir_exists_absolute(work.path_join("Disabled")), "Policy blocks only missing downloads")
    ws.change_preference("auto_download", true)

    var pair := ws.chosen_pair()
    var corrupt := work.path_join(Catalog.asset_name(pair.tag))
    Files.write_bytes(corrupt, "not an archive".to_utf8_buffer())
    Files.write_bytes(corrupt + ".sha256", (pair.sdk.sha256 + "\n").to_utf8_buffer())
    ws.begin_setup("install", pair, {"zip": corrupt}, false, true)
    check(not ws.busy and not ws.client.cached(pair.tag) and ws.status.contains("SHA-256"), "Corrupt local SDK rejected despite a matching checksum file")
    ws.begin_setup("install", pair, {"engine_archive": corrupt}, true)
    if await until("Local engine verification finished", func(): return not ws.busy):
        check(ws.status.contains("did not match") and ws.toolchain.stage.is_empty()
            and Projects.verify_engine(Native.editor_path(), pair.pin), "Corrupt engine archive leaves its verified cache intact")

    ws.begin_setup("install", pair, {}, false, true)
    if not check(ws.client.phase == "checksum" and ws.client.request != null, "SDK checksum request started before rate-limit fixture"):
        finish()
        return
    var denied := ws.client.request
    denied.cancel_request()
    ws.client.completed(HTTPRequest.RESULT_SUCCESS, 429, ["Retry-After: 60"], PackedByteArray(), denied)
    check(not ws.busy and ws.status.contains("Retry after 60") and not ws.client.cached(pair.tag),
        "Rate-limit response releases setup, preserves cache and shows retry interval")

    create("Second")
    if not await until("Second automatic create completed", func(): return not ws.busy, 90000):
        finish()
        return
    if not check(tag(second) == "v0.1.0-beta.62" and tag(first) == "v0.1.0-beta.61", "Two independently locked official SDK versions"):
        finish()
        return
    check(not "Downloading Godot engine" in "|".join(transfers), "Second project reused the verified editor")
    check(ws.client.cached("v0.1.0-beta.62"), "Official beta.62 verified and cached")
    ws.show_manager()
    create("Cached")
    if await until("Cached create completed", func(): return not ws.busy):
        check(tag(work.path_join("Cached")) == "v0.1.0-beta.62" and ws.client.request == null and ws.toolchain.request == null,
            "Another project reused both exact artifacts")
    if not await switch_to(second, "v0.1.0-beta.61", "v0.1.0-beta.61"):
        finish()
        return
    if not await switch_to(second, "v0.1.0-beta.62", "v0.1.0-beta.62"):
        finish()
        return

    var source := second.path_join("src/Counter.gogo")
    var lock := second.path_join(Projects.MANIFEST)
    var installed := second.path_join("addons/estragon/plugin.cfg")
    var generated := second.path_join("src/generated/Counter.gd")
    var original := FileAccess.get_file_as_bytes(source)
    var lock_before := FileAccess.get_sha256(lock)
    var sdk_before := FileAccess.get_sha256(installed)
    var generated_before := FileAccess.get_sha256(generated)
    Files.write_bytes(source, "extends\n".to_utf8_buffer())
    await switch_to(second, "v0.1.0-beta.61", "v0.1.0-beta.62")
    check(lock_before == FileAccess.get_sha256(lock) and sdk_before == FileAccess.get_sha256(installed)
        and generated_before == FileAccess.get_sha256(generated) and ws.status.contains("Previous toolchain retained"), "Failed switch rolled back lock, SDK and generated script")
    check(FileAccess.get_file_as_string(source) == "extends\n", "Switch did not overwrite the authored source")
    Files.write_bytes(source, original)
    ws.toggle_offline()
    finish()
