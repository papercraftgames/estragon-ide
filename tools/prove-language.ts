import assert from "node:assert/strict";
import { sdkName } from "./dist-pins.ts";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { isAbsolute, join } from "node:path";

const [engine, bootstrap, fixture, archive, version = sdkName.slice("estragon-".length, -".zip".length)] = process.argv.slice(2);
assert([engine, bootstrap, fixture].every(path => path && isAbsolute(path)),
  "Usage: prove-language.ts ABSOLUTE_ENGINE ABSOLUTE_BOOTSTRAP NEW_FIXTURE [TARGET_ZIP SDK_VERSION]");
assert(!archive || (isAbsolute(archive) && ["0.1.0-beta.61", "0.1.0-beta.62", "0.1.0-beta.63", "0.1.0-beta.64", "0.1.0-beta.65", "0.1.0-beta.66", "0.1.0-beta.67", "0.1.0-beta.68"].includes(version)));
mkdirSync(fixture);
mkdirSync(join(fixture, "src"));
writeFileSync(join(fixture, "project.godot"), "config_version=5\n[application]\nconfig/name=\"Language proof\"\n");
copyFileSync(join(bootstrap, "gogo.config.json"), join(fixture, "gogo.config.json"));
execFileSync("unzip", ["-q", archive ?? join(bootstrap, "estragon.zip"), "-d", fixture]);
const env = { ...process.env, XDG_DATA_HOME: join(fixture, "data"),
  XDG_CONFIG_HOME: join(fixture, "config"), XDG_CACHE_HOME: join(fixture, "cache") };
for (const path of [env.XDG_DATA_HOME, env.XDG_CONFIG_HOME, env.XDG_CACHE_HOME]) mkdirSync(path);

function ask(name: string, authored: string, prefix: string, operation = "completion", symbol = "") {
  const row = authored.split("\n").findIndex(line => line.includes(prefix));
  const line = authored.split("\n")[row];
  assert(line);
  const column = [...line.slice(0, line.indexOf(prefix) + prefix.length)].length;
  const request = join(fixture, name + "-request.json");
  const reply = join(fixture, name + "-reply.json");
  writeFileSync(join(fixture, "src/View.gogo"), authored);
  const digest = createHash("sha256").update(authored).digest("hex");
  writeFileSync(request, JSON.stringify({ protocol: 2, request_id: name, source: "src/View.gogo", digest, operation, symbol, row, column }));
  execFileSync(engine, ["--headless", "--path", fixture, "--script", join(bootstrap, "language-worker.gd"),
    "--log-file", join(fixture, name + ".log"), "--", request, reply], { env, timeout: 15000 });
  const data = JSON.parse(readFileSync(reply, "utf8"));
  assert.equal(data.protocol, 2);
  assert.equal(data.request_id, name);
  assert.equal(data.digest, digest);
  assert.equal(data.operation, operation);
  assert.equal(data.sdk, version);
  assert.equal(data.engine, "5b4e0cb0f");
  assert.deepEqual(data.capabilities, ["completion", "imports", "definition", "diagnostics", "symbols", "format", "design", "design_edit"]);
  assert.doesNotMatch(readFileSync(join(fixture, name + ".log"), "utf8"), /(?:SCRIPT )?ERROR:/);
  return data;
}

const addonTag = ask("catalog-alias", "extends Node2D\n\nfunc build_view() -> Element:\n    return <Tex\n", "<Tex");
const text = addonTag.options.find(option => option.insert === "Text");
assert(text?.plan.text.includes('const Text = preload('));
assert(text.plan.text.includes('const Element = preload('));

const element = 'const Element = preload("../../addons/estragon/runtime/composition/element.gd")\n';
const members = ask("property", "extends Control\n" + element +
  'func build_view() -> Element:\n    return <Label text="café" aut\n', " aut");
assert(members.options.some(option => option.insert === "autowrap_mode"));

const signals = ask("signal", "extends Control\n" + element +
  "func build_view() -> Element:\n    return <Button pres\n", " pres");
const pressed = signals.options.find(option => option.insert === "pressed");
assert(pressed);

const expressions = ask("expression", "extends Node2D\nvar rendered_value: int\nfunc update() -> void:\n    self.rendered_\n", "self.rendered_");
const member = expressions.options.find(option => option.insert === "rendered_value");
assert(member);

if (["0.1.0-beta.66", "0.1.0-beta.67", "0.1.0-beta.68"].includes(version)) {
  for (const [receiver, declaration] of [
    ["inferred", "var material := StandardMaterial3D.new()"],
    ["explicit", "var material: StandardMaterial3D = StandardMaterial3D.new()"],
  ]) {
    const authored = `extends Node\nfunc update() -> void:\n    ${declaration}\n    material.`;
    const unfiltered = ask(receiver + "-all-members", authored, "material.").options;
    assert(unfiltered.length > 180);
    assert(unfiltered.findIndex(option => option.insert === "roughness") >= 180);
    const prefixed = ask(receiver + "-prefixed", authored + "rough", "material.rough").options;
    assert(prefixed.some(option => option.insert === "roughness"));
  }
}

if (["0.1.0-beta.67", "0.1.0-beta.68"].includes(version)) {
  const view = "extends Node3D\n" + element +
    'func build_view() -> Element:\n    return <MeshInstance3D id="cube" />\n';
  const ids = ask("observable-id", view + "func inspect() -> void:\n    self.cu\n", "self.cu").options;
  assert(ids.some(option => option.insert === "cube" && option.kind === member.kind));
  assert(ids.some(option => option.insert === "cube_changed" && option.kind === pressed.kind));
  const nativeMembers = ask("observable-id-type", view + "func inspect() -> void:\n    self.cube.me\n", "self.cube.me").options;
  assert(nativeMembers.some(option => option.insert === "mesh"));
}

const source = "extends Control\n" + element +
  'func build_view() -> Element:\n    return <Label text="café ☕" id="score_label" />\nfunc update() -> void:\n    var value = score_label\n';
const location = ask("definition", source, "score_label", "definition", "score_label").location;
assert.equal(location.source, "res://src/View.gogo");
assert.equal(location.row, 3);
assert.equal(location.column, [...source.split("\n")[3].split("id=")[0]].length);
console.log("PASS target SDK tag, alias imports, native property and signal, Gogo expression and Unicode definition");
