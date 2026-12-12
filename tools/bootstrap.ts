import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync, readdirSync } from "node:fs";
import { isAbsolute, join } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync, spawnSync } from "node:child_process";
import { engineVersion, engineHash, sdkHash, sdkName } from "./dist-pins.ts";

const [engine, archive, checksum, output, mode] = process.argv.slice(2);
if (!engine || !archive || !checksum || !output ||
    ![engine, archive, checksum, output].every(isAbsolute) ||
    (mode !== undefined && mode !== "--build-only")) {
  throw new Error("Usage: bootstrap.ts ENGINE ZIP CHECKSUM NEW_OUTPUT [--build-only], all paths absolute");
}
const sha256 = (file: string) => createHash("sha256").update(readFileSync(file)).digest("hex");
if (process.platform !== "linux" || process.arch !== "x64" ||
    sha256(engine) !== engineHash || execFileSync(engine, ["--version"], { encoding: "utf8" }).trim() !== engineVersion) {
  throw new Error("Expected the exact upstream-pinned Linux x86_64 editor binary");
}
if (readFileSync(checksum, "utf8").trim().split(/\s+/)[0] !== sdkHash || sha256(archive) !== sdkHash) {
  throw new Error(`The published ${sdkName} and checksum must both match the pin`);
}

const repo = fileURLToPath(new URL("../", import.meta.url));
const host = join(output, "IDE host");
const payload = join(output, "bootstrap");
mkdirSync(output);
const copy = (source: string, target: string) => writeFileSync(target, readFileSync(source), { flag: "wx" });
mkdirSync(join(host, "src"), { recursive: true });
copy(join(repo, "shell/estragon.ide.json"), join(host, "estragon.ide.json"));
mkdirSync(join(host, "assets"));
copy(join(repo, "catalog/toolchains.json"), join(host, "toolchains.json"));
for (const name of ["estragon-black.svg", "estragon-white.svg"]) {
  copy(join(repo, "docs/design/approved-ux/assets", name), join(host, "assets", name));
}
copy(join(repo, "shell/assets/estragon-boot.png"), join(host, "assets/estragon-boot.png"));
copy(join(repo, "packaging/icons/estragon-tree-256.png"), join(host, "assets/estragon-tree.png"));
// Godot native startup decodes the icon from the raw bytes in the exported pack.
writeFileSync(join(host, "assets/estragon-tree.png.import"), '[remap]\n\nimporter="keep"\n', { flag: "wx" });
writeFileSync(join(host, "assets/estragon-boot.png.import"), '[remap]\n\nimporter="keep"\n', { flag: "wx" });
for (const name of readdirSync(join(repo, "shell/src")).filter(name => name.endsWith(".gogo"))) {
  copy(join(repo, "shell/src", name), join(host, "src", name));
}
for (const [template, name] of [["counter", "Counter"], ["blank", "Blank"], ["design2d", "Design2D"], ["design3d", "Design3D"]]) {
  const file = join(template, "src", name + ".gogo");
  mkdirSync(join(payload, template, "src"), { recursive: true });
  copy(join(repo, file), join(payload, file));
}
copy(archive, join(payload, "estragon.zip"));
for (const worker of ["build-worker.gd", "language-worker.gd", "live-wire.gd", "live-worker.gd", "live-game.gd", "live-target.gd",
  "preview-game.gd", "debug-game.gd", "export-check.gd", "native-license.gd"]) {
  copy(join(repo, "bootstrap", worker + ".txt"), join(payload, worker));
}
for (const [source, target] of [["project.godot.in", "project.godot"], ["gogo.config.json", "gogo.config.json"]]) {
  copy(join(repo, "bootstrap", source), join(payload, source));
  copy(join(payload, source), join(host, target));
}
const hostProject = join(host, "project.godot");
writeFileSync(hostProject, readFileSync(hostProject, "utf8").replace("[application]",
  '[application]\nconfig/icon="res://assets/estragon-tree.png"\n' +
  'boot_splash/image="res://assets/estragon-boot.png"\nboot_splash/bg_color=Color(1, 1, 1, 1)\n' +
  'boot_splash/stretch_mode=0').replace('Color(0.055, 0.074, 0.106, 1)', 'Color(1, 1, 1, 1)'));
execFileSync("unzip", ["-q", archive, "-d", host]);

const env = { ...process.env };
for (const name of ["DATA", "CONFIG", "CACHE"]) {
  const location = join(output, name.toLowerCase());
  mkdirSync(location);
  env[`XDG_${name}_HOME`] = location;
}
const run = (args: string[], timeout?: number) => {
  const result = spawnSync(engine, ["--path", host, ...args], { env, stdio: "inherit", timeout });
  if (result.error || result.status !== 0) {
    throw new Error(`Godot failed (${result.status ?? result.signal}) ${result.error ?? ""}`);
  }
};
run(["--headless", "--import", "--recovery-mode", "--log-file", join(output, "host-import.log")], 120_000);
if (/^(?:SCRIPT )?ERROR:/m.test(readFileSync(join(output, "host-import.log"), "utf8"))) {
  throw new Error("Host import logged errors");
}
const reportPath = join(output, "host-build.json");
run(["--headless", "--script", join(payload, "build-worker.gd"), "--log-file",
  join(output, "host-build.log"), "--", "src/Workspace.gogo", reportPath], 120_000);
const report = JSON.parse(readFileSync(reportPath, "utf8"));
if (report.protocol !== 1 || report.ok !== true || !report.outputs.includes("src/generated/Workspace.gd")) {
  throw new Error("Host build did not return a successful native receipt");
}
// The target processes load this adapter against their own SDK and ClassDB.
copy(join(host, "src/generated/DesignSource.gd"), join(payload, "design-source.gd"));
if (mode !== "--build-only") {
  run(["--audio-driver", "Dummy", "--log-file", join(output, "host.log"), "--", payload, engine]);
}
