import assert from "node:assert/strict";
import { execFileSync, spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync, lstatSync, rmSync, symlinkSync, watch } from "node:fs";
import { isAbsolute, join } from "node:path";

const [engine, workspace, mode] = process.argv.slice(2);
assert(engine && workspace && isAbsolute(engine) && isAbsolute(workspace) && process.env.DISPLAY,
  "Usage: run under Xvfb/Openbox: prove.ts ABSOLUTE_ENGINE ALREADY_BOOTSTRAPPED_WORKSPACE");
const work = workspace;
const payload = join(work, "bootstrap");
const evidence = join(work, "evidence");
mkdirSync(evidence);
const user = join(work, "data/godot/app_userdata/Estragon IDE Proof");
const requests = join(user, "requests");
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

function clickWord(window: string, word: string, png = capture(window), left = 0, top = 0, useLast = false) {
  const rows = run("tesseract", [png, "stdout", "--psm", "11", "tsv"])
    .split("\n").map(line => line.split("\t")).filter(columns => columns[11] === word);
  const box = useLast ? rows.at(-1) : rows[0];
  assert(box, "Missing native control label " + word);
  xdo("mousemove", "--window", window, String(Math.round(left + +box[6] + +box[8] / 2)),
    String(Math.round(top + +box[7] + +box[9] / 2)), "click", "1");
}

