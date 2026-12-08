import assert from "node:assert/strict";
import { execFileSync, spawn, type ChildProcess } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { isAbsolute, join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";

const [engine, host, work, scenario] = process.argv.slice(2);
assert([engine, host, work].every(path => path && isAbsolute(path)) && process.env.DISPLAY &&
  (scenario === "normal" || scenario === "dense"),
  "Usage: prove-window.ts ENGINE BOOTSTRAPPED_HOST NEW_WORK normal|dense (under X11/Openbox)");
mkdirSync(work);

type Rect = [number, number, number, number];
interface WindowReport {
  backend: string;
  screen_dpi: number;
  automatic_scale: number;
  content_scale: number;
  native_mode: number;
  scale_mode: string;
  usable: Rect;
  screen_rect: Rect;
  frame: Rect;
  client: Rect;
  layout: Rect;
  manager_field: Rect;
  manager_scroll: Rect;
  manager_field_focused: boolean;
  focus_expand: number[];
}
const xdo = (...args: string[]) => execFileSync("xdotool", args, { encoding: "utf8", timeout: 5000 }).trim();
const key = (...keys: string[]) => xdo("key", "--clearmodifiers", ...keys);
const capture = (name: string) => execFileSync("import", ["-window", "root", join(work, name + ".png")]);
const ocr = (name: string, tsv = false) => {
  capture(name);
  return execFileSync("tesseract", [join(work, name + ".png"), "stdout", "--psm", "11", ...(tsv ? ["tsv"] : [])], { encoding: "utf8" });
};
function word(name: string, label: string) {
  const row = ocr(name, true).split("\n").map(line => line.split("\t"))
    .find(fields => fields[0] === "5" && fields[11] === label);
  if (row) return [Math.round(+row[6] + +row[8] / 2), Math.round(+row[7] + +row[9] / 2)].map(String);
}
const home = join(work, "home");
const data = join(home, "data");
const preferences = join(data, "godot/app_userdata/Estragon IDE Proof/preferences.json");
mkdirSync(join(preferences, ".."), { recursive: true });
const seed = (values: object) => writeFileSync(preferences, JSON.stringify({ offline: true, engine_path: engine, ...values }));
const saved = () => JSON.parse(readFileSync(preferences, "utf8"));
let child: ChildProcess | undefined;
let log = "";
let window: string;
let counter = 0;

async function until<T>(context: string, lookup: () => T | undefined | false): Promise<T> {
  const end = Date.now() + 12000;
  while (Date.now() < end) {
    const value = lookup();
    if (value) return value;
    await delay(100);
  }
  throw Error("Timed out waiting for " + context + "\n" + log.slice(-5000));
}
function report(predicate: (record: WindowReport) => boolean) {
  return until("expected window diagnostic", () => {
    assert.doesNotMatch(log, /^(?:SCRIPT )?ERROR:/m);
    const line = log.split("\n").findLast(row => row.startsWith("IDE window ") && row.endsWith("}"));
    if (!line) return;
    const record: WindowReport = JSON.parse(line.slice("IDE window ".length));
    return predicate(record) && record;
  });
}
async function launch() {
  log = "";
  const output = join(work, "launch-" + ++counter + ".log");
  child = spawn(engine, ["--path", join(host, "IDE host"), "--audio-driver", "Dummy", "--",
    join(host, "bootstrap"), engine], {
    env: { ...process.env, ESTRAGON_IDE_WINDOW_DIAGNOSTICS: "1", HOME: home,
      XDG_CONFIG_HOME: join(home, "config"), XDG_CACHE_HOME: join(home, "cache"), XDG_DATA_HOME: data },
    stdio: ["ignore", "pipe", "pipe"],
  });
  for (const stream of [child.stdout!, child.stderr!]) {
    stream.on("data", (chunk: Buffer) => {
      log += chunk.toString();
      writeFileSync(output, log);
    });
  }
  await report(() => true);
  window = xdo("search", "--onlyvisible", "--name", "^Estragon IDE").split("\n").at(-1)!;
  xdo("windowactivate", "--sync", window);
}
async function close() {
  key("alt+F4");
  await until("clean native exit", () => child?.exitCode === 0);
  assert.doesNotMatch(log, /^(?:SCRIPT )?ERROR:/m);
}
function inside(inner: Rect, outer: Rect) {
  assert(inner[0] >= outer[0] && inner[1] >= outer[1] &&
    inner[0] + inner[2] <= outer[0] + outer[2] && inner[1] + inner[3] <= outer[1] + outer[3],
    `frame ${inner} lies outside usable bounds ${outer}`);
}

try {
  if (scenario === "normal") {
    seed({});
    await launch();
    const first = await report(r => r.native_mode === 0 && r.content_scale === 1);
    assert.equal(first.scale_mode, "auto");
    assert.equal(first.backend, "X11");
    assert.equal(first.automatic_scale, 1);
    assert.deepEqual(first.client.slice(2), [960, 650]);
    assert.notDeepEqual(first.usable, first.screen_rect);
    inside(first.frame, first.usable);
    assert.equal(first.manager_field_focused, true);
    assert.equal(first.manager_field[0], first.manager_scroll[0]);
    assert.deepEqual(first.focus_expand, [0, 0, 0, 0]);
    capture("normal");
    await close();
    seed({ interface_scale: 1 });
    await launch();
    await report(r => r.native_mode === 0 && r.content_scale === 1 && r.scale_mode === "auto");

    xdo("windowmove", window, "64", "76");
    xdo("windowsize", window, "890", "610");
    const moved = await report(r => r.client[2] === 890 && r.client[3] === 610 && r.client[0] !== first.client[0]);
    key("ctrl+equal");
    const zoomed = await report(r => r.scale_mode === "manual" && r.content_scale > 1);
    assert(zoomed.layout[2] < moved.layout[2]);
    assert.equal(saved().zoom, 1.1);
    key("ctrl+0");
    await report(r => r.content_scale === 1 && r.scale_mode === "auto");
    key("F10");
    const max = await report(r => r.native_mode === 2 && r.frame.every((value, i) => value === r.usable[i]));
    assert.deepEqual(max.frame, max.usable);
    capture("maximized");
    await close();
    assert.deepEqual(saved().desktop.normal, moved.client);
    assert.equal(saved().desktop.maximized, true);
    await launch();
    await report(r => r.native_mode === 2 && r.frame.every((value, i) => value === max.frame[i]));
    key("F10");
    const restored = await report(r => r.native_mode === 0 && r.client.every((value, i) => value === moved.client[i]));
    inside(restored.frame, restored.usable);
    capture("restored");
    await close();
    assert.equal(saved().desktop.maximized, false);
    console.log("PASS X11 normal bounds, native maximize with WM margins, exact restore, legacy auto and keyboard zoom");
  } else {
    seed({ interface_scale: 2, desktop: { normal: [5000, -6000, 1200, 900], display_scale: 2 } });
    await launch();
    const dense = await report(r => r.native_mode === 0 && r.content_scale === 2 && r.frame[2] > 0);
    assert.equal(dense.backend, "X11");
    assert.equal(dense.automatic_scale, 1, "Xvfb's physical DPI does not imply a compositor scale");
    assert.equal(dense.scale_mode, "manual");
    assert(Math.abs(dense.layout[2] * 2 - dense.client[2]) <= 1);
    inside(dense.frame, dense.usable);
    assert.equal(dense.manager_field_focused, true);
    assert.equal(dense.manager_field[0], dense.manager_scroll[0]);
    assert.deepEqual(dense.focus_expand, [0, 0, 0, 0]);
    capture("small-at-200-percent");
    key("Tab", "Tab", "Tab");
    await delay(250);
    capture("tab-at-200-percent");
    key("shift+Tab", "shift+Tab", "shift+Tab", "Tab", "Return");
    await until("both picker actions visible at 200% IDE scale", () => {
      const text = ocr("picker-at-200-percent");
      return /Cancel/i.test(text) && /Select Current Folder/i.test(text);
    });
    key("Escape", "alt+t");
    await until("Tools and its keyboard-accessible Close button at 200%", () =>
      /Close/i.test(ocr("tools-at-200-percent")));
    key("Escape");
    const view = await until("View after closing Tools with Escape", () => word("tools-closed", "View"));
    xdo("mousemove", ...view, "click", "1");
    const automatic = await until("automatic scale in the native View menu", () => word("view-at-200-percent", "Automatic"));
    xdo("mousemove", ...automatic, "click", "1");
    await report(r => r.content_scale === 1 && r.scale_mode === "auto");
    await close();
    assert.equal(saved().scale_mode, "auto");
    console.log("PASS small Xvfb work area and X11 fallback, legacy 200%, off-screen recovery, picker, Tools and View menu reset");
  }
} finally {
  if (child?.exitCode === null) child.kill("SIGTERM");
}
