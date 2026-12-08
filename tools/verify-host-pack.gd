extends SceneTree
## Inspect resource inventory without instantiating an exported application.

func _initialize() -> void:
	var args := OS.get_cmdline_user_args()
	if args.size() != 2 or not ProjectSettings.load_resource_pack(args[0]):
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
	print("Verified packaged IDE launch, Tree icon, SDK runtime and compiler/editor tooling.")
	quit(0)
