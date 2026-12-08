import { createHash } from "node:crypto";
import { execFileSync, spawnSync } from "node:child_process";
import { chmodSync, copyFileSync, cpSync, createReadStream, existsSync, mkdirSync, mkdtempSync,
  readFileSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, isAbsolute, join } from "node:path";
import { fileURLToPath } from "node:url";

const [engine, sdk, checksum, templates, output, tagFlag, tag] = process.argv.slice(2);
if (![engine, sdk, checksum, templates, output].every(path => path && isAbsolute(path)) || existsSync(output) ||
    process.platform !== "linux" || process.arch !== "x64" ||
    (tagFlag !== undefined && (tagFlag !== "--tag" || !tag || !/^ide-v\d+\.\d+\.\d+(?:-[a-z0-9.-]+)?$/.test(tag)))) {
  throw Error("Usage: package-linux.ts ENGINE SDK_ZIP SDK_CHECKSUM TEMPLATE_TPZ NEW_OUTPUT [--tag ide-vX.Y.Z], absolute Linux x86-64 paths");
}
async function digest(path: string) {
  const hash = createHash("sha256");
  for await (const chunk of createReadStream(path)) hash.update(chunk);
  return hash.digest("hex");
}
const official = "9714459dc071907c0f3d5f17d608faf69e7cda21331fc5d39c4503ffa4e99eec";
const release = "3154bb4465f616e24b811dd576e9230022872cd80f8d5ab854efed2716b926d4";
if (await digest(templates) !== official) throw Error("Expected the exact official 4.7-stable template archive");

const repo = fileURLToPath(new URL("../", import.meta.url));
const git = (...args: string[]) => execFileSync("git", args, { cwd: repo, encoding: "utf8" }).trimEnd();
const commit = git("rev-parse", "HEAD");
const dirty = git("status", "--porcelain") !== "";
if (tag) {
  if (dirty || git("rev-parse", "refs/tags/" + tag + "^{commit}") !== commit) {
    throw Error("Package the release from a clean checkout at its exact tag");
  }
  execFileSync("git", ["merge-base", "--is-ancestor", commit, "refs/remotes/origin/main"], { cwd: repo, stdio: "inherit" });
}
const inputs = git("ls-files", "-z", "--", "shell", "bootstrap", "counter", "blank", "design2d", "design3d",
  "packaging", "tools/bootstrap.ts", "tools/package-linux.ts").split("\0").filter(Boolean).sort();
