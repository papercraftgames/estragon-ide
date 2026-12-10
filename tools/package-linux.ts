import { createHash } from "node:crypto";
import { execFileSync, spawnSync } from "node:child_process";
import { chmodSync, copyFileSync, cpSync, existsSync, lstatSync, mkdirSync, mkdtempSync,
  readdirSync, readFileSync, renameSync, rmSync, statSync, utimesSync, writeFileSync } from "node:fs";
import { dirname, isAbsolute, join } from "node:path";
import { fileURLToPath } from "node:url";
import { sha256, versionTag } from "./dist-files.ts";
import { installWindowsIcon } from "./windows-icon.ts";
import { inspectMacIcon, inspectNative } from "./inspect-dist.ts";
import { engineHash, engineArchiveHash, engineVersion, sdkHash, templatesHash, releaseTemplates } from "./dist-pins.ts";

const [engine, sdk, checksum, templates, output, ...options] = process.argv.slice(2);
const all = options[0] === "--all";
if (all) options.shift();
const [mode, tag] = options;
if (![engine, sdk, checksum, templates, output].every(path => path && isAbsolute(path)) || existsSync(output) ||
    process.platform !== "linux" || process.arch !== "x64" ||
    (options.length !== 0 && (options.length !== 2 || !["--tag", "--preview-version"].includes(mode) || !versionTag.test(tag)))) {
  throw Error("Usage: package-linux.ts ENGINE SDK_ZIP SDK_CHECKSUM TEMPLATE_TPZ NEW_OUTPUT [--all] [--tag TAG | --preview-version TAG]");
}
if (await sha256(templates) !== templatesHash) throw Error("Expected the exact official 4.7-stable template archive");

const repo = fileURLToPath(new URL("../", import.meta.url));
const git = (...args: string[]) => execFileSync("git", args, { cwd: repo, encoding: "utf8" }).trimEnd();
const commit = git("rev-parse", "HEAD");
const dirty = git("status", "--porcelain") !== "";
const version = tag?.slice("ide-v".length) ?? null;
if (tag && dirty) throw Error("Package a named release from a clean checkout");
if (mode === "--tag") {
  if (git("rev-parse", "refs/tags/" + tag + "^{commit}") !== commit) throw Error("Checkout must match the tag");
  git("merge-base", "--is-ancestor", commit, "refs/remotes/origin/main");
}
// The short version follows the tag. The build number advances with the reviewed source.
if (all && tag && git("rev-parse", "--is-shallow-repository") === "true") {
  throw Error("Package a named macOS build from a checkout with full history");
}
const macShortVersion = version?.split("-")[0] ?? "0.0.0";
const zipEpoch = 315532800;
const macCommitTimes = all && tag ? git("log", "--first-parent", "--reverse", "--format=%ct", commit).split("\n").map(Number) : [];
const macBuildVersion = macCommitTimes.length ? String(macCommitTimes.length) : "0.0.0";
// Dock can reuse the previous icon when an update keeps the bundle's old timestamp.
// ZIP stores time in two-second increments. Give each reviewed build a newer stamp.
const macArchiveTimestamp = macCommitTimes.reduce((previous, time) => Math.max(previous + 2, time - time % 2), zipEpoch);
const inputs = git("ls-files", "-z", "--", "shell", "bootstrap", "counter", "blank", "design2d", "design3d",
  "packaging", "catalog/toolchains.json", "docs/design/approved-ux/assets/estragon-black.svg", "docs/design/approved-ux/assets/estragon-white.svg",
  "tools/bootstrap.ts", "tools/package-linux.ts", "tools/dist-pins.ts", "tools/dist-files.ts",
  "tools/inspect-dist.ts", "tools/windows-icon.ts", "tools/verify-host-pack.gd").split("\0").filter(Boolean).sort();
const hashInputs = () => createHash("sha256").update(JSON.stringify(inputs.map(path => [
  path, createHash("sha256").update(readFileSync(join(repo, path))).digest("hex"),
]))).digest("hex");
const inputHash = hashInputs();
const icons = join(repo, "packaging/icons");
const windowIcon = join(icons, "estragon-tree-256.png");
const windowIconHash = await sha256(windowIcon);
const scratch = mkdtempSync(join(dirname(output), ".estragon-package-"));
const build = join(scratch, "build");
const host = join(build, "IDE host");
const result = join(scratch, "result");
const templateDir = join(scratch, "templates");
const commonNotices = join(scratch, "licenses");
const source = { commit, tag: mode === "--tag" ? tag : null, dirty, inputs_sha256: inputHash };
const metadata = { version, source, engine_version: engineVersion, engine_sha256: engineHash,
  engine_archive_sha256: engineArchiveHash, sdk_sha256: sdkHash, template_archive_sha256: templatesHash };
