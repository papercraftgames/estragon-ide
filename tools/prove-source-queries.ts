import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { isAbsolute, join } from "node:path";

const [engine, worker, sandbox, sdk61, sdk62, sdk63] = process.argv.slice(2);
assert([engine, worker, sandbox, sdk61, sdk62, sdk63].every(path => path && isAbsolute(path)),
  "Supply the absolute pinned engine, worker, new sandbox and three verified SDK ZIPs.");
const sha = (text: string) => createHash("sha256").update(text).digest("hex");
mkdirSync(sandbox);
const fixture = {
  "src/Counter.gogo": [
    "extends Node2D",
    'const Element = preload("res://addons/estragon/runtime/composition/element.gd")',
    'const Model = preload("../nested/generated/Model.gd")',
    "@bindable var count: int = 0",
    "var model: Model = Model.new()",
    "",
    "func build_view() -> Element:",
    '    return <Button text={str(self.count)} pressed={increment} />',
    "",
    "func increment() -> void:",
    '    var delta := "☕😀".length()',
    '    count += delta + model.total',
    '    print("delta") # delta',
    "",
    "func independent(delta: int) -> int:",
    "    return delta",
    "",
    "func dynamic(name: String):",
    "    return self.get(name)",
    "",
  ].join("\n"),
  "src/nested/Model.gogo": "extends RefCounted\r\n\r\nvar total: int = 1\r\n",
  "src/nested/Other.gogo": "extends RefCounted\n\nvar total: int = 2\n",
};

for (const [index, sdk] of [sdk61, sdk62, sdk63].entries()) {
  const version = `0.1.0-beta.${61 + index}`;
  const root = join(sandbox, version);
  mkdirSync(join(root, "src", "nested"), { recursive: true });
  writeFileSync(join(root, "project.godot"), 'config_version=5\n[application]\nconfig/name="Source Query Fixture"\n');
  execFileSync("unzip", ["-q", sdk, "-d", root]);
  for (const [path, text] of Object.entries(fixture)) writeFileSync(join(root, path), text);
  const staged = Object.fromEntries(Object.entries(fixture).map(([path, text]) => [path, sha(text)]));
  const snapshot = sha(JSON.stringify(staged));
  let serial = 0;

  function request(path: keyof typeof fixture, row: number, token: string, operation: string, replacement = "") {
    const text = fixture[path];
    const line = text.replaceAll("\r", "").split("\n")[row];
    const column = [...line.slice(0, line.indexOf(token))].length;
    assert(line.includes(token));
    const id = String(++serial);
    const input = join(root, `request-${id}.json`);
    const output = join(root, `reply-${id}.json`);
    writeFileSync(input, JSON.stringify({
      protocol: 2, request_id: id, source: path, digest: staged[path], operation, row, column, replacement,
      semantic_snapshot: snapshot, semantic_revisions: staged,
    }));
    const start = performance.now();
    execFileSync(engine, ["--headless", "--path", root, "--script", worker, "--", input, output], { timeout: 20000 });
    const reply = JSON.parse(readFileSync(output, "utf8"));
    assert.equal(reply.protocol, 2);
    assert.equal(reply.sdk, version);
    assert.equal(reply.engine, "5b4e0cb0f");
    assert.equal(reply.request_id, id);
    assert.equal(reply.digest, staged[path]);
    console.log(version, operation, token, reply.semantic?.status ?? "ordinary language reply", Math.round(performance.now() - start) + " ms");
    if (reply.semantic?.version === 1) {
      assert.equal(reply.semantic.coordinates, "utf32");
      assert.equal(reply.semantic.snapshot, snapshot);
    }
    return reply;
  }

  if (index < 2) {
    assert.equal(request("src/Counter.gogo", 11, "delta", "references").semantic.status, "capability_unavailable");
    assert.equal(request("src/Counter.gogo", 11, "delta", "prepare_rename", "step").semantic.status, "capability_unavailable");
    assert(Array.isArray(request("src/Counter.gogo", 11, "delta", "completion").options));
    continue;
  }

  const local = request("src/Counter.gogo", 11, "delta", "prepare_rename", "step").semantic;
  assert.equal(local.status, "ok");
  assert.equal(local.edits.length, 2);
  assert(local.edits.every(edit => edit.path === "res://src/Counter.gogo" && edit.expected === "delta" && edit.replacement === "step"));
  assert.deepEqual(local.edits.map(edit => edit.range.start.line).sort((a, b) => a - b), [10, 11]);
  for (const edit of local.edits) {
    assert.equal([...fixture["src/Counter.gogo"]].slice(edit.range.start.offset, edit.range.end.offset).join(""), "delta");
  }
  const parameter = request("src/Counter.gogo", 15, "delta", "references").semantic;
  assert.equal(parameter.status, "resolved");
  assert.notEqual(parameter.symbol.id, local.symbol.id);
  assert.equal(parameter.complete, true);
  const parameterRename = request("src/Counter.gogo", 15, "delta", "prepare_rename", "input").semantic;
  assert.equal(parameterRename.status, "ok");
  assert.deepEqual(parameterRename.edits.map(edit => edit.range.start.line).sort((a, b) => a - b), [14, 15]);

  const crossFile = request("src/nested/Model.gogo", 2, "total", "references").semantic;
  assert.equal(crossFile.status, "resolved");
  assert.equal(crossFile.symbol.declaration.revision, sha(fixture["src/nested/Model.gogo"].replaceAll("\r", "")));
  assert(crossFile.references.some(hit => hit.path === "res://src/Counter.gogo" && hit.text === "total"));
  assert(crossFile.references.every(hit => hit.path !== "res://src/nested/Other.gogo"));
  assert(crossFile.limitations.some(item => item.reason === "open_source_inventory"));
  assert(crossFile.limitations.some(item => item.reason === "reflection_or_dynamic_dispatch"));
  assert.equal(request("src/nested/Model.gogo", 2, "total", "prepare_rename", "score").semantic.status, "incomplete");

  const handler = request("src/Counter.gogo", 9, "increment", "references").semantic;
  assert.equal(handler.status, "resolved");
  assert(handler.references.some(hit => hit.range.start.line === 7));
  const bindable = request("src/Counter.gogo", 3, "count", "references").semantic;
  assert.equal(bindable.status, "resolved");
  assert(bindable.references.some(hit => hit.range.start.line === 7));
  assert.equal(request("src/Counter.gogo", 11, "delta", "prepare_rename", "count").semantic.status, "collision");
  assert.equal(request("src/Counter.gogo", 11, "delta", "prepare_rename", "a-b").semantic.status, "invalid_identifier");
  assert.equal(request("src/Counter.gogo", 12, "delta", "references").semantic.status, "unsupported");
  const native = request("src/Counter.gogo", 7, "text", "prepare_rename", "caption").semantic;
  assert.equal(native.status, "unsupported");
  assert.equal(native.reason, "read_only_or_global_declaration");
}
console.log("PASS three exact SDK pins, old capability fallback, shadowing, UTF-32, CRLF, cross-file/GGX references and rename guards");