function dirs(path: string) {
  return existsSync(path) ? readdirSync(path).sort().map(name => join(path, name)) : [];
}
async function confirmDialog(shell: string, action: string, title: RegExp, captureName?: string) {
  const cropped = join(evidence, "dialog.png");
  await until("trust dialog", () => {
    const png = capture(shell, captureName ?? "current");
    run("convert", [png, "-crop", "550x305+205+160", "+repage", cropped]);
    return title.test(run("tesseract", [cropped, "stdout", "--psm", "6"]));
  });
  clickWord(shell, action, cropped, 205, 160, true);
}
async function accept(shell: string, action: "Build" | "Run", captureName?: string) {
  const before = new Set(dirs(requests));
  xdo("windowactivate", "--sync", shell);
  click(shell, action === "Build" ? 720 : 809, 380);
  await confirmDialog(shell, "continue", /Trust project code/i, captureName);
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
async function stop(shell: string, title = "Estragon Counter") {
  xdo("windowactivate", "--sync", shell);
  click(shell, 890, 380);
  await until("owned project window to close", () => !visible(title));
  await waitStatus(shell, /Project stopped/i);
}

async function chooseRelease(shell: string, row: number) {
  // The real 60-item native popup opens at the client top and scrolls.
  click(shell, 500, 252);
  await delay(250);
  click(shell, 180, Math.round(17 + row * 27.5));
  await delay(125);
}

function enter(shell: string, x: number, y: number, value: string) {
  click(shell, x, y);
  xdo("key", "ctrl+a", "BackSpace");
  if (value) xdo("type", "--clearmodifiers", value);
}

async function waitStatus(shell: string, expected: RegExp, name?: string) {
  return until(expected.source, () => {
    const image = capture(shell, name);
    const crop = join(evidence, "status.png");
    run("convert", [image, "-crop", "895x44+32+405", "+repage", crop]);
    const read = run("tesseract", [crop, "stdout", "--psm", "7"]);
    return expected.test(read) ? read : false;
  });
}

async function createProject(shell: string, name: string, zip = "") {
  enter(shell, 170, 204, name);
  enter(shell, 620, 204, work);
  enter(shell, 625, 333, zip);
  click(shell, 77, 380);
}

async function openProject(shell: string, path: string) {
  enter(shell, 240, 156, path);
  click(shell, 700, 157);
}

function fixture(name: string, bytes: Buffer, checksum = digest(bytes)) {
  const path = join(evidence, name + ".zip");
  writeFileSync(path, bytes);
  writeFileSync(path + ".sha256", checksum + "  " + name + ".zip\n");
  return path;
}

async function runInstallProof(shell: string, first: string, pinned: string) {
  const host = join(work, "IDE host");
  const zip = readFileSync(join(payload, "estragon.zip"));
  const expectedHash = digest(zip);
  const cache = join(work, "cache", "estragon-ide");
  const userFiles = join(user, "recent.json");
  const lock = (path: string) => join(path, "estragon.ide.json");
  const sdk = (path: string) => JSON.parse(readFileSync(lock(path), "utf8")).sdk;
  const firstBytes = readFileSync(lock(first));
  assert.equal(sdk(first).source, "github");
  assert.equal(fileHash(join(cache, expectedHash + ".zip")), expectedHash);
  assert.equal(JSON.parse(readFileSync(join(cache, "releases.json"), "utf8")).length > 25, true);
  auditSDK(host);
  auditSDK(first);
  assert(!existsSync(join(first, ".godot")), "Installing a project must not execute its sources");
  assert(!existsSync(requests));
  console.log("PASS public paginated catalog, exact beta.61 download and verified independent install");

  await accept(shell, "Run", "trust");
  const counter = await counterWindow();
  await waitText(counter, /Count:\s*0/i);
  click(counter, 155, 228);
  await waitText(counter, /Count:\s*1/i, "counter-network-run");
  await stop(shell);
  const generated = inventory(first);
  console.log("PASS installed Counter uses the target worker and responds to pointer input");

  click(shell, 859, 252);
  await waitText(shell, /Offline.*cached and local/is, "offline");
  const second = join(work, "Offline Counter");
  await createProject(shell, "Offline Counter");
  await until("offline project manifest", () => existsSync(lock(second)));
  await waitStatus(shell, /created with the verified/i);
  assert.equal(sdk(second).source, "cache");
  assert.equal(sdk(second).sha256, sdk(first).sha256);
  assert.deepEqual(readFileSync(lock(first)), firstBytes);
  assert.deepEqual(readFileSync(join(first, "src/Counter.gogo")), readFileSync(join(second, "src/Counter.gogo")));
  assert(!lstatSync(join(first, "addons/estragon")).isSymbolicLink());
  assert(!lstatSync(join(second, "addons/estragon")).isSymbolicLink());
  auditSDK(second);
  await openProject(shell, first);
  await waitStatus(shell, /existing lock/i);
  assert.deepEqual(readFileSync(lock(first)), firstBytes);
  assert.equal(JSON.parse(readFileSync(join(user, "preferences.json"), "utf8")).offline, true);
  assert.equal(JSON.parse(readFileSync(userFiles, "utf8"))[0].path, first);
  console.log("PASS offline cache install, persisted preferences and recents, and exact offline reopen");

  const corrupted = Buffer.from(zip);
  corrupted[100] ^= 1;
  const unsafe = Buffer.from(zip);
  const offset = unsafe.readUInt32LE(unsafe.length - 6);
  unsafe.write("../", offset + 46, "ascii");
  const link = Buffer.from(zip);
  link.writeUInt32LE(0xa1ff0000, offset + 38);
  const invalidCases: [string, string, RegExp][] = [
    ["Bad checksum", fixture("bad-checksum", zip, "invalid"), /checksum/i],
    ["Corrupt ZIP", fixture("corrupt", corrupted, expectedHash), /checksum/i],
    ["Unsafe path", fixture("unsafe-path", unsafe), /unsafe|unexpected/i],
    ["Symlink entry", fixture("symlink", link), /unsupported ZIP member/i],
    ["Truncated ZIP", fixture("truncated", zip.subarray(0, -30)), /unsupported ZIP directory/i],
    ["Missing pair", join(evidence, "missing.zip"), /checksum/i],
  ];
  writeFileSync(join(evidence, "missing.zip"), zip);
  for (const [name, file, message] of invalidCases) {
    await createProject(shell, name, file);
    await waitStatus(shell, message);
    assert(!existsSync(join(work, name)), name);
    assert(!readdirSync(work).some(name => name.startsWith(".estragon-create-")));
  }
  assert.equal(fileHash(join(cache, expectedHash + ".zip")), expectedHash);
  console.log("PASS checksum, corrupt ZIP, traversal, link, incomplete ZIP and missing checksum rejection");

  const existing = join(work, "Existing folder");
  mkdirSync(join(existing, "addons", "estragon"), { recursive: true });
  const sentinel = join(existing, "addons", "estragon", "user-owned.txt");
  writeFileSync(sentinel, "leave this alone");
  await createProject(shell, "Existing folder");
  await waitStatus(shell, /destination already exists/i);
  assert.equal(readFileSync(sentinel, "utf8"), "leave this alone");
  assert(!existsSync(lock(existing)));
  await openProject(shell, existing);
  await waitStatus(shell, /unmanaged.*refused/i);
  assert.equal(readFileSync(sentinel, "utf8"), "leave this alone");

  const conflict = join(first, "addons", "foreign");
  mkdirSync(conflict);
  writeFileSync(join(conflict, "sentinel.txt"), "outside installed SDK");
  await openProject(shell, first);
  await accept(shell, "Run");
  await waitStatus(shell, /conflicting addon/i);
  assert(!visible("Estragon Counter"));
  assert.deepEqual(readFileSync(lock(first)), firstBytes);
  rmSync(conflict, { recursive: true });
  console.log("PASS unmanaged, nonempty and conflicting addon preservation");

  const contended = join(work, "Directory contention");
  const external = join(contended, "external.txt");
  const watcher = watch(work, (_kind, name) => {
    if (name === "Directory contention" && existsSync(contended) && !existsSync(external)) {
      writeFileSync(external, "created by another process");
    }
  });
  try {
    await createProject(shell, "Directory contention");
    await waitStatus(shell, /staging or publication failed/i);
    assert.equal(readFileSync(external, "utf8"), "created by another process");
    assert.deepEqual(readdirSync(contended), ["external.txt"]);
    assert(!readdirSync(work).some(name => name.startsWith(".estragon-create-")));
  } finally {
    watcher.close();
  }
  console.log("PASS contention during installation retains foreign data and removes the staged project");

  const blank = join(work, "Local Blank");
  click(shell, 454, 206);
  await delay(225);
  clickWord(shell, "Blank");
  await createProject(shell, "Local Blank", pinned);
  await until("local blank manifest", () => existsSync(lock(blank)));
  assert.equal(sdk(blank).source, "local");
  assert(existsSync(join(blank, "src/Blank.gogo")));
  const localRun = await accept(shell, "Run");
  await until("native blank window", () => visible("Estragon Blank 2D"));
  assert.equal(receipt(localRun).ok, true);
  await stop(shell, "Estragon Blank 2D");
  console.log("PASS explicit local ZIP and native Blank 2D template");

  await openProject(shell, first);
  await waitStatus(shell, /existing lock/i);
  const source = join(first, "src/Counter.gogo");
  const valid = readFileSync(source, "utf8");
  writeFileSync(source, valid.replace("count += 1", 'count = "invalid"'));
  enter(shell, 620, 333, pinned);
  click(shell, 228, 382);
  await confirmDialog(shell, "Validate", /Validate toolchain change/i, "toolchain-warning");
  await waitStatus(shell, /previous toolchain retained/i, "toolchain-rollback");
  assert.deepEqual(readFileSync(lock(first)), firstBytes);
  assert.deepEqual(inventory(first), generated);
  auditSDK(first);
  assert(!existsSync(join(first, ".estragon-ide-lock")));
  writeFileSync(source, valid);
  click(shell, 228, 382);
  await confirmDialog(shell, "Validate", /Validate toolchain change/i);
  await waitStatus(shell, /Toolchain validated and installed/i);
  assert.equal(sdk(first).source, "local");
  assert.deepEqual(inventory(first), generated);
  auditSDK(first);
  auditSDK(host);
  assert.equal(sdk(second).source, "cache");
  console.log("PASS failed candidate recompilation restores addon, lock and generated output; repaired switch commits");

  const reopened = join(work, "Source Only");
  mkdirSync(join(reopened, "src"), { recursive: true });
  writeFileSync(lock(reopened), readFileSync(lock(first)));
  writeFileSync(join(reopened, "src/Counter.gogo"), readFileSync(source));
  await openProject(shell, reopened);
  await waitStatus(shell, /existing lock/i);
  await accept(shell, "Run");
  await waitText(await counterWindow(), /Count:\s*0/i);
  await stop(shell);
  assert.deepEqual(inventory(reopened), generated);
  assert.equal(fileHash(lock(reopened)), fileHash(lock(first)));
  auditSDK(reopened);
  console.log("PASS source-only offline reopen restores the exact locked SDK and generated artifacts");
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
  await waitText(shell, /Project manager/i, "shell-idle");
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

  await waitText(shell, /GitHub.*published releases/is, "catalog");
  const seed = join(payload, "estragon.zip");
  const pinned = fixture("local-verified", readFileSync(seed));
  await chooseRelease(shell, 3);
  await createProject(shell, "Unavailable Beta");
  await waitStatus(shell, /unavailable through the published ZIP/i, "unavailable-release");
  assert(!existsSync(join(work, "Unavailable Beta")));
  console.log("PASS missing published assets for the real beta.60 release");
  await chooseRelease(shell, 2);
  if (process.env.ESTRAGON_PROOF_SLOW_NETWORK === "1") {
    enter(shell, 170, 204, "Cancelled Download");
    enter(shell, 620, 204, work);
    click(shell, 77, 380);
    await waitStatus(shell, /Downloading.*(?:ZIP|KiB)/i, "download-in-progress");
    click(shell, 364, 380);
    await waitStatus(shell, /operation cancelled/i, "cancelled-download");
    assert(!existsSync(join(work, "Cancelled Download")));
    assert(!existsSync(requests));
    assert(!existsSync(join(work, "cache", "estragon-ide", digest(readFileSync(seed)) + ".zip")));
    console.log("PASS cancelled public ZIP download leaves no cache entry, project or worker");
  }
  const explicitEngine = join(work, "Godot Engine 4.7");
  symlinkSync(engine, explicitEngine);
  enter(shell, 210, 333, explicitEngine);
  const first = join(work, "Network Counter");
  await createProject(shell, "Network Counter");
  await waitStatus(shell, /created with the verified/i, "network-install");
  assert(!existsSync(join(first, ".godot")), "Create and browse must not import or execute");
  if (mode === "--install-only") {
    await runInstallProof(shell, first, pinned);
  } else {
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
    const marker = join(first, ".estragon-ide-running.json");
    await until("active Run with no build lock", () =>
      existsSync(marker) && !existsSync(join(first, ".estragon-ide-lock")));
    assert.equal(JSON.parse(readFileSync(marker, "utf8")).pid, +xdo("getwindowpid", counter));
    assert.equal(receipt(play).protocol, 2);
    assert.equal(receipt(play).request, play.split("/").at(-1));
    assert.equal(receipt(play).entry, "src/Counter.gogo");
    assert.equal(receipt(play).sources["src/Counter.gogo"], fileHash(source));
    await waitText(counter, /Count:\s*0/i, "counter-zero");
    click(counter, 155, 228);
    await waitText(counter, /Count:\s*1/i, "counter-increment");
    click(counter, 393, 228);
    await waitText(counter, /Count:\s*0/i, "counter-reset");
    assert.equal(receipt(play).work.written, 0);
    await stop(shell);
    assert(!existsSync(marker));
    console.log("PASS native pointer increment/reset, fresh receipt, and owned Stop");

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
    await waitText(shell, /Project exited with status/i);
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
    await openProject(shell, second);
    await waitStatus(shell, /existing lock/i);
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
  }
} finally {
  if (shell) {
    xdo("windowactivate", "--sync", shell);
    xdo("key", "Alt+F4");
  }
  await until("shell exit", () => godot.exitCode !== null || godot.signalCode !== null, 5000)
    .catch(() => godot.kill("SIGTERM"));
}