const artifacts = [];
const checksums = [];
const platforms = [
  { key: "linux-x86_64", godot: "Linux", template: "linux_release.x86_64", binary: "Estragon-IDE.x86_64", extension: "tar.gz" },
  { key: "windows-x86_64", godot: "Windows Desktop", template: "windows_release_x86_64.exe", binary: "Estragon-IDE.exe", extension: "zip" },
  { key: "macos-universal", godot: "macOS", template: "macos.zip", binary: "Estragon-IDE.app/Contents/MacOS/Estragon-IDE", extension: "zip" },
];

// Self-contained editor mode keeps Godot's fixed macOS signing paths in this scratch directory.
const editor = join(scratch, "godot");
const env = { ...process.env, XDG_DATA_HOME: join(build, "data"), XDG_CACHE_HOME: join(build, "cache"),
  XDG_CONFIG_HOME: join(build, "config") };
function godot(args: string[], project = host) {
  const run = spawnSync(editor, ["--headless", "--path", project, ...args], { env, encoding: "utf8", timeout: 180000 });
  if (run.stdout) process.stdout.write(run.stdout);
  if (run.stderr) process.stderr.write(run.stderr);
  if (run.status !== 0 || run.error || /^(?:SCRIPT )?ERROR:/m.test(run.stderr ?? "")) {
    throw Error("Native Godot command failed: " + args[0]);
  }
}

function zipEntries(root: string, path: string, timestamp = zipEpoch): string[] {
  const info = lstatSync(join(root, path));
  if (info.isSymbolicLink()) return [path];
  chmodSync(join(root, path), info.isDirectory() || info.mode & 0o111 ? 0o755 : 0o644);
  utimesSync(join(root, path), timestamp, timestamp);
  if (!info.isDirectory()) return [path];
  return [path, ...readdirSync(join(root, path)).sort().flatMap(child => zipEntries(root, path + "/" + child, timestamp))];
}

function inspectMacArchiveEntries(archive: string) {
  const app = "Estragon-IDE/Estragon-IDE.app/";
  const entries = new Map([
    [app, "drwxr-xr-x"],
    [app + "Contents/", "drwxr-xr-x"],
    [app + "Contents/Resources/", "drwxr-xr-x"],
    [app + "Contents/Resources/icon.icns", "-rw-r--r--"],
    [app + "Contents/Info.plist", "-rw-r--r--"],
    [app + "Contents/MacOS/Estragon-IDE", "-rwxr-xr-x"],
  ]);
  const timestamp = new Date(macArchiveTimestamp * 1000).toISOString().slice(0, 19).replace(/[-:]/g, "").replace("T", ".");
  const listing = execFileSync("unzip", ["-Z", "-T", archive, ...entries.keys()], { encoding: "utf8" });
  for (const [path, mode] of entries) {
    if (!listing.split("\n").some(line => line.startsWith(mode + " ") && line.endsWith(" " + timestamp + " " + path))) {
      throw Error("Incorrect macOS ZIP permissions or timestamp: " + path);
    }
  }
}

