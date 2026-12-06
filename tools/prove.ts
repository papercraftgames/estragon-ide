import assert from "node:assert/strict";
import { execFileSync, spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { isAbsolute, join } from "node:path";

const [engine, workspace] = process.argv.slice(2);
assert(engine && workspace && isAbsolute(engine) && isAbsolute(workspace) && process.env.DISPLAY,
  "Usage: run under Xvfb/Openbox: prove.ts ABSOLUTE_ENGINE ALREADY_BOOTSTRAPPED_WORKSPACE");
const work = workspace;
const payload = join(work, "bootstrap");
const evidence = join(work, "evidence");
mkdirSync(evidence);
const user = join(work, "data/godot/app_userdata/Estragon IDE Proof");
const requests = join(user, "requests");
const samples = join(user, "proof-projects");
const artifacts = ["Counter.gd", "Counter.gd.map.json", "Counter.gd.uid", "launch.tscn"];

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));
const run = (command: string, args: string[]) =>
  execFileSync(command, args, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], timeout: 5000 }).trim();
const xdo = (...args: string[]) => run("xdotool", args);
// Client coordinates for the proof’s fixed default native window sizes.
const click = (window: string, x: number, y: number) =>
  xdo("mousemove", "--window", window, String(x), String(y), "click", "1");
const visible = (title: string) => {
  try { return xdo("search", "--onlyvisible", "--name", "^" + title).split("\n").at(-1); }
  catch { return undefined; }
};
async function until<T>(description: string, check: () => T | undefined | false, timeout = 45_000): Promise<T> {
  const start = performance.now();
  while (performance.now() - start < timeout) {
    const value = check();
    if (value) return value;
    await delay(125);
  }
  throw new Error("Timed out waiting for " + description);
}
function capture(window: string, name = "current") {
  const png = join(evidence, name + ".png");
  run("import", ["-window", window, png]);
  return png;
}
const readScreen = (window: string, name?: string) =>
  run("tesseract", [capture(window, name), "stdout", "--psm", "11"]);
const waitText = (window: string, expected: RegExp, name?: string) =>
  until(expected.source, () => {
    const text = readScreen(window, name);
    return expected.test(text) ? text : false;
  });

function clickWord(window: string, word: string, png = capture(window), left = 0, top = 0) {
  const rows = run("tesseract", [png, "stdout", "--psm", "11", "tsv"])
    .split("\n").map(line => line.split("\t")).filter(columns => columns[11] === word);
  const box = rows[0];
  assert(box, "Missing native control label " + word);
  xdo("mousemove", "--window", window, String(Math.round(left + +box[6] + +box[8] / 2)),
    String(Math.round(top + +box[7] + +box[9] / 2)), "click", "1");
}

function dirs(path: string) {
  return existsSync(path) ? readdirSync(path).sort().map(name => join(path, name)) : [];
}
async function accept(shell: string, action: "Build" | "Run", captureName?: string) {
  const before = new Set(dirs(requests));
  xdo("windowactivate", "--sync", shell);
  click(shell, action === "Build" ? 72 : 161, 233);
  const cropped = join(evidence, "dialog.png");
  await until("trust dialog", () => {
    const png = capture(shell, captureName);
    run("convert", [png, "-crop", "490x250+235+187", "+repage", cropped]);
    return /Trust project code/i.test(run("tesseract", [cropped, "stdout", "--psm", "6"]));
  });
  if (captureName) {
    assert.deepEqual(dirs(requests), [...before]);
    assert(!visible("Estragon Counter"));
  }
  clickWord(shell, "continue", cropped, 235, 187);
  return until("new request", () => dirs(requests).find(path => !before.has(path)));
}
const digest = (bytes: Buffer) => createHash("sha256").update(bytes).digest("hex");
const fileHash = (path: string) => digest(readFileSync(path));
const inventory = (project: string) => artifacts.map(name => fileHash(join(project, "src/generated", name)));
function auditSDK(project: string) {
  const archive = join(payload, "estragon.zip");
  const files = run("unzip", ["-Z", "-1", archive]).split("\n");
  for (const file of files) {
    const expected = execFileSync("unzip", ["-p", archive, file]);
    assert.equal(fileHash(join(project, file)), digest(expected), file);
  }
}
const receipt = (request: string) => JSON.parse(readFileSync(join(request, "build.json"), "utf8"));
const counterWindow = () => until("Counter window", () => visible("Estragon Counter"));
async function stop(shell: string) {
  xdo("windowactivate", "--sync", shell);
  click(shell, 247, 233);
  await until("owned Counter window to close", () => !visible("Estragon Counter"));
  await waitText(shell, /Counter stopped/i);
}

