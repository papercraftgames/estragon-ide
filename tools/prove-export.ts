import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { execFileSync, spawn } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync, appendFileSync, utimesSync } from "node:fs";
import { isAbsolute, join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";

const [archive, work, engineZip, sdkZip, templates] = process.argv.slice(2);
assert([archive, work, engineZip, sdkZip, templates].every(path => path && isAbsolute(path)) && process.env.DISPLAY,
  "Usage: prove-export.ts PORTABLE_TGZ NEW_WORKSPACE EDITOR_ZIP SDK_ZIP TEMPLATE_TPZ");
mkdirSync(work);
const sdkVersion = sdkZip.includes("0.1.0-beta.62") ? "62" : "61";
const selectedSdk = new RegExp("^v0\\.1\\.0-beta\\." + sdkVersion + "$", "i");
const evidence = join(work, "evidence");
mkdirSync(evidence);
execFileSync("tar", ["-xzf", archive, "-C", work]);
const home = join(work, "home");
mkdirSync(home);
const env = { ...process.env, HOME: home, PATH: "/usr/bin:/bin", XDG_CACHE_HOME: join(home, "cache"),
  XDG_CONFIG_HOME: join(home, "config"), XDG_DATA_HOME: join(home, "data") };
const read = (path: string) => readFileSync(path, "utf8");
const sha = (path: string) => createHash("sha256").update(readFileSync(path)).digest("hex");
const json = (path: string) => JSON.parse(read(path));
const project = join(work, "Export Workshop");
const source = join(project, "src/Counter.gogo");
const marker = join(project, ".estragon-ide-running.json");
const out = join(work, "Linux handoff");
const run = (command: string, args: string[]) => execFileSync(command, args,
  { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], timeout: 10000,
    env: { ...process.env, OMP_THREAD_LIMIT: "1" } }).trim();
const x = (...args: (string | number)[]) => run("xdotool", args.map(String));
const key = (...args: string[]) => x("key", ...args);
const focus = (window: string) => x("windowactivate", "--sync", window);
function visible(pattern: string) {
  try { return x("search", "--onlyvisible", "--name", pattern).split("\n").at(-1); }
  catch { return undefined; }
}
function click(window: string, cx: number, cy: number) {
  if (window === "root") return x("mousemove", cx, cy, "click", 1);
  return x("mousemove", "--window", window, cx, cy, "click", 1);
}
function type(text: string) { x("type", "--delay", 0, "--clearmodifiers", "--", text); }
function enter(window: string, cx: number, cy: number, text: string) {
  click(window, cx, cy);
  key("ctrl+a", "BackSpace");
  type(text);
}
function capture(window: string, name = "current") {
  const path = join(evidence, name + ".png");
  run("import", ["-window", window, path]);
  return path;
}
async function until<T>(job: string, check: () => T | undefined | false, timeout = 70000): Promise<T> {
  const end = performance.now() + timeout;
  while (performance.now() < end) {
    const result = check();
    if (result) return result;
    await delay(160);
  }
  throw Error("Timed out: " + job);
}
function waitText(window: string, pattern: RegExp, name?: string, timeout?: number) {
  return until(pattern.source, () => pattern.test(run("tesseract", [capture(window, name), "stdout", "--psm", "11"])), timeout);
}
interface Word { x: number; y: number; text: string }
function words(window: string): Word[] {
  return run("tesseract", [capture(window), "stdout", "--psm", "11", "tsv"])
    .split("\n").filter(row => row.startsWith("5\t")).map(row => {
      const fields = row.split("\t");
      return { x: +fields[6] + +fields[8] / 2, y: +fields[7] + +fields[9] / 2, text: fields[11] };
    });
}
async function press(window: string, regex: RegExp, area: (word: Word) => boolean = () => true) {
  const word = await until(regex.source, () => words(window).find(w => area(w) && regex.test(w.text)));
  click(window, word.x, word.y);
}

const executable = join(work, "Estragon-IDE",
  process.env.ESTRAGON_PROVE_DIRECT === "1" ? "Estragon-IDE.x86_64" : "estragon-ide");
