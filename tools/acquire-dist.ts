import { execFileSync } from "node:child_process";
import { chmodSync, existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync } from "node:fs";
import { isAbsolute, join } from "node:path";
import { sha256 } from "./dist-files.ts";
import * as pins from "./dist-pins.ts";

const [directory, mode] = process.argv.slice(2);
if (!directory || !isAbsolute(directory) || !["smoke", "release"].includes(mode)) {
  throw Error("Usage: acquire-dist.ts ABSOLUTE_CACHE smoke|release");
}
const native = join(directory, "native");
const templates = join(directory, "templates");
mkdirSync(native, { recursive: true });
const scratch = mkdtempSync(join(directory, ".acquire-"));
const regular = (path: string) => existsSync(path) && lstatSync(path).isFile();
const valid = async (path: string, expected: string) => regular(path) && await sha256(path) === expected;

function fetch(url: string, path: string) {
  execFileSync("curl", ["--fail", "--silent", "--show-error", "--location", "--retry", "2",
    "--proto", "=https", "--proto-redir", "=https", "--connect-timeout", "20", "--max-time", "480", "-o", path, url],
    { stdio: "inherit" });
}

async function archive(folder: string, url: string, name: string, digest: string) {
  const path = join(folder, name);
  if (await valid(path, digest)) {
    console.log("Verified cache hit " + name);
    return path;
  }
  const staged = join(scratch, name);
  fetch(url + name, staged);
  if (!await valid(staged, digest)) throw Error("Download digest mismatch for " + name);
  renameSync(staged, path);
  console.log("Downloaded and verified " + name);
  return path;
}

try {
  const editorZip = await archive(native, pins.godotRelease, pins.engineName + ".zip", pins.engineArchiveHash);
  const editor = join(native, pins.engineName);
  if (!await valid(editor, pins.engineHash)) {
    execFileSync("unzip", ["-q", editorZip, pins.engineName, "-d", scratch]);
    const staged = join(scratch, pins.engineName);
    if (!await valid(staged, pins.engineHash)) throw Error("Extracted editor digest mismatch");
    renameSync(staged, editor);
    console.log("Extracted and verified " + pins.engineName);
  } else {
    console.log("Verified cached editor executable");
  }
  chmodSync(editor, 0o755);
  await archive(native, pins.sdkRelease, pins.sdkName, pins.sdkHash);
  const checksum = pins.sdkName + ".sha256";
  const path = join(native, checksum);
  const matches = (file: string) => regular(file) && lstatSync(file).size <= 1024 &&
    readFileSync(file, "utf8").trim().split(/\s+/)[0] === pins.sdkHash;
  if (!matches(path)) {
    const staged = join(scratch, checksum);
    fetch(pins.sdkRelease + checksum, staged);
    if (!matches(staged)) throw Error("Official SDK checksum disagrees with the independent pin");
    renameSync(staged, path);
    console.log("Downloaded and verified " + checksum);
  } else {
    console.log("Verified cached SDK checksum");
  }
  if (mode === "release") {
    mkdirSync(templates, { recursive: true });
    await archive(templates, pins.godotRelease, pins.templatesName, pins.templatesHash);
  }
} finally {
  rmSync(scratch, { recursive: true });
}
