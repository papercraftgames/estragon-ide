import assert from "node:assert/strict";
import { execFileSync, spawn, type ChildProcess } from "node:child_process";
import { createHash } from "node:crypto";
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { isAbsolute, join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";

const [archive, work, engine, sdk, seed] = process.argv.slice(2);
const isCandidate = process.env.ESTRAGON_READINESS_KEYS === "1";
assert([archive, work, engine, sdk, seed].every(p => p && isAbsolute(p)) && process.env.DISPLAY,
  "Usage: prove-readiness.ts PORTABLE_TGZ NEW_WORK ENGINE SDK_ZIP SEED_MANAGED_PROJECT");
mkdirSync(work);
execFileSync("tar", ["-xzf", archive, "-C", work]);
const packageDir = join(work, "Estragon-IDE");
// The IDE-06 baseline archive may carry write-only modes from the packager's mount.
if (!isCandidate) execFileSync("chmod", ["-R", "u+rX", packageDir]);
const bootstrap = join(packageDir, "bootstrap");
const env = { ...process.env, ESTRAGON_IDE_PROFILE: "1", XDG_CACHE_HOME: join(work, "cache"),
  XDG_CONFIG_HOME: join(work, "config"), XDG_DATA_HOME: join(work, "data"), HOME: work };
const app = join(env.XDG_DATA_HOME, "godot/app_userdata/Estragon IDE Proof");
const cache = join(env.XDG_CACHE_HOME, "estragon-ide");
mkdirSync(app, { recursive: true });
mkdirSync(cache, { recursive: true });
mkdirSync(env.XDG_CONFIG_HOME);
const lock = JSON.parse(readFileSync(join(seed, "estragon.ide.json"), "utf8"));
assert.equal(lock.sdk.tag, "v0.1.0-beta.61");
assert.equal(lock.sdk.sha256, createHash("sha256").update(readFileSync(sdk)).digest("hex"));
copyFileSync(sdk, join(cache, lock.sdk.sha256 + ".zip"));
writeFileSync(join(app, "preferences.json"), JSON.stringify({ offline: true, engine_path: engine }));
const project = join(work, "Large Counter");
mkdirSync(join(project, "src", "bench"), { recursive: true });
copyFileSync(join(bootstrap, "project.godot.in"), join(project, "project.godot"));
copyFileSync(join(bootstrap, "gogo.config.json"), join(project, "gogo.config.json"));
writeFileSync(join(project, "estragon.ide.json"), JSON.stringify({
  schema: lock.schema, name: "Large Counter", entry: "src/Counter.gogo", sdk: lock.sdk, engine: lock.engine,
}));
const source = join(project, "src/Counter.gogo");
const original = readFileSync(join(bootstrap, "counter/src/Counter.gogo"), "utf8")
  + "\nfunc readiness_value() -> int:\n    return self.count\n";
writeFileSync(source, original);
const count = 180;
for (let index = 0; index < count; index++) {
  const body = Array.from({ length: 45 }, (_, line) => "    # Model " + index + " source row " + line + " " + "x".repeat(110)).join("\n");
  writeFileSync(join(project, "src/bench", "Model" + index + ".gogo"),
    "extends RefCounted\n\nfunc answer() -> int:\n" + body + "\n    return " + index + "\n");
}
const measure: Record<string, unknown> = { files: count + 1, sourceBytes: Buffer.byteLength(original) +
  readdirSync(join(project, "src/bench")).reduce((size, name) => size + statSync(join(project, "src/bench", name)).size, 0) };
const run = (command: string, args: string[]) => execFileSync(command, args, {
  encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], timeout: 10000, env: { ...process.env, OMP_THREAD_LIMIT: "1" },
}).trim();
const x = (...args: (string | number)[]) => run("xdotool", args.map(String));
const key = (...keys: string[]) => x("key", "--clearmodifiers", ...keys);
const focus = (window: string) => x("windowactivate", "--sync", window);
const click = (w: string, cx: number, cy: number) => x("mousemove", "--window", w, cx, cy, "click", 1);
const type = (value: string) => x("type", "--delay", 0, "--clearmodifiers", "--", value);
function visible() {
  try { return x("search", "--onlyvisible", "--name", "^Estragon IDE").split("\n").at(-1); }
  catch { return undefined; }
}
async function until<T>(name: string, check: () => T | undefined | false, timeout = 70000): Promise<T> {
  const end = performance.now() + timeout;
  while (performance.now() < end) {
    try {
      const result = check();
      if (result) return result;
    } catch (error) {
      if (!(error instanceof SyntaxError) && (error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    }
    await delay(60);
  }
  throw Error("Timed out: " + name);
}
function capture(w: string, name = "current") {
  const image = join(work, name + ".png");
  run("import", ["-window", w, image]);
  return image;
}
const text = (w: string, name?: string) => run("tesseract", [capture(w, name), "stdout", "--psm", "11"]);
const status = (w: string, pattern: RegExp, name?: string, timeout?: number) =>
  until(pattern.source, () => pattern.test(text(w, name)), timeout);
const ms = (since: number) => Math.round(performance.now() - since);
let child: ChildProcess | undefined;
let w = "";
async function launch(label: string) {
  const started = performance.now();
  child = spawn(join(packageDir, "estragon-ide"), [engine], { env, stdio: "inherit" });
  w = await until("IDE window", visible);
  focus(w);
  await status(w, /Offline.*cached and local ZIPs/i);
  measure[label] = ms(started);
}
async function close() {
  focus(w);
  for (let attempt = 0; attempt < 3 && child?.exitCode === null; attempt++) {
    key("alt+F4");
    await delay(700);
  }
  await until("clean exit", () => child?.exitCode === 0);
}
async function open(recordTiming = true) {
  if (!isCandidate) click(w, 205, 155);
  key("ctrl+a");
  type(project);
  const started = performance.now();
  key("Return");
  await status(w, /Project opened with its existing lock/i, "open");
  if (recordTiming) measure.projectOpenMs = ms(started);
  const editor = performance.now();
  if (isCandidate) key("alt+e");
  else click(w, 465, 380);
  await status(w, /Counter.gogo/i, "editor");
  if (recordTiming) measure.editorOpenMs = ms(editor);
}
const draft = join(app, "drafts", createHash("sha256").update(project).digest("hex"),
  createHash("sha256").update("src/Counter.gogo").digest("hex") + ".json");
const analysis = join(app, "analysis");
function getReply() {
  if (!existsSync(analysis)) return "";
  for (const name of readdirSync(analysis)) {
    const path = join(analysis, name, "reply.json");
    if (existsSync(path)) return path;
  }
  return "";
}

try {
  await launch("coldStartupMs");
  await close();
  await launch("warmStartupMs");
  const pid = child!.pid!;
  const ticks = () => {
    const match = readFileSync("/proc/" + pid + "/stat", "utf8").split(") ").at(-1)!.split(" ");
    return Number(match[11]) + Number(match[12]);
  };
  const idleStart = performance.now();
  const before = ticks();
  await delay(5000);
  measure.idle = {
    durationMs: ms(idleStart), cpuPercentOfOneCore: 100000 * (ticks() - before) /
      (Number(run("getconf", ["CLK_TCK"])) * (performance.now() - idleStart)),
    rssKiB: Number(run("ps", ["-o", "rss=", "-p", String(pid)])), gpu: "unavailable (Mesa llvmpipe)",
  };
  await open();
  if (isCandidate) key("alt+2");
  else click(w, 385, 307);
  key("ctrl+End", "Up", "End");
  const typed = performance.now();
  key("BackSpace", "BackSpace");
  await until("durable keyboard edit", () => existsSync(draft) && JSON.parse(readFileSync(draft, "utf8")).text.includes("self.cou\n"));
  assert.equal(JSON.parse(readFileSync(draft, "utf8")).text, original.replace("self.count\n", "self.cou\n"),
    "Workspace shortcuts must leave authored text untouched");
  measure.typingToDraftMs = ms(typed);

  const completions = [];
  for (let iteration = 0; iteration < 4; iteration++) {
    key("Escape");
    const previous = getReply();
    const revision = previous ? statSync(previous, { bigint: true }).mtimeNs : 0n;
    const requested = performance.now();
    key("ctrl+space");
    await until("real language reply", () => {
      const reply = getReply();
      if (!reply || statSync(reply, { bigint: true }).mtimeNs === revision) return false;
      const data = JSON.parse(readFileSync(reply, "utf8"));
      return data.options.some((option: { insert: string }) => option.insert === "count");
    });
    completions.push(ms(requested));
  }
  measure.completionToReplyMs = completions;
  capture(w, "completion");

  child!.kill("SIGKILL");
  await until("owned host crash", () => child?.signalCode === "SIGKILL");
  assert.equal(readFileSync(source, "utf8"), original);
  await launch("recoveryStartupMs");
  await open(false);
  await status(w, /Unsaved|Recovery drafts/i, "recovery");
  if (isCandidate) {
    const scale = () => JSON.parse(readFileSync(join(app, "preferences.json"), "utf8"));
    key("alt+2", "ctrl+equal");
    await until("keyboard interface scale", () => scale().scale_mode === "manual" && scale().zoom > 1);
    key("ctrl+0");
    await until("keyboard reset scale", () => scale().scale_mode === "auto");
  } else click(w, 385, 307);
  key("ctrl+End", "Up", "End");
  type("nt");
  key("ctrl+s");
  await until("recovered and saved", () => !existsSync(draft) && readFileSync(source, "utf8") === original);
  if (isCandidate) {
    // Give CodeEdit's native typing group time to close before a separate edit.
    await delay(3500);
    key("ctrl+End");
    type("var readiness_broken := (");
    await status(w, /Syntax\s+src\/Counter\.gogo:38:25\s+Unclosed/i, "mapped-problem");
    key("alt+3", "Return", "ctrl+z");
    await until("keyboard problem navigation and native undo", () => !existsSync(draft));
    console.log("PASS keyboard-only project open, file focus, scale, mapped diagnostic navigation and undo");
  }
  if (isCandidate) key("F7");
  else click(w, 629, 39);
  await status(w, /Trust project code/i);
  const build = performance.now();
  key("Return");
  await status(w, /Build passed/i, "large-build", 130000);
  measure.largeBuildMs = ms(build);
  const inspect = join(app, "requests");
  const receipts = readdirSync(inspect).map(name => join(inspect, name, "build.json")).filter(existsSync)
    .map(path => JSON.parse(readFileSync(path, "utf8")));
  assert(receipts.some(report => report.ok && report.outputs.length === count + 1));
  if (isCandidate) key("alt+m");
  await close();
  const traces = readdirSync(app).filter(name => name.startsWith("performance-")).map(name => readFileSync(join(app, name), "utf8"));
  writeFileSync(join(work, "measurements.json"), JSON.stringify(measure, null, 2) + "\n");
  if (isCandidate) writeFileSync(join(work, "profile.jsonl"), traces.join(""));
  console.log("PASS native cold and warm start, 181-source project and language, forced dirty recovery and trusted build");
  console.log(JSON.stringify(measure));
} finally {
  if (child && child.exitCode === null && child.signalCode === null) child.kill();
}