const hashInputs = () => createHash("sha256").update(JSON.stringify(inputs.map(path => [
  path, createHash("sha256").update(readFileSync(join(repo, path))).digest("hex"),
]))).digest("hex");
const inputHash = hashInputs();
const scratch = mkdtempSync(join(dirname(output), ".estragon-package-"));
const build = join(scratch, "build");
const portable = join(scratch, "portable");
const templatesDir = join(scratch, "templates");
mkdirSync(templatesDir);
try {
  execFileSync(process.execPath, ["--experimental-strip-types", join(repo, "tools/bootstrap.ts"),
    engine, sdk, checksum, build, "--build-only"], { stdio: "inherit" });
  execFileSync("unzip", ["-q", templates, "templates/linux_release.x86_64", "-d", templatesDir]);
  const template = join(templatesDir, "templates/linux_release.x86_64");
  if (await digest(template) !== release) throw Error("Linux release template checksum mismatch");
  chmodSync(template, 0o755);
  const host = join(build, "IDE host");
  // Godot assigns a random node ID when converting an unseeded scene to binary.
  const launch = join(host, "src/generated/launch.tscn");
  const scene = readFileSync(launch, "utf8");
  const root = '[node name="Application" type="Control"]';
  if (!scene.includes(root)) throw Error("The generated host launch root changed");
  writeFileSync(launch, scene.replace(root, '[node name="Application" type="Control" unique_id=1]'));
  mkdirSync(portable);
  const notices = join(portable, "licenses");
  mkdirSync(notices);
  const preset = [
    "[preset.0]", 'name="Estragon IDE Linux"', 'platform="Linux"', "runnable=true",
    'export_filter="all_resources"', 'include_filter=""', 'exclude_filter="*.gogo,*.gd.map.json,estragon.ide.json,gogo.config.json"',"",
    "[preset.0.options]", 'binary_format/architecture="x86_64"', "binary_format/embed_pck=true",
    "custom_template/release=" + JSON.stringify(template),"",
  ].join("\n");
  writeFileSync(join(host, "export_presets.cfg"), preset, { flag: "wx" });
  const env = { ...process.env, XDG_DATA_HOME: join(build, "data"), XDG_CACHE_HOME: join(build, "cache"),
    XDG_CONFIG_HOME: join(build, "config") };
  const godot = (args: string[]) => {
    const result = spawnSync(engine, ["--headless", "--path", host, ...args], { env, encoding: "utf8", timeout: 120000 });
    if (result.stdout) process.stdout.write(result.stdout);
    if (result.stderr) process.stderr.write(result.stderr);
    if (result.status !== 0 || result.error || /^(?:SCRIPT )?ERROR:/m.test(result.stderr ?? "")) {
      throw Error("Native Godot command failed: " + args[0]);
    }
  };
  godot(["--import", "--recovery-mode"]);
  godot(["--script", join(build, "bootstrap/native-license.gd"), "--", notices]);
  const binary = join(portable, "Estragon-IDE.x86_64");
  godot(["--export-release", "Estragon IDE Linux", binary]);
  if (statSync(binary).size < 73433400) throw Error("Missing packaged host executable");
  cpSync(join(build, "bootstrap"), join(portable, "bootstrap"), { recursive: true, errorOnExist: true });
  copyFileSync(join(host, "addons/estragon/LICENSE"), join(notices, "Estragon-MIT.txt"));
  copyFileSync(join(repo, "packaging/README.txt"), join(portable, "README.txt"));
  copyFileSync(join(repo, "packaging/estragon-ide"), join(portable, "estragon-ide"));
  chmodSync(join(portable, "estragon-ide"), 0o755);
  if (commit !== git("rev-parse", "HEAD") || inputHash !== hashInputs()) {
    throw Error("Source inputs changed during packaging");
  }
  writeFileSync(join(portable, "provenance.json"), JSON.stringify({
    version: tag?.slice("ide-v".length) ?? null,
    source: { commit, tag: tag ?? null, dirty, inputs_sha256: inputHash },
    engine_sha256: await digest(engine),
    sdk_sha256: await digest(sdk),
    template_archive_sha256: official,
    executable: { size: statSync(binary).size, sha256: await digest(binary) },
  }, null, 2) + "\n");
  const published = join(scratch, "result");
  mkdirSync(published);
  renameSync(portable, join(published, "Estragon-IDE"));
  const basename = tag ? "Estragon-IDE-" + tag.slice("ide-v".length) + "-linux-x86_64.tar.gz" :
    "Estragon-IDE-linux-x86_64.tar.gz";
  const archive = join(published, basename);
  execFileSync("tar", ["--sort=name", "--mtime=@0", "--owner=0", "--group=0", "--numeric-owner",
    "--mode=u+rwX,go+rX,go-w",
    "-czf", archive, "-C", published, "Estragon-IDE"], { stdio: "inherit" });
  const archiveHash = await digest(archive);
  const bytes = statSync(archive).size;
  writeFileSync(archive + ".sha256", archiveHash + "  " + archive.split("/").at(-1) + "\n");
  mkdirSync(output);
  renameSync(published, output);
  console.log(JSON.stringify({ archive: join(output, basename), size: bytes, sha256: archiveHash }));
} finally {
  rmSync(scratch, { recursive: true, force: true });
}
