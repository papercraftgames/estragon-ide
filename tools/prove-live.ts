import assert from "node:assert/strict";
import { execFileSync, spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { isAbsolute, join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";

const [engine, work, archive, mode, unrelatedProject] = process.argv.slice(2);
assert(engine && work && archive && [engine, work, archive].every(isAbsolute) && process.env.DISPLAY,
  "Usage: prove-live.ts ENGINE BOOTSTRAPPED_WORKSPACE BETA62_ZIP [--stale-probe | --isolation ABSOLUTE_PROJECT]");
assert(!mode || mode === "--stale-probe" || (mode === "--isolation" && unrelatedProject && isAbsolute(unrelatedProject)));
const evidence = join(work, "live-evidence");
mkdirSync(evidence);
const payload = join(work, "bootstrap");
if (mode === "--stale-probe") {
  const adapter = join(payload, "live-target.gd");
  const source = readFileSync(adapter, "utf8");
  const send = '\tpipe.send(["ack", key, serial, result])';
  assert(source.includes(send) && !source.includes("wrong fixture ack"));
  // Negative routing probe only. The default native rendering proof uses
  // exactly the released SDK and freshly bootstrapped IDE adapter.
  writeFileSync(adapter, source.replace(send, [
    '\tpipe.send(["ack", "wrong fixture ack", serial, result])',
    '\tpipe.send(["ack", key, serial - 1, result])', send,
  ].join("\n")));
}
const project = join(work, "Live Counter");
const source = join(project, "src/Counter.gogo");
const requests = join(work, "data/godot/app_userdata/Estragon IDE Proof/requests");
const lock = join(project, ".estragon-ide-lock");
const marker = join(project, ".estragon-ide-running.json");
const artifactRoot = join(project, ".godot/estragon/live");
const digest = (path: string) => createHash("sha256").update(readFileSync(path)).digest("hex");
const run = (command: string, args: string[]) =>
  execFileSync(command, args, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], timeout: 6000 }).trim();
const xdo = (...args: string[]) => run("xdotool", args);
const focus = (window: string) => xdo("windowactivate", "--sync", window);
const click = (window: string, x: number, y: number) => xdo("mousemove", "--window", window, String(x), String(y), "click", "1");
const type = (value: string) => xdo("type", "--delay", "0", "--clearmodifiers", value);
function enter(window: string, x: number, y: number, value: string) {
  click(window, x, y);
  xdo("key", "ctrl+a", "BackSpace");
  type(value);
}
function visible(title: string) {
  try { return xdo("search", "--onlyvisible", "--name", "^" + title).split("\n").at(-1); }
  catch { return undefined; }
}
async function until<T>(name: string, check: () => T | undefined | false, timeout = 45000): Promise<T> {
  const end = performance.now() + timeout;
  while (performance.now() < end) {
    try { const value = check(); if (value) return value; }
    catch (error) { if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error; }
    await delay(100);
  }
  throw Error("Timed out: " + name);
}
function capture(window: string, name = "current") {
  const path = join(evidence, name + ".png");
  run("import", ["-window", window, path]);
  return path;
}
function waitText(window: string, pattern: RegExp, name?: string) {
  return until(pattern.source, () => pattern.test(run("tesseract", [capture(window, name), "stdout", "--psm", "11"])));
}
function status(window: string, pattern: RegExp, name?: string) {
  focus(window);
  return waitText(window, pattern, name);
}
function read<T>(path: string): T { return JSON.parse(readFileSync(path, "utf8")); }
const entries = (path: string) => existsSync(path) ? readdirSync(path) : [];
const files = () => ["Counter.gd", "Counter.gd.map.json", "Counter.gd.uid", "launch.tscn"]
  .map(name => digest(join(project, "src/generated", name)));
interface Runtime { count: number; title: string; pid: number; node: string; label: string; button: string }
interface Acknowledgement {
  sdk: string; revision: number; last_applied: number; outcome: string; save_to_ack_ms: number;
  save_to_draw_ms?: number; pid: number; receipt: { rejected: number; renders: number };
}