const hostStart = performance.now();
const godot = spawn(engine, ["--path", join(work, "IDE host"), "--audio-driver", "Dummy",
  "--log-file", join(evidence, "shell.log"), "--", payload, engine], {
  env: { ...process.env, XDG_CONFIG_HOME: join(work, "config"),
    XDG_DATA_HOME: join(work, "data"), XDG_CACHE_HOME: join(work, "cache") },
  stdio: "inherit",
});
assert(godot.pid);
const hostPid = godot.pid;
let shell: string | undefined;
try {
  shell = await until("shell window", () => visible("Estragon IDE"));
  await waitText(shell, /Project workspace/i, "shell-idle");
  const renderedMs = Math.round(performance.now() - hostStart);
  const ticks = () => {
    const stat = readFileSync(`/proc/${hostPid}/stat`, "utf8").split(") ").at(-1)!.split(" ");
    return +stat[11] + +stat[12];
  };
  const idleStart = performance.now();
  const idleTicks = ticks();
  await delay(5000);
  const elapsed = performance.now() - idleStart;
  const frequency = +run("getconf", ["CLK_TCK"]);
  const rss = +run("ps", ["-o", "rss=", "-p", String(hostPid)]);
  const baseline = { renderedMs, idleMs: Math.round(elapsed),
    cpuPercentOfOneCore: (ticks() - idleTicks) * 100_000 / frequency / elapsed, rssKiB: rss };
  writeFileSync(join(evidence, "baseline.json"), JSON.stringify(baseline, null, 2) + "\n");

  click(shell, 851, 179);
  await waitText(shell, /Counter created/i);
  const [first] = dirs(samples);
  assert(first && first.includes(" "));
  assert(!existsSync(join(first, "project.godot")), "Create and browse must not import or execute");
  const cold = await accept(shell, "Build", "shell-trust");
  await waitText(shell, /Build passed/i, "shell-build");
  assert(existsSync(join(cold, "import.log")));
  assert.equal(receipt(cold).isolated_preflight.status, "PASS");
  assert.equal(receipt(cold).work.validated, 1);
  assert(!visible("Estragon Counter"), "Build must not start a game");
  assert(!visible("Godot Engine"), "Stock editor GUI appeared");
  const firstGenerated = inventory(first);
  console.log("PASS cold Build, trust, actual-path receipt");

  const source = join(first, "src/Counter.gogo");
  const original = readFileSync(source, "utf8");
  const play = await accept(shell, "Run");
  const counter = await counterWindow();
  await waitText(counter, /Count:\s*0/i, "counter-zero");
  click(counter, 155, 228);
  await waitText(counter, /Count:\s*1/i, "counter-increment");
  click(counter, 393, 228);
  await waitText(counter, /Count:\s*0/i, "counter-reset");
  assert.equal(receipt(play).work.written, 0);
  await stop(shell);
  console.log("PASS native pointer increment/reset and owned Stop");

  const edited = original.replace('text="Counter"', 'text="Edited Counter"');
  assert.notEqual(original, edited);
  writeFileSync(source, edited);
  await accept(shell, "Run");
  const changedGame = await counterWindow();
  await waitText(changedGame, /Edited Counter/i, "counter-edited");
  const changed = inventory(first);
  assert.notEqual(changed[0], firstGenerated[0]);
  assert.equal(changed[2], firstGenerated[2]);
  process.kill(+xdo("getwindowpid", changedGame), "SIGKILL");
  await waitText(shell, /Counter exited with status/i);
  console.log("PASS valid edit and game crash recovery");

  for (const [name, invalid] of [
    ["syntax", edited.replace("</Entry>", "</VBox>")],
    ["semantic", edited.replace("count += 1", 'count = "invalid"')],
  ]) {
    assert.notEqual(edited, invalid);
    writeFileSync(source, invalid);
    const rejected = await accept(shell, "Run");
    await until("new rejected build receipt", () => existsSync(join(rejected, "build.json")));
    await until("rejected build to release its lock", () => !existsSync(join(first, ".estragon-ide-lock")));
    await waitText(shell, /Build rejected/i, "shell-rejected-" + name);
    assert.equal(receipt(rejected).ok, false);
    assert.match(JSON.stringify(receipt(rejected).source_diagnostics), /src\/Counter\.gogo/);
    assert.deepEqual(inventory(first), changed);
    assert(!visible("Estragon Counter"), "Rejected Run started a game");
  }
  writeFileSync(source, original);
  await accept(shell, "Run");
  const repaired = await counterWindow();
  await waitText(repaired, /Count:\s*0/i);
  await stop(shell);
  assert.deepEqual(inventory(first), firstGenerated);
  console.log("PASS syntax and semantic rejection, generated rollback and repair");

  const aborted = await accept(shell, "Run");
  const worker = await until("owned worker PID", () => {
    const children = readFileSync(`/proc/${hostPid}/task/${hostPid}/children`, "utf8").trim().split(/ +/);
    return children.filter(Boolean).find(pid => {
      try { return readFileSync(`/proc/${pid}/cmdline`, "utf8").includes("\0--script\0"); }
      catch { return false; }
    });
  });
  process.kill(+worker, "SIGKILL");
  await until("crashed worker to release its lock", () => !existsSync(join(first, ".estragon-ide-lock")));
  await waitText(shell, /Build rejected/i);
  assert(!existsSync(join(aborted, "run.log")));
  assert.deepEqual(inventory(first), firstGenerated);
  assert(!existsSync(join(first, ".estragon-ide-lock")));
  console.log("PASS worker crash, process lock release and retained output");

  const second = join(work, "Reopened Counter project");
  mkdirSync(join(second, "src"), { recursive: true });
  for (const name of ["estragon.ide.json", "src/Counter.gogo"]) {
    writeFileSync(join(second, name), readFileSync(join(first, name)));
  }
  xdo("windowactivate", "--sync", shell);
  // Click the path field, which fills the first row between the left margin and Open.
  xdo("mousemove", "--window", shell, "245", "178", "click", "1", "key", "ctrl+a");
  xdo("type", "--clearmodifiers", second);
  click(shell, 728, 178);
  await waitText(shell, /Counter selected/i);
  const reopened = await accept(shell, "Run");
  const reopenedGame = await counterWindow();
  await waitText(reopenedGame, /Count:\s*0/i);
  await stop(shell);
  assert(existsSync(join(second, ".godot/global_script_class_cache.cfg")));
  assert.deepEqual(inventory(second), firstGenerated);
  assert.deepEqual(inventory(first), firstGenerated);
  assert(existsSync(join(reopened, "import.log")));
  auditSDK(join(work, "IDE host"));
  auditSDK(first);
  auditSDK(second);
  console.log("PASS source-only reopen, paths with spaces, two roots, stable generated bytes and SDK audit");
  console.log("PASS shell baseline", baseline);
} finally {
  if (shell) {
    xdo("windowactivate", "--sync", shell);
    xdo("key", "Alt+F4");
  }
  await until("shell exit", () => godot.exitCode !== null || godot.signalCode !== null, 5000)
    .catch(() => godot.kill("SIGTERM"));
}
