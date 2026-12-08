import assert from "node:assert/strict";
import { execFileSync, spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { isAbsolute, join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";

const [engine, work, zip61, zip62] = process.argv.slice(2);
assert(engine && work && zip61 && zip62 && [engine, work, zip61, zip62].every(isAbsolute) && process.env.DISPLAY,
  "Usage: prove-designer.ts ENGINE BOOTSTRAPPED_WORKSPACE BETA61_ZIP BETA62_ZIP");
const evidence = join(work, "design-evidence");
mkdirSync(evidence);
const payload = join(work, "bootstrap");
const mode = process.env.ESTRAGON_DESIGN_PROOF ?? "both";
assert(["both", "2d", "3d"].includes(mode));
const userData = join(work, "data/godot/app_userdata/Estragon IDE Proof");
const hash = (text: string | Buffer) => createHash("sha256").update(text).digest("hex");
const run = (cmd: string, args: string[]) => execFileSync(cmd, args,
  { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], timeout: 8000 }).trim();
const x = (...args: (string | number)[]) => run("xdotool", args.map(String));
const focus = (window: string) => x("windowactivate", "--sync", window);
const click = (window: string, cx: number, cy: number) => window === "root" ?
  x("mousemove", cx, cy, "click", 1) : x("mousemove", "--window", window, cx, cy, "click", 1);
const type = (text: string) => x("type", "--delay", 0, "--clearmodifiers", "--", text);
const key = (...keys: string[]) => x("key", ...keys);
function enter(window: string, cx: number, cy: number, text: string) {
  click(window, cx, cy);
  key("ctrl+a", "BackSpace");
  type(text);
}
function visible(title: string) {
  try { return x("search", "--onlyvisible", "--name", "^" + title).split("\n").at(-1); }
  catch { return undefined; }
}
async function until<T>(what: string, check: () => T | undefined | false, timeout = 45000): Promise<T> {
  const end = performance.now() + timeout;
  while (performance.now() < end) {
    const value = check();
    if (value) return value;
    await delay(125);
  }
  throw Error("Timed out: " + what);
}
function capture(window: string, name = "current") {
  const path = join(evidence, name + ".png");
  run("import", ["-window", window, path]);
  return path;
}
function waitText(window: string, pattern: RegExp, name?: string) {
  return until(pattern.source, () => pattern.test(run("tesseract", [capture(window, name), "stdout", "--psm", "11"])));
}
interface Word { x: number; y: number; text: string }
function words(window: string): Word[] {
  return run("tesseract", [capture(window), "stdout", "--psm", "11", "tsv"])
    .split("\n").filter(line => line.startsWith("5\t")).map(line => {
      const fields = line.split("\t");
      return { x: +fields[6] + +fields[8] / 2, y: +fields[7] + +fields[9] / 2, text: fields[11] };
    });
}
function word(window: string, pattern: RegExp, within: (w: Word) => boolean = () => true) {
  return until(pattern.source, () => words(window).find(w => within(w) && pattern.test(w.text)));
}
async function pressWord(window: string, pattern: RegExp, within?: (w: Word) => boolean) {
  const target = await word(window, pattern, within);
  click(window, target.x, target.y);
}
const read = (path: string) => readFileSync(path, "utf8");
const readJSON = (path: string) => JSON.parse(read(path));
const pathFor = (name: string) => join(work, name);
const lease = (root: string) => join(root, ".estragon-ide-running.json");
const draft = (root: string, file: string) => join(userData, "drafts", hash(root), hash("src/" + file) + ".json");
const source = (root: string, file: string) => join(root, "src", file);
const generated = (root: string, file: string) => join(root, "src/generated", file.replace(".gogo", ".gd"));
const requestPath = join(userData, "requests");
const ownedPreview = (root: string) => {
  const marker = readJSON(lease(root));
  const cmdline = read("/proc/" + marker.pid + "/cmdline").split("\0");
  assert(cmdline.includes(root) && cmdline.some(arg => arg.endsWith("/preview-game.gd")));
  return marker.pid as number;
};
async function drag(window: string, from: [number, number], to: [number, number], button: number) {
  x("mousemove", "--window", window, ...from, "mousedown", button);
  await delay(150);
  x("mousemove", "--window", window, ...to);
  await delay(150);
  x("mouseup", button);
}
function ppm(window: string, name: string) {
  const path = capture(window, name);
  return execFileSync("convert", [path, "-depth", "8", "RGB:-"], { maxBuffer: 3000000 });
}
function pixelCenter(bytes: Buffer, accept: (r: number, g: number, b: number) => boolean): [number, number] {
  let sx = 0, sy = 0, count = 0;
  for (let y = 50; y < 590; y++) {
    for (let px = 0; px < 800; px++) {
      const offset = (y * 800 + px) * 3;
      if (accept(bytes[offset], bytes[offset + 1], bytes[offset + 2])) {
        sx += px;
        sy += y;
        count++;
      }
    }
  }
  assert(count > 25, "Expected rendered geometry or native selection overlay pixels");
  return [Math.round(sx / count), Math.round(sy / count)];
}
const mint = (r: number, g: number, b: number) => g > 90 && g - r > 25 && g - b > 12;
const redHandle = (r: number, g: number, b: number) => r === 255 && g === 117 && b === 117;
const ide = spawn(engine, ["--path", join(work, "IDE host"), "--audio-driver", "Dummy", "--log-file",
  join(evidence, "ide.log"), "--", payload, engine], {
  env: { ...process.env, XDG_CONFIG_HOME: join(work, "config"),
    XDG_CACHE_HOME: join(work, "cache"), XDG_DATA_HOME: join(work, "data") }, stdio: "inherit",
});
let shell: string | undefined;
try {
  const w = shell = await until("IDE", () => visible("Estragon IDE"));
  await waitText(w, /published releases/i);

  async function create(name: string, dimension: number, zip: string, sdk: string) {
    focus(w);
    enter(w, 176, 204, name);
    enter(w, 606, 204, work);
    click(w, 473, 204);
    await until("template menu", () => words("root").filter(item => item.x > 520 && item.x < 660 && /^Design$/i.test(item.text)).length === 2);
    const options = words("root").filter(item => item.x > 520 && item.x < 660 && /^Design$/i.test(item.text)).sort((a, b) => a.y - b.y);
    click("root", options[dimension - 2].x, options[dimension - 2].y);
    click(w, 535, 252);
    await pressWord("root", new RegExp("^v0\\.1\\.0-beta\\." + sdk + "$"), item => item.x < 460 && item.y < 340);
    enter(w, 672, 332, zip);
    click(w, 80, 382);
    await waitText(w, /Project created with the verified/i);
    const root = pathFor(name);
    assert.equal(readJSON(join(root, "estragon.ide.json")).sdk.tag, "v0.1.0-beta." + sdk);
    assert(!read(join(root, "project.godot")).includes("editor_plugins"));
    click(w, 478, 382);
    await pressWord(w, /Designer/i, item => item.y > 135 && item.y < 184);
    await waitText(w, /(Open|Refresh)\s+Preview/i, "static-" + dimension + "d");
    assert(!visible("Estragon Preview") && !existsSync(lease(root)));
    return root;
  }

  const previewButton = () => click(w, 112, 215);
  async function preview(dimension: number, first = false) {
    focus(w);
    const previous = visible("Estragon Preview");
    const previousPid = previous && x("getwindowpid", previous);
    await previewButton();
    await waitText(w, /Preview saves your Gogo buffers/i);
    if (first) assert(!visible("Estragon Preview"));
    key("Return");
    const native = await until("fresh native preview", () => {
      const window = visible("Estragon Preview");
      if (window) {
        try {
          if (x("getwindowpid", window) !== previousPid) return window;
        } catch {
          // The old X11 window can disappear between search and PID lookup.
        }
      }
      return false;
    });
    await until("native Preview ready", () => {
      focus(w);
      return new RegExp("Native " + dimension + "D Preview is ready|Preview selected", "i")
        .test(run("tesseract", [capture(w), "stdout", "--psm", "11"]));
    });
    return native;
  }
  const status = async (pattern: RegExp, evidenceName?: string) => {
    focus(w);
    return waitText(w, pattern, evidenceName);
  };
  const outline = (id: string) => pressWord(w, new RegExp(id, "i"), item => item.x < 390 && item.y > 270);
  const save = async () => pressWord(w, /^Save$/i, item => item.x > 450 && item.x < 615 && item.y > 175 && item.y < 240);
  const locate = () => pressWord(w, /^Locate$/i, item => item.x < 320 && item.y > 170 && item.y < 245);
  const applyButton = () => word(w, /^Apply$/i, item => item.x < 440);
  if (mode !== "3d") await prove2D();
  if (mode !== "2d") await prove3D();

  async function prove2D() {
    const root2 = await create("Workshop Two", 2, zip61, "61");
    const file2 = "Design2D.gogo";
    const source2 = source(root2, file2);
    const original = read(source2);
    let v = await preview(2, true);
    focus(v);
    await waitText(v, /Native\s+2D/i, "native-2d");
    assert(existsSync(lease(root2)));
    await pressWord(v, /^Select$/i, item => item.y < 36);
    click(v, 159, 298);
    await waitText(v, /Presses:\s*1/i, "native-input");
    await pressWord(v, /^Select$/i, item => item.y < 36);
    click(v, 139, 366);
    await status(/several instances.*runtime_label/is, "repeated-read-only");
    focus(v);
    click(v, 130, 113);
    await status(/Preview selected.*caption/i, "preview-to-source");
    await outline("swatch");
    focus(v);
    await waitText(v, /Selected.*swatch/i, "source-to-preview");
    const beforePan = ppm(v, "2d-before-pan");
    await drag(v, [375, 150], [470, 187], 3);
    x("click", 4);
    const afterPan = ppm(v, "2d-pan-zoom");
    assert.notEqual(hash(beforePan.subarray(800 * 3 * 50)), hash(afterPan.subarray(800 * 3 * 50)));
    await pressWord(v, /^Reset$/i, item => item.y < 36);
    click(v, 130, 113);
    await status(/Preview selected.*caption/i);
    const apply = await applyButton();
    enter(w, 103, apply.y, "{self.presses}");
    click(w, apply.x, apply.y);
    await status(/Enter a supported literal/i);
    assert(!existsSync(draft(root2, file2)));
    enter(w, 104, apply.y, '"Source edited title"');
    click(w, apply.x, apply.y);
    const changed = original.replace('text="Native 2D"', 'text="Source edited title"');
    await until("exact literal edit", () => existsSync(draft(root2, file2)) && readJSON(draft(root2, file2)).text === changed);
    await locate();
    key("ctrl+z");
    await until("one-step undo", () => !existsSync(draft(root2, file2)));
    key("ctrl+shift+z");
    await until("one-step redo", () => existsSync(draft(root2, file2)) && readJSON(draft(root2, file2)).text === changed);
    assert.equal(read(source2), original);
    console.log("PASS native 2D input, pan/zoom, both selection directions, repeated read-only IDs, literal validation and native undo/redo");

    writeFileSync(source(root2, "Inset.gogo"), 'extends Node2D\nconst Element = preload("../../addons/estragon/runtime/composition/element.gd")\n\nfunc build_view() -> Element:\n    return <Label text="Imported child" position={Vector2(94, 418)} />\n');
    await outline("canvas");
    await pressWord(w, /^Add$/i, item => item.x < 160 && item.y > 430);
    await waitText(w, /Source for a new alias/i);
    type("Inset");
    key("Tab");
    type("src/Inset.gogo");
    await pressWord(w, /^Add$/i, item => item.x > 275 && item.y > 290 && item.y < 430);
    await until("inserted child and generated-path import", () => {
      const text = readJSON(draft(root2, file2)).text as string;
      if (!text.includes("<Inset />")) return false;
      const corrected = text.replace('const Inset = preload("Inset.gd")\n', "").replace(/^[ \t]*<Inset \/>\n/m, "");
      assert.equal(corrected, changed);
      return true;
    });
    v = await preview(2);
    focus(v);
    await waitText(v, /Imported\s+child/i, "2d-imported-child");
    await waitText(v, /Source edited title/i);
    await waitText(v, /Presses:\s*0/i);
    const saved = read(source2);
    const lastGenerated = hash(readFileSync(generated(root2, file2)));
    focus(w);
    await outline("caption");
    await locate();
    const manual = saved.split("\n").find(line => line.includes('id="caption"'))!;
    function replaceLine(line: string) {
      key("Home", "shift+End");
      type(line);
    }
    replaceLine(manual.replace("<Label", "<MissingWidget"));
    await previewButton();
    await waitText(w, /Preview saves your Gogo buffers/i);
    key("Return");
    await status(/Build rejected/i, "invalid-build");
    assert(!visible("Estragon Preview"));
    assert.equal(hash(readFileSync(generated(root2, file2))), lastGenerated);
    await outline("caption");
    await locate();
    replaceLine(manual.replace("Source edited title", "Edited in code"));
    await save();
    await until("saved native code edit", () => read(source2).includes("Edited in code"));
    v = await preview(2);
    focus(v);
    await waitText(v, /Edited in code/i, "code-refresh");
    const failedPid = ownedPreview(root2);
    process.kill(failedPid, "SIGKILL");
    await status(/Preview exited/i, "preview-crash");
    await until("crash cleanup", () => !existsSync(lease(root2)) && !visible("Estragon Preview"));
    console.log("PASS component insertion and import preserve unrelated source, trusted rebuild/reset, invalid build rollback, code recovery and owned preview cleanup");
    writeFileSync(join(evidence, "2d-before.gogo.txt"), original);
    writeFileSync(join(evidence, "2d-after.gogo.txt"), read(source2));
    await pressWord(w, /^manager$/i, item => item.x < 180 && item.y < 57);
  }

  async function prove3D() {
    const root3 = await create("Workshop Three", 3, zip62, "62");
    const file3 = "Design3D.gogo";
    const source3 = source(root3, file3);
    const original3 = read(source3);
    let v = await preview(3, true);
    focus(v);
    const scene = ppm(v, "native-3d");
    const cube = pixelCenter(scene, mint);
    await drag(v, [520, 200], [605, 244], 3);
    x("click", 4);
    const orbited = ppm(v, "3d-orbit-zoom");
    assert.notDeepEqual(pixelCenter(orbited, mint), cube);
    await pressWord(v, /^Reset$/i, item => item.y < 36);
    click(v, ...cube);
    await status(/Preview selected.*cube/i, "3d-preview-to-source");
    await outline("sphere");
    focus(v);
    await waitText(v, /Selected.*sphere/i, "3d-source-to-preview");
    focus(w);
    await outline("cube");
    focus(v);
    await waitText(v, /Selected.*cube/i);
    const handles = ppm(v, "3d-handles");
    const handle = pixelCenter(handles, redHandle);
    await drag(v, handle, [handle[0] + 34, handle[1] + 20], 1);
    await status(/Designer edit added/i);
    const modified = readJSON(draft(root3, file3)).text as string;
    assert.notEqual(modified, original3);
    assert.equal(modified.replace(/id="cube" position=\{Vector3\([^)]+\)\}/,
      'id="cube" position={Vector3(-1.05, 0.4, 0)}'), original3);
    assert.equal(read(source3), original3);
    await locate();
    key("ctrl+z");
    await until("handle undo", () => !existsSync(draft(root3, file3)));
    key("ctrl+shift+z");
    await until("handle redo", () => existsSync(draft(root3, file3)) && readJSON(draft(root3, file3)).text === modified);
    v = await preview(3);
    focus(v);
    await pressWord(v, /^Reset$/i, item => item.y < 36);
    assert.notDeepEqual(pixelCenter(ppm(v, "3d-refreshed"), mint), cube);
    assert.equal(read(source3), modified);
    writeFileSync(join(evidence, "3d-before.gogo.txt"), original3);
    writeFileSync(join(evidence, "3d-after.gogo.txt"), modified);
    await status(/Native 3D Preview is ready|Preview selected/i);
    await pressWord(w, /^manager$/i, item => item.x < 180 && item.y < 57);
    await until("owned project close", () => !visible("Estragon Preview") && !existsSync(lease(root3)));
    assert(readdirSync(requestPath).length >= 2);
    console.log("PASS native 3D orbit/zoom, both selection directions, authored Vector3 handle, undo/redo, refresh and project close");
  }
} finally {
  if (shell && visible("Estragon IDE")) {
    focus(shell);
    key("Alt+F4");
  }
  await until("IDE exit", () => ide.exitCode !== null || ide.signalCode !== null, 6000).catch(() => ide.kill("SIGTERM"));
}