const unrelated = unrelatedProject && spawn(engine, ["--headless", "--path", unrelatedProject], {
  env: { ...process.env, XDG_CONFIG_HOME: join(work, "isolation/config"),
    XDG_CACHE_HOME: join(work, "isolation/cache"), XDG_DATA_HOME: join(work, "isolation/data") },
  stdio: "ignore",
});
const unrelatedSource = unrelatedProject ? digest(join(unrelatedProject, "src/generated/Counter.gd")) : "";
const kickoff = performance.now();
const ide = spawn(engine, ["--path", join(work, "IDE host"), "--audio-driver", "Dummy", "--log-file",
  join(evidence, "ide.log"), "--", payload, engine], {
  env: { ...process.env, XDG_CONFIG_HOME: join(work, "config"), XDG_CACHE_HOME: join(work, "cache"),
    XDG_DATA_HOME: join(work, "data") }, stdio: "inherit",
});
assert(ide.pid);
const hostPid = ide.pid;
const child = (name: string) => {
  const children = readFileSync(`/proc/${hostPid}/task/${hostPid}/children`, "utf8").trim().split(/ +/);
  return children.filter(Boolean).map(Number).find(pid => {
    try { return readFileSync(`/proc/${pid}/cmdline`, "utf8").includes("/" + name + ".gd\0"); }
    catch { return false; }
  });
};
const alive = (pid: number) => existsSync(`/proc/${pid}/stat`);
const ticks = () => {
  const values = readFileSync(`/proc/${hostPid}/stat`, "utf8").split(") ").at(-1)!.split(" ");
  return Number(values[11]) + Number(values[12]);
};
let shell: string | undefined;
try {
  const window = shell = await until("IDE", () => visible("Estragon IDE"));
  await status(window, /Project manager/i);
  const startup = Math.round(performance.now() - kickoff);
  await status(window, /GitHub.*published releases/is);
  const started = performance.now(), beforeIdle = ticks();
  await delay(5000);
  writeFileSync(join(evidence, "idle.json"), JSON.stringify({ startup_ms: startup,
    cpu_percent_one_core: (ticks() - beforeIdle) * 100000 / Number(run("getconf", ["CLK_TCK"])) / (performance.now() - started),
    rss_kib: Number(run("ps", ["-o", "rss=", "-p", String(hostPid)])) }, null, 2));

  // Real manager install. The exact pin is first among the released betas.
  click(window, 451, 252);
  const release = await until("beta.62 menu row", () => {
    const row = run("tesseract", [capture("root"), "stdout", "--psm", "11", "tsv"])
      .split("\n").find(line => line.startsWith("5\t") && /\bv0\.1\.0-beta\.62\b/.test(line));
    if (!row) return false;
    const fields = row.split("\t");
    return [Math.round(+fields[6] + +fields[8] / 2), Math.round(+fields[7] + +fields[9] / 2)];
  });
  xdo("mousemove", String(release[0]), String(release[1]), "click", "1");
  await status(window, /v0\.1\.0-beta\.62/i, "release");
  enter(window, 160, 204, "Live Counter");
  enter(window, 600, 204, work);
  enter(window, 678, 333, archive);
  click(window, 77, 380);
  await status(window, /Created with the verified.*beta.62/is, "installed");
  const manifest = read<{ sdk: { tag: string; sha256: string } }>(join(project, "estragon.ide.json"));
  assert.equal(manifest.sdk.tag, "v0.1.0-beta.62");
  assert.equal(manifest.sdk.sha256, digest(archive));
  assert.match(readFileSync(join(work, "IDE host/addons/estragon/editor/plugin.cfg"), "utf8"), /0\.1\.0-beta\.63/);
  assert(!readFileSync(join(project, "project.godot"), "utf8").includes("editor_plugins"));
  console.log("PASS explicit beta.62 acquisition with independent beta.63 host and disabled editor plugin");

  // Instrument only the disposable authored fixture. Production bootstrap
  // and SDK remain byte-for-byte those used by the IDE.
  const original = readFileSync(source, "utf8")
    .replace('text="Counter"', 'name="ProofTitle" text="Counter"')
    .replace('text="Increment"', 'name="ProofButton" text="Increment"')
    .replace("    get_window().size = Vector2i(520, 310)", "    get_window().size = Vector2i(520, 310)\n    get_tree().create_timer(0.10).timeout.connect(sample)")
    + `
var previous_sample: String = ""
func sample() -> void:
    var title := find_child("ProofTitle", true, false)
    var button := find_child("ProofButton", true, false)
    if title != null and button != null:
        var state := JSON.stringify({"pid": OS.get_process_id(), "count": count,
            "title": title.get("text"), "node": str(get_instance_id()),
            "label": str(title.get_instance_id()), "button": str(button.get_instance_id())})
        if state != previous_sample:
            previous_sample = state
            var file := FileAccess.open("user://counter-proof.tmp", FileAccess.WRITE)
            file.store_string(state)
            file.close()
            DirAccess.rename_absolute("user://counter-proof.tmp", "user://counter-proof.json")
    get_tree().create_timer(0.10).timeout.connect(sample)
`;
  writeFileSync(source, original);
  const titleRow = original.split("\n").findIndex(line => line.includes('name="ProofTitle"'));
  const rootRow = original.split("\n").findIndex(line => line.includes('name="CounterView"'));
  const rootLine = original.split("\n")[rootRow]!.trim();
  const ordinaryRow = original.split("\n").findIndex(line => line.includes("count += 1"));
  const titleLine = (title: string) => `<Text name="ProofTitle" text="${title}" font_size={32} color={Color("#edf4ff")} />`;
  function editLine(row: number, text: string) {
    focus(window);
    click(window, 402, 325);
    xdo("key", "ctrl+Home");
    xdo("key", "--repeat", String(row), "--delay", "5", "Down");
    xdo("key", "Home", "shift+End");
    type(text);
  }
  const save = () => xdo("key", "ctrl+s");
  async function trusted(x: number, name: string) {
    focus(window);
    click(window, x, 39);
    await waitText(window, /Trust project code/i, name);
    xdo("key", "Return");
  }
  function newRequest(before: string[]) {
    return until("fresh project request", () => entries(requests).find(name => !before.includes(name)));
  }
  async function start(name: string) {
    const before = entries(requests);
    await trusted(719, name);
    const request = await newRequest(before);
    const screen = await until("game window", () => visible("Estragon Counter"));
    await status(window, /Live View connected/i);
    return { request, screen };
  }
  const sample = (request: string) => join(requests, request, "data/godot/app_userdata/Estragon IDE Proof/counter-proof.json");
  const observe = (request: string, condition: (state: Runtime) => boolean) =>
    until("native Counter state", () => { const state = read<Runtime>(sample(request)); return condition(state) ? state : false; });
  const ackFile = (request: string) => join(requests, request, "live-state.json");
  const ack = (request: string, after: number) => until("SDK acknowledgement and first draw", () => {
    const value = read<Acknowledgement>(ackFile(request));
    return value.revision > after && value.save_to_draw_ms !== undefined ? value : false;
  });

  click(window, 465, 380);
  await status(window, /Save all/i);
  click(window, 513, 39);
  await status(window, /next trusted Run/i, "opt-in");
  const first = await start("trusted-run");
  const firstWorker = await until("owned live worker", () => child("live-worker"));
  focus(first.screen);
  click(first.screen, 155, 228);
  const before = await observe(first.request, state => state.count === 1);
  capture(first.screen, "before");
  editLine(titleRow, titleLine("Retained title"));
  save();
  const applied = await ack(first.request, 0);
  const after = await observe(first.request, state => state.title === "Retained title");
  assert.deepEqual(after, { ...before, title: "Retained title" });
  assert.equal(applied.pid, before.pid);
  assert.equal(applied.sdk, "v0.1.0-beta.62");
  assert.equal(applied.receipt.rejected, 0);
  assert.equal(applied.receipt.renders, 1);
  focus(first.screen);
  capture(first.screen, "after");
  writeFileSync(join(evidence, "retained.json"), JSON.stringify({ before, after, applied }, null, 2));
  console.log("PASS real title edit retained count, PID, native node identity and SDK receipt");
  if (mode === "--stale-probe") {
    console.log("PASS wrong-token and stale native ACKs were ignored before accepting the matching SDK acknowledgement");
  } else {
    await lifecycle();
  }

  async function lifecycle() {

    const valid = files();
    editLine(titleRow, "<MissingLiveWidget />");
    save();
    await status(window, /build rejected.*running revision was retained/is, "invalid");
    assert.deepEqual(files(), valid);
    assert.deepEqual(await observe(first.request, state => state.title === "Retained title"), after);
    await waitText(window, /MissingLiveWidget/i);
    editLine(titleRow, titleLine("Counter"));
    save();
    const reverted = await ack(first.request, applied.revision);
    assert.deepEqual(await observe(first.request, state => state.title === "Counter"), before);
    focus(first.screen);
    click(first.screen, 155, 228);
    await observe(first.request, state => state.count === 2);
    console.log("PASS invalid-source rollback, mapped diagnostic, repair/revert and retained input");

    const preflightBytes = files();
    editLine(rootRow, rootLine.replace('width="90vw"', 'width={str("invalid length")}'));
    save();
    await status(window, /Live View rejected revision/i, "preflight-rejected");
    await until("preflight rollback unlock", () => !existsSync(lock));
    const denied = read<Acknowledgement>(ackFile(first.request));
    assert.equal(denied.receipt.rejected, 1);
    assert.equal(denied.last_applied, reverted.revision);
    assert.equal(denied.save_to_draw_ms, undefined);
    assert.deepEqual(files(), preflightBytes);
    editLine(rootRow, rootLine);
    editLine(titleRow, titleLine("After preflight repair"));
    save();
    const repaired = await ack(first.request, denied.revision);
    await observe(first.request, state => state.title === "After preflight repair");
    console.log("PASS native preflight rejection kept the running view and generated bytes, then repair applied");

    process.kill(firstWorker, "SIGSTOP");
    try {
      editLine(titleRow, titleLine("First in flight"));
      save();
      await until("candidate publication lock", () => existsSync(lock));
      editLine(titleRow, titleLine("Queued intermediate"));
      save();
      editLine(titleRow, titleLine("Latest save"));
      save();
    } finally {
      process.kill(firstWorker, "SIGCONT");
    }
    const coalesced = await observe(first.request, state => state.title === "Latest save");
    assert.equal(coalesced.count, 2);
    assert.equal(coalesced.pid, before.pid);
    const latest = await ack(first.request, repaired.revision + 1);
    assert.equal(latest.revision, repaired.revision + 2);
    await until("coalesced publication complete", () => !existsSync(lock));
    const saved = readFileSync(source, "utf8");
    editLine(titleRow, titleLine("Draft conflict"));
    writeFileSync(source + ".external", saved.replace("Latest save", "Disk conflict"));
    renameSync(source + ".external", source);
    save();
    await status(window, /External change/i, "conflict");
    assert.equal(read<Acknowledgement>(ackFile(first.request)).revision, latest.revision);
    assert(readFileSync(source, "utf8").includes("Disk conflict"));
    assert.equal((await observe(first.request, state => state.title === "Latest save")).count, 2);
    writeFileSync(source, saved);
    editLine(titleRow, titleLine("Latest save"));
    save();
    console.log("PASS rapid saves reach the latest source and external conflicts keep both disk and running state");

    editLine(ordinaryRow, "count += 2");
    save();
    await status(window, /restart required/i, "restart-required");
    assert.equal((await observe(first.request, state => state.title === "Latest save")).pid, before.pid);
    const restarted = await start("restart");
    const newState = await observe(restarted.request, state => state.count === 0);
    assert.notEqual(newState.pid, before.pid);
    assert(!alive(firstWorker));
    focus(restarted.screen);
    click(restarted.screen, 155, 228);
    await observe(restarted.request, state => state.count === 2);
    console.log("PASS SDK requests restart for an ordinary method and fresh Run executes the new behavior");

    const workerPid = await until("restarted worker", () => child("live-worker"));
    process.kill(workerPid, "SIGKILL");
    await status(window, /worker exited|worker connection was lost/i, "worker-crash");
    await until("owned game and marker cleaned up", () => !visible("Estragon Counter") && !existsSync(marker) && !existsSync(lock));
    assert.deepEqual(entries(artifactRoot), []);
    const crash = await start("after-worker-crash");
    const crashWorker = await until("new worker", () => child("live-worker"));
    const doomed = await observe(crash.request, state => state.count === 0);
    process.kill(doomed.pid, "SIGKILL");
    await status(window, /game connection was lost|exited with status/i, "game-crash");
    await until("worker and marker cleaned up", () => !alive(crashWorker) && !existsSync(marker));
    assert.deepEqual(entries(artifactRoot), []);
    const stopped = await start("before-stop");
    const stopPid = await until("game worker before Stop", () => child("live-worker"));
    focus(window);
    click(window, 800, 39);
    await status(window, /Project stopped/i, "stopped");
    assert(!alive(stopPid) && !visible("Estragon Counter") && !existsSync(marker));
    assert.deepEqual(entries(artifactRoot), []);
    assert(stopped.request);
    console.log("PASS owned Stop, worker/game crash recovery, and session cleanup");

    const closing = await start("before-close");
    const closeGame = await observe(closing.request, state => state.count === 0);
    const closeWorker = await until("worker before IDE close", () => child("live-worker"));
    focus(window);
    xdo("key", "Alt+F4");
    await until("IDE closes its live processes", () => !alive(closeGame.pid) && !alive(closeWorker) && !existsSync(marker));
    assert.deepEqual(entries(artifactRoot), []);
    if (unrelated && unrelatedProject) {
      assert(unrelated.pid && alive(unrelated.pid));
      assert.equal(digest(join(unrelatedProject, "src/generated/Counter.gd")), unrelatedSource);
      console.log("PASS IDE close cleaned its session while the unrelated beta.61 game kept running unchanged");
    }
  }
} finally {
  if (unrelated && unrelated.exitCode === null) unrelated.kill();
  if (shell && visible("Estragon IDE")) {
    focus(shell);
    xdo("key", "Alt+F4");
  }
  await until("IDE exit", () => ide.exitCode !== null || ide.signalCode !== null, 5000).catch(() => ide.kill("SIGTERM"));
}