const ide = spawn(executable, [], { cwd: home, env, stdio: "inherit" });
let shell: string | undefined;
let game: ReturnType<typeof spawn> | undefined;
try {
  const w = shell = await until("packaged IDE", () => visible("^Estragon IDE"));
  focus(w);
  await waitText(w, /published releases/i, "portable-launch");
  assert(!existsSync(join(home, "cache/estragon-ide/native/4.7.stable")));
  console.log("PASS native portable IDE launched from extracted archive with fresh XDG directories and no editor argument");
  let editing = false;

  async function tools(start: "Assets" | "Settings" | "Export" = "Export") {
    click(w, editing ? 880 : 557, editing ? 39 : 381);
    await waitText(w, /Project tools/i);
    click(w, { Assets: 155, Settings: 232, Export: 311 }[start], 98);
  }

  async function closeTools() {
    click(w, 800, 550);
  }

  async function trust() {
    await waitText(w, /Trust project code/i);
    key("Return");
  }

  click(w, 510, 250);
  await press("root", selectedSdk, item => item.x < 550);
  enter(w, 240, 333, "/bin/true");
  click(w, 80, 381);
  await waitText(w, /Choose the verified Godot 4\.7\.0 editor for Linux x86-64/i, "wrong-engine");
  await tools();
  enter(w, 407, 260, engineZip);
  click(w, 383, 164);
  await waitText(w, /Verified Godot engine installed/i, "engine-installed");
  const installed = join(home, "cache/estragon-ide/native/4.7.stable/Godot_v4.7-stable_linux.x86_64");
  assert.equal(sha(installed), "f85bbc6b15e22416c7d797cd60b63286dd67b9cb13498847056c18520ae55a75");
  await closeTools();

  enter(w, 160, 204, "Export Workshop");
  enter(w, 615, 204, work);
  click(w, 510, 250);
  await press("root", selectedSdk, item => item.x < 550);
  enter(w, 670, 333, sdkZip);
  click(w, 75, 380);
  await waitText(w, /Project created with the verified/i, "sdk-installed");
  assert.equal(json(join(project, "estragon.ide.json")).sdk.tag, "v0.1.0-beta." + sdkVersion);
  assert.equal(json(join(project, "estragon.ide.json")).engine.sha256, sha(installed));
  appendFileSync(join(project, "project.godot"), "\n[physics]\n\ncommon/physics_ticks_per_second=61\n");

  await tools("Assets");
  const png = join(work, "Workshop.png");
  run("convert", ["-size", "128x96", "gradient:#6bd9ac-#274d68", png]);
  enter(w, 265, 132, png);
  click(w, 625, 132);
  await waitText(w, /Asset copied/i);
  const installedAsset = join(project, "assets/Workshop.png");
  assert.equal(sha(png), sha(installedAsset));
  click(w, 625, 132);
  await waitText(w, /already exists/i);
  click(w, 768, 132);
  await trust();
  await waitText(w, /Godot asset import finished/i);
  await waitText(w, /Workshop\.png.*Imported/is, "native-asset");
  assert(/uid="uid:\/\//.test(read(installedAsset + ".import")));
  const changedAt = new Date(Date.now() + 5000);
  utimesSync(installedAsset, changedAt, changedAt);
  await waitText(w, /Changed.*reimport/is, "external-asset-change");
  utimesSync(installedAsset, new Date(), new Date());

  click(w, 232, 98);
  enter(w, 255, 132, "Packaged Counter");
  enter(w, 284, 228, "1024");
  key("Return");
  click(w, 567, 277);
  // The native X11 menu is a separate top-level window in this fixture.
  await delay(200);
  click("root", 536, 341);
  click(w, 478, 374);
  await waitText(w, /Settings saved/i, "project-settings");
  assert.equal(json(join(project, "estragon.ide.json")).name, "Packaged Counter");
  assert.equal(json(join(project, "estragon.ide.json")).settings.action_key, 32);
  await closeTools();

  click(w, 470, 380);
  await waitText(w, /Counter.gogo/i);
  editing = true;
  const counter = read(source);
  const rows = counter.split("\n");
  const titleLine = rows.findIndex(line => line.includes('<Text text="Counter"'));
  assert(titleLine >= 0);
  click(w, 425, 314);
  key("ctrl+Home");
  x("key", "--repeat", titleLine, "--delay", "8", "Down");
  key("Home", "shift+End");
  type(rows[titleLine].replace('text="Counter"', 'text="Packed Counter"'));
  key("ctrl+s");
  await until("saved Gogo edit", () => read(source).includes('text="Packed Counter"'));
  await press(w, /^Run$/i, item => item.y < 62 && item.x > 620);
  await trust();
  const live = await until("native game", () => visible("^Estragon Counter"));
  focus(live);
  await waitText(live, /Packed Counter/i, "native-counter");
  click(live, 155, 228);
  await waitText(live, /Count:\s*1/i, "native-count-one");
  focus(w);
  await press(w, /^Stop$/i, item => item.y < 60 && item.x > 675);
  await until("stopped native game", () => !visible("^Estragon Counter") && !existsSync(marker));
  const config = read(join(project, "project.godot"));
  assert(config.includes('config/name="Packaged Counter"') && config.includes("physics_ticks_per_second=61")
    && config.includes("viewport_width=1024") && config.includes('"physical_keycode":32'));
  console.log("PASS explicit exact engine and SDK installation, guarded import and external refresh, settings preservation and interactive edited Counter");

  await tools();
  enter(w, 266, 308, out);
  const exportButton = () => click(w, 772, 308);
  await exportButton();
  await waitText(w, /export template is missing or invalid/i, "missing-template");
  assert(!existsSync(out));
  enter(w, 407, 260, templates);
  click(w, 423, 212);
  await waitText(w, /Verified Godot templates installed/i, "templates-installed", 100000);

  await exportButton();
  await trust();
  await waitText(w, /(Import|Build) in progress/i);
  click(w, 666, 550);
  await waitText(w, /cancelled/i, "export-cancelled");
  assert(!existsSync(out) && !existsSync(join(project, "export_presets.cfg")));

  const foreignPreset = join(project, "export_presets.cfg");
  const preset = "; Existing project preset fixture\n";
  writeFileSync(foreignPreset, preset, { flag: "wx" });
  await exportButton();
  await trust();
  await waitText(w, /existing Godot export preset/i, "export-refused");
  assert.equal(read(foreignPreset), preset);
  assert(!existsSync(out));
  rmSync(foreignPreset);

  await exportButton();
  await trust();
  await waitText(w, /Exported Linux application/i, "export-success", 130000);
  const exported = join(out, "Application.x86_64");
  const pack = join(out, "Application.pck");
  assert(existsSync(exported) && existsSync(pack) && !existsSync(join(project, "export_presets.cfg")));
  game = spawn(exported, ["--audio-driver", "Dummy"], { cwd: out, env, stdio: "inherit" });
  const exportWindow = await until("exported game", () => visible("^Estragon Counter"));
  focus(exportWindow);
  await waitText(exportWindow, /Packed Counter/i, "exported-counter");
  click(exportWindow, 155, 228);
  await waitText(exportWindow, /Count:\s*1/i, "exported-count-one");
  click(exportWindow, 365, 228);
  await waitText(exportWindow, /Count:\s*0/i, "exported-reset");
  focus(exportWindow);
  key("Alt+F4");
  await until("exported game exit", () => game?.exitCode === 0);
  writeFileSync(join(evidence, "artifact.json"), JSON.stringify({
    portable: { bytes: statSync(archive).size, sha256: sha(archive) },
    executable: { bytes: statSync(exported).size, sha256: sha(exported) },
    pack: { bytes: statSync(pack).size, sha256: sha(pack) },
    licenses: readdirSync(join(out, "licenses")),
  }, null, 2) + "\n");
  console.log("PASS matching native templates, cancelled export cleanup, pack inventory validation and real exported Counter input/reset");

  focus(w);
  await closeTools();
  await press(w, /^manager$/i, item => item.y < 65 && item.x < 165);
  for (const part of ["addons", ".godot", "src/generated", "project.godot", "gogo.config.json", "assets/Workshop.png.import"]) {
    rmSync(join(project, part), { recursive: true, force: true });
  }
  click(w, 710, 155);
  await waitText(w, /Project opened with its existing lock/i);
  click(w, 730, 380);
  await trust();
  await waitText(w, /Build passed/i, "source-only-regenerated", 120000);
  assert(existsSync(join(project, "src/generated/launch.tscn")));
  assert(existsSync(join(project, "assets/Workshop.png.import")));
  assert(read(join(project, "project.godot")).includes('config/name="Packaged Counter"'));
  console.log("PASS original source-only project reopened and regenerated using its exact lock");
} finally {
  if (game && game.exitCode === null) game.kill();
  if (shell && visible("^Estragon IDE")) {
    focus(shell);
    key("Alt+F4");
  }
  await until("IDE shutdown", () => ide.exitCode !== null || ide.signalCode !== null, 6000).catch(() => ide.kill());
}
