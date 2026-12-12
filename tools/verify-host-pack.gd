extends SceneTree
## Inspect resource inventory without instantiating an exported application.

func _initialize() -> void:
	var args := OS.get_cmdline_user_args()
	if args.size() != 3 or not ProjectSettings.load_resource_pack(args[0]):
		push_error("Could not load the packaged host resources.")
		quit(1)
		return
	if not ResourceLoader.exists("res://src/generated/launch.tscn", "PackedScene") \
			or not ResourceLoader.exists("res://src/generated/Workspace.gd", "Script") \
			or not ResourceLoader.exists("res://addons/estragon/runtime/composition/element.gd", "Script") \
			or not DirAccess.dir_exists_absolute("res://addons/estragon/compiler") \
			or not DirAccess.dir_exists_absolute("res://addons/estragon/editor") \
			or FileAccess.file_exists("res://src/Workspace.gogo"):
		push_error("The exported IDE is missing its native host or SDK tooling, or contains authored input.")
		quit(1)
		return
	if FileAccess.get_sha256("res://assets/estragon-tree.png") != args[1]:
		push_error("The exported IDE is missing the raw native Tree icon.")
		quit(1)
		return
	if not FileAccess.file_exists("res://toolchains.json") \
			or not ResourceLoader.exists("res://assets/estragon-black.svg", "Texture2D") \
			or not ResourceLoader.exists("res://assets/estragon-white.svg", "Texture2D") \
			or DirAccess.dir_exists_absolute("res://docs/design/approved-ux"):
		push_error("The exported IDE has incorrect branding or contains the design reference.")
		quit(1)
		return
	if not verify_renderer(args[2]):
		push_error("The exported IDE has unexpected renderer, driver or idle settings.")
		quit(1)
		return
	print("Verified packaged IDE launch, Tree icon, SDK tooling and %s with the default driver." % args[2])
	quit(0)

func verify_renderer(expected: String) -> bool:
	var config := FileAccess.open("res://project.binary", FileAccess.READ)
	if config == null or config.get_buffer(4).get_string_from_ascii() != "ECFG":
		return false
	# Godot omits project settings equal to its defaults from exported packs.
	var method: String = ProjectSettings.get_setting("rendering/renderer/rendering_method")
	var low_processor_mode := false
	var boot_image_disabled := false
	for index in range(config.get_32()):
		var key := config.get_buffer(config.get_32()).get_string_from_utf8()
		var value := config.get_buffer(config.get_32())
		if key == "rendering/renderer/rendering_method":
			method = str(bytes_to_var(value))
		elif key == "application/run/low_processor_mode":
			low_processor_mode = bytes_to_var(value) == true
		elif key == "application/boot_splash/show_image":
			boot_image_disabled = bytes_to_var(value) == false
		elif key.begins_with("rendering/renderer/rendering_method.") \
				or key.begins_with("rendering/rendering_device/driver") \
				or key.begins_with("rendering/gl_compatibility/driver"):
			return false
	return method == expected and low_processor_mode and boot_image_disabled
