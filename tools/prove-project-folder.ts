import assert from "node:assert/strict";
import { execFileSync, spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { isAbsolute, join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";

const [engine, host, work, sdk61, sdk62, editorZip] = process.argv.slice(2);
// The manager buttons use the centered 960×650 client on 1280×900 Openbox.
assert([engine, host, work, sdk61, sdk62, editorZip].every(path => path && isAbsolute(path)) && process.env.DISPLAY,
  "Usage: prove-project-folder.ts ENGINE BOOTSTRAPPED_HOST NEW_WORK SDK61_ZIP SDK62_ZIP EDITOR_ZIP");
mkdirSync(work);
const direct = join(work, "Exact Folder");
const occupied = join(work, "Occupied Folder");
const parent = join(work, "Parent Folder");
const legacy = join(work, "Legacy Folder");
for (const path of [direct, occupied, parent, legacy]) mkdirSync(path);
writeFileSync(join(occupied, ".keep"), "unrelated\n");
writeFileSync(join(legacy, "estragon.ide.json"), '{"schema":1}\n');
const data = join(work, "data");
const user = join(data, "godot/app_userdata/Estragon IDE Proof");
mkdirSync(user, { recursive: true });
writeFileSync(join(user, "preferences.json"), JSON.stringify({ offline: true }));
const payload = join(host, "bootstrap");
const app = spawn(engine, ["--path", join(host, "IDE host"), "--audio-driver", "Dummy", "--log-file",
  join(work, "ide.log"), "--", payload], {
  env: { ...process.env, HOME: work, XDG_DATA_HOME: data, XDG_CACHE_HOME: join(work, "cache"),
    XDG_CONFIG_HOME: join(work, "config"), ESTRAGON_IDE_WINDOW_DIAGNOSTICS: "1" },
  stdio: "inherit",
});
const run = (command: string, ...args: string[]) => execFileSync(command, args, {
  encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], timeout: 7500,
}).trim();
const x = (...args: (string | number)[]) => run("xdotool", ...args.map(String));
const key = (...args: string[]) => x("key", "--clearmodifiers", ...args);
function type(value: string) { x("type", "--clearmodifiers", "--delay", 0, "--", value); }
function replace(value: string) { key("ctrl+a", "BackSpace"); type(value); }
function screenshot(name: string) {
  const path = join(work, name + ".png");
  run("import", "-window", "root", path);
  return path;
}
function ocr(name: string) { return run("tesseract", screenshot(name), "stdout", "--psm", "11"); }
function locations(name: string) {
  const original = screenshot(name);
  const [width, height] = run("identify", "-format", "%w %h", original).split(" ").map(Number);
  const left = Math.max(0, Math.floor((width - 1000) / 2));
  const top = Math.max(0, Math.floor((height - 700) / 2));
  const clip = join(work, "ocr-cropped.png");
  run("convert", original, "-crop", `${width - 2 * left}x${height - 2 * top}+${left}+${top}`, "+repage", clip);
  return { left, top, rows: run("tesseract", clip, "stdout", "--psm", "11", "tsv").split("\n") };
}
function word(name: string, text: RegExp) {
  const { rows, left, top } = locations(name);
  const fields = rows.map(row => row.split("\t")).find(row => row[0] === "5" && text.test(row[11]));
  return fields && [left + Math.round(+fields[6] + +fields[8] / 2), top + Math.round(+fields[7] + +fields[9] / 2)];
}
async function until<T>(description: string, predicate: () => T | false | undefined, maxTime = 65_000): Promise<T> {
  const end = Date.now() + maxTime;
  while (Date.now() < end) {
    const value = predicate();
    if (value) return value;
    await delay(150);
  }
  throw Error("Timed out waiting for " + description);
}
const seen = (pattern: RegExp, name: string, timeout?: number) => until(pattern.source, () => pattern.test(ocr(name)), timeout);
function visible(pattern: string) {
  try { return x("search", "--onlyvisible", "--name", pattern).split("\n").at(-1); }
  catch { return undefined; }
}
async function clickWord(pattern: RegExp, name: string, dx = 0) {
  const [cx, cy] = await until(pattern.source, () => word(name, pattern));
  x("mousemove", cx + dx, cy, "click", 1);
}
async function clickLine(label: string, name: string) {
  const point = await until(label, () => {
    const { rows, left, top } = locations(name);
    const lines = new Map<string, string[][]>();
    for (const row of rows.map(line => line.split("\t"))) {
      if (row[0] !== "5") continue;
      const id = row.slice(1, 5).join(":");
      const words = lines.get(id) ?? [];
      words.push(row);
      lines.set(id, words);
    }
    const line = [...lines.values()].find(words => words.map(row => row[11]).join(" ") === label);
    if (!line) return;
    return [left + Math.round(+line[0][6] + +line[0][8] / 2), top + Math.round(+line[0][7] + +line[0][9] / 2)];
  });
  x("mousemove", ...point, "click", 1);
}
async function selectDirectory(path: string, parentFolder = false) {
  if (parentFolder) await clickLine("Folder", "browse-parent");
  else x("mousemove", 773, 305, "click", 1);
  await until("native folder picker", () => word("picker", /^Current$/));
  await clickWord(/^Path:?$/, "picker-path", 120);
  replace(path);
  key("Return");
  // The path submission navigates the picker. The explicit action selects it.
  await clickWord(/^Current$/, "picker-select");
}
async function release(version: "61" | "62") {
  await clickWord(version === "62" ? /^release$/ : /^Prerelease$/, "release-selector");
  await clickWord(new RegExp("beta\\." + version), "release-" + version);
}
async function trust(window: string, shortcut: string) {
  x("windowactivate", "--sync", window);
  key(shortcut);
  await until("native trust dialog", () => {
    const original = screenshot("trust-" + shortcut);
    const center = join(work, "trust-cropped.png");
    run("convert", original, "-gravity", "center", "-crop", "600x290+0+0", "+repage", center);
    return /Trust project code|Trust and continue/i.test(run("tesseract", center, "stdout", "--psm", "11"));
  });
  key("Return");
}

try {
  const ide = await until("native IDE", () => visible("^Estragon IDE"));
  x("windowactivate", "--sync", ide);
  await seen(/Project manager/i, "manager");
  x("mousemove", 773, 305, "click", 1);
  await seen(/Select Current Folder/, "picker-cancel");
  key("Escape");
  await seen(/Open an existing managed project/i, "after-picker-cancel");
  await selectDirectory(direct);
  await seen(/Empty folder selected/i, "exact-folder-selected");
  assert.deepEqual(readdirSync(direct), []);

  await clickLine("Get Godot", "get-godot");
  await seen(/Download editor|Install editor ZIP/i, "get-godot-tools");
  key("Escape");
  await seen(/Choose Godot 4\.7\.0/i, "engine-missing");
  await release("62");
  await clickLine("Create", "create-without-engine");
  await seen(/local Godot editor executable/i, "engine-error");
  await clickWord(/^Linux$/, "engine-field");
  const wrongEngine = join(work, "wrong-editor");
  writeFileSync(wrongEngine, "not the pinned editor");
  replace(wrongEngine);
  await clickLine("Create", "create-with-wrong-engine");
  await seen(/editor checksum differs/i, "wrong-engine");
  await clickLine("Get Godot", "get-godot-install");
  await seen(/Install editor ZIP/i, "install-tools");
  await clickWord(/^official$/, "editor-archive-field");
  replace(editorZip);
  await clickLine("Install editor ZIP", "install-editor");
  await until("verified editor persisted", () => {
    const prefs = JSON.parse(readFileSync(join(user, "preferences.json"), "utf8"));
    return String(prefs.engine_path).startsWith(join(work, "cache"));
  }, 120_000);
  key("Escape");
  await seen(/Godot 4.7.0 editor ready/i, "engine-ready");
  await clickLine("Create", "create-without-sdk");
  await seen(/no valid cached ZIP/i, "sdk-error");
  assert.deepEqual(readdirSync(direct), [], "failed acquisition or cancellation left a marker");

  const sdkField = await until("local SDK input", () => word("local-sdk-62", /^Optional$/));
  x("mousemove", ...sdkField, "click", 1);
  replace(sdk62);
  await clickLine("Create", "create-exact");
  await seen(/PROJECT FILES|Counter\.gogo/i, "editor-ready");
  const manifest = join(direct, "estragon.ide.json");
  const lock = JSON.parse(readFileSync(manifest, "utf8"));
  assert.equal(lock.name, "Exact Folder");
  assert.equal(lock.sdk.tag, "v0.1.0-beta.62");
  assert(!existsSync(join(direct, "Exact Folder")));
  assert(!existsSync(join(direct, "src/generated")), "creation executed a build");
  await trust(ide, "F7");
  await seen(/Build passed/i, "native-build", 120_000);
  await trust(ide, "F5");
  const game = await until("Counter game", () => visible("^Estragon Counter"), 120_000);
  x("windowactivate", "--sync", game);
  await seen(/Increment/i, "native-game");
  key("alt+F4");
  await until("game window closed", () => !visible("^Estragon Counter"));
  x("windowactivate", "--sync", ide);
  await seen(/Project exited|Project stopped/i, "game-exit");
  console.log("PASS native folder selection, acquisition failure rollback, exact beta.62 creation, Editor, Build and Run");

  const source = join(direct, "src/Counter.gogo");
  const before = readFileSync(source, "utf8");
  const hash = (value: string) => createHash("sha256").update(value).digest("hex");
  const draft = join(user, "drafts", hash(direct), hash("src/Counter.gogo") + ".json");
  key("alt+2", "ctrl+Home", "Return", "Up");
  type("# active recovery");
  key("alt+m");
  await until("persisted recovery text", () => existsSync(draft) && /active recovery/.test(readFileSync(draft, "utf8")));
  await seen(/Project manager/i, "manager-reopened");
  await selectDirectory(occupied);
  await seen(/contains files/i, "occupied-folder");
  assert.deepEqual(readdirSync(occupied), [".keep"]);
  key("alt+e");
  await seen(/active recovery/i, "recovered-active");
  assert.equal(readFileSync(source, "utf8"), before);
  key("alt+m");
  await selectDirectory(legacy);
  x("mousemove", 866, 305, "click", 1);
  await seen(/supported managed project lock/i, "legacy-refused");
  assert.equal(readFileSync(join(legacy, "estragon.ide.json"), "utf8"), '{"schema":1}\n');
  await selectDirectory(direct);
  x("mousemove", 866, 305, "click", 1);
  await seen(/opened with its existing lock/i, "managed-open");

  await selectDirectory(parent, true);
  await clickWord(/^subfolder$/i, "new-name");
  key("Escape", "Tab");
  replace("New Child");
  await release("61");
  x("mousemove", ...sdkField, "click", 1);
  replace(sdk61);
  await clickLine("Create", "create-child");
  await seen(/PROJECT FILES/i, "child-editor");
  const child = JSON.parse(readFileSync(join(parent, "New Child/estragon.ide.json"), "utf8"));
  assert.equal(child.sdk.tag, "v0.1.0-beta.61");
  assert.deepEqual(readdirSync(occupied), [".keep"]);
  assert.deepEqual(JSON.parse(readFileSync(manifest, "utf8")), lock);
  x("windowactivate", "--sync", ide);
  key("alt+F4");
  await delay(500);
  if (app.exitCode === null) key("alt+F4");
  await until("clean IDE exit", () => app.exitCode === 0);
  console.log("PASS selected unmanaged and legacy folders, active dirty buffer, managed reopen and beta.61 new child");
} finally {
  if (app.exitCode === null) app.kill("SIGTERM");
}