try {
  mkdirSync(result);
  copyFileSync(engine, editor);
  chmodSync(editor, 0o755);
  writeFileSync(join(scratch, "_sc_"), "");
  mkdirSync(templateDir);
  mkdirSync(commonNotices);
  execFileSync(process.execPath, ["--experimental-strip-types", join(repo, "tools/bootstrap.ts"),
    engine, sdk, checksum, build, "--build-only"], { stdio: "inherit" });

  // Seed the generated host root node ID before Godot converts it to binary.
  const launch = join(host, "src/generated/launch.tscn");
  const scene = readFileSync(launch, "utf8");
  const root = '[node name="Application" type="Control"]';
  if (!scene.includes(root)) throw Error("The generated host launch root changed");
  writeFileSync(launch, scene.replace(root, '[node name="Application" type="Control" unique_id=1]'));
  const hostSettings = join(host, "project.godot");
  let settings = readFileSync(hostSettings, "utf8");
  if (version) settings = settings.replace("[application]", `[application]\nconfig/version="${version}"`);
  if (all) settings = settings.replace("[rendering]", "[rendering]\ntextures/vram_compression/import_etc2_astc=true");
  writeFileSync(hostSettings, settings);
  godot(["--import", "--recovery-mode"]);
  godot(["--script", join(build, "bootstrap/native-license.gd"), "--", commonNotices]);
  copyFileSync(join(host, "addons/estragon/LICENSE"), join(commonNotices, "Estragon-MIT.txt"));
  const checkDir = join(scratch, "pack-check");
  mkdirSync(checkDir);
  writeFileSync(join(checkDir, "project.godot"), "config_version=5\n");

  for (const platform of all ? platforms : platforms.slice(0, 1)) {
    const windows = platform.key === "windows-x86_64";
    const mac = platform.key === "macos-universal";
    const renderer = mac ? "forward_plus" : "gl_compatibility";
    const project = mac ? join(build, "macOS IDE host") : host;
    const member = "templates/" + platform.template;
    let template = join(templateDir, member);
    execFileSync("unzip", ["-q", templates, member, "-d", templateDir]);
    if (await sha256(template) !== releaseTemplates[platform.template as keyof typeof releaseTemplates]) {
      throw Error("Template digest mismatch for " + platform.key);
    }
    chmodSync(template, 0o755);
    if (mac) {
      // Reuse the compiled Gogo sources, then import a fresh host with the macOS renderer.
      cpSync(host, project, { recursive: true, filter: path =>
        path !== join(host, ".godot") && path !== join(host, "export_presets.cfg") });
      const settingsFile = join(project, "project.godot");
      const settings = readFileSync(settingsFile, "utf8");
      const compatibility = 'renderer/rendering_method="gl_compatibility"';
      if (!settings.includes(compatibility)) throw Error("Expected the shared Compatibility host configuration");
      writeFileSync(settingsFile, settings
        .replace('config/name="Estragon IDE Proof"', 'config/name="Estragon-IDE"')
        .replace(compatibility, `renderer/rendering_method="${renderer}"`));
      godot(["--import", "--recovery-mode"], project);
      const derived = join(scratch, "mac-template");
      mkdirSync(derived);
      execFileSync("unzip", ["-q", template, "-d", derived]);
      const resources = join(derived, "macos_template.app/Contents/Resources");
      cpSync(join(build, "bootstrap"), join(resources, "bootstrap"), { recursive: true });
      cpSync(commonNotices, join(resources, "licenses"), { recursive: true });
      template = join(scratch, "editor_data/export_templates/4.7.stable/macos.zip");
      mkdirSync(dirname(template), { recursive: true });
      execFileSync("zip", ["-X", "-q", "-y", template, "-@"], { cwd: derived,
        env: { ...process.env, TZ: "UTC" }, input: zipEntries(derived, "macos_template.app").join("\n") + "\n" });
    }
    const staging = join(scratch, platform.key);
    const portable = join(staging, "Estragon-IDE");
    mkdirSync(portable, { recursive: true });
    const binary = join(portable, platform.binary);
    const exportPath = mac ? join(staging, "Estragon-IDE.zip") : binary;
    const packageOptions = mac ? [
      'application/bundle_identifier="com.papercraftgames.estragon-ide"',
      'application/app_category="Developer-tools"',
      'application/icon=' + JSON.stringify(join(icons, "estragon-tree.icns")), 'codesign/codesign=1', 'notarization/notarization=0',
      'binary_format/architecture="universal"',
      "application/short_version=" + JSON.stringify(macShortVersion),
      "application/version=" + JSON.stringify(macBuildVersion),
      'texture_format/s3tc_bptc=true', 'texture_format/etc2_astc=true',
    ] : ['binary_format/architecture="x86_64"', "binary_format/embed_pck=" + !windows];
    if (windows) packageOptions.push('application/modify_resources=false', "codesign/enable=false", "debug/export_console_wrapper=0");
    writeFileSync(join(project, "export_presets.cfg"), [
      "[preset.0]", 'name="Estragon IDE"', "platform=" + JSON.stringify(platform.godot), "runnable=true",
      'export_filter="all_resources"', 'include_filter="toolchains.json"', 'exclude_filter="*.gogo,*.gd.map.json,estragon.ide.json,gogo.config.json"',
      "", "[preset.0.options]", "custom_template/release=" + JSON.stringify(template), ...packageOptions, "",
    ].join("\n"));
    godot(["--export-release", "Estragon IDE", exportPath], project);
    if (mac) execFileSync("unzip", ["-q", exportPath, "-d", portable]);

    if (!mac) {
      cpSync(join(build, "bootstrap"), join(portable, "bootstrap"), { recursive: true, errorOnExist: true });
      cpSync(commonNotices, join(portable, "licenses"), { recursive: true });
    }
    copyFileSync(join(repo, "packaging/README.txt"), join(portable, "README.txt"));
    let fileHelper;
    if (windows) {
      inspectNative(binary, platform.key);
      installWindowsIcon(binary, readFileSync(join(icons, "estragon-tree.ico")));
      const helper = join(portable, "bootstrap/windows-files.exe");
      execFileSync("x86_64-w64-mingw32-gcc", ["-nostdlib", "-Wl,--entry,entry", "-Wl,--subsystem,windows",
        "-Wl,--no-insert-timestamp", "-Os", "-s", "-o", helper, join(repo, "packaging/windows-files.c"), "-lshell32", "-lkernel32"]);
      inspectNative(helper, platform.key);
      fileHelper = { sha256: await sha256(helper), compiler: execFileSync("x86_64-w64-mingw32-gcc",
        ["-dumpfullversion"], { encoding: "utf8" }).trim() };
    } else if (!mac) {
      mkdirSync(join(portable, "icons"));
      copyFileSync(windowIcon, join(portable, "icons/estragon-tree.png"));
      copyFileSync(join(repo, "packaging/estragon-ide"), join(portable, "estragon-ide"));
      chmodSync(join(portable, "estragon-ide"), 0o755);
    }
    if (mac) inspectMacIcon(binary, readFileSync(join(icons, "estragon-tree.icns")), macShortVersion, macBuildVersion);
    else inspectNative(binary, platform.key);
    if (!windows && !(statSync(binary).mode & 0o111)) throw Error("Missing executable permission");
    const pack = windows ? join(portable, "Estragon-IDE.pck") :
      mac ? join(portable, "Estragon-IDE.app/Contents/Resources/Estragon-IDE.pck") : "";
    if (pack && readFileSync(pack).subarray(0, 4).toString() !== "GDPC") throw Error("Missing native resource pack");
    godot(["--script", join(repo, "tools/verify-host-pack.gd"), "--", pack || binary, windowIconHash, renderer], checkDir);
    const executable = { size: statSync(binary).size, sha256: await sha256(binary) };
    const details = { ...metadata, target: platform.key, template_sha256: releaseTemplates[platform.template as keyof typeof releaseTemplates], executable, windows_file_helper: fileHelper };
    writeFileSync(join(portable, "provenance.json"), JSON.stringify(details, null, 2) + "\n");
    const name = "Estragon-IDE-" + (version ? version + "-" : "") + platform.key + "." + platform.extension;
    const archive = join(result, name);
    if (platform.extension === "tar.gz") {
      execFileSync("tar", ["--sort=name", "--mtime=@0", "--owner=0", "--group=0", "--numeric-owner",
        "--mode=u+rwX,go+rX,go-w", "-czf", archive, "-C", staging, "Estragon-IDE"]);
      if (!all) renameSync(portable, join(result, "Estragon-IDE"));
    } else {
      execFileSync("zip", ["-X", "-q", "-y", archive, "-@"], { cwd: staging,
        env: { ...process.env, TZ: "UTC" }, input: zipEntries(staging, "Estragon-IDE", mac ? macArchiveTimestamp : zipEpoch).join("\n") + "\n" });
      if (mac) inspectMacArchiveEntries(archive);
    }
    const digest = await sha256(archive);
    const size = statSync(archive).size;
    artifacts.push({ ...details, name, size, sha256: digest });
    checksums.push(digest + "  " + name);
    writeFileSync(archive + ".sha256", checksums.at(-1) + "\n");
    console.log(JSON.stringify({ archive: join(output, name), size, sha256: digest }));
  }
  if (commit !== git("rev-parse", "HEAD") || inputHash !== hashInputs()) throw Error("Source inputs changed during packaging");
  writeFileSync(join(result, "provenance.json"), JSON.stringify({ ...metadata, artifacts }, null, 2) + "\n");
  writeFileSync(join(result, "SHA256SUMS"), checksums.join("\n") + "\n");
  renameSync(result, output);
} finally {
  rmSync(scratch, { recursive: true, force: true });
}
