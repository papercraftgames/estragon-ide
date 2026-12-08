import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { createReadStream, existsSync, readFileSync, statSync } from "node:fs";
import { dirname, isAbsolute, join } from "node:path";
import { fileURLToPath } from "node:url";

const [tag, directory, notes, mode] = process.argv.slice(2);
if (!tag || !/^ide-v\d+\.\d+\.\d+(?:-[a-z0-9.-]+)?$/.test(tag) || !directory ||
    !isAbsolute(directory) || !notes || !isAbsolute(notes) || (mode !== undefined && mode !== "--publish")) {
  throw Error("Usage: publish-linux.ts TAG PACKAGE_DIRECTORY RELEASE_NOTES [--publish]");
}
const repository = "papercraftgames/estragon-ide";
const origin = "https://github.com/" + repository + ".git";
const local = dirname(fileURLToPath(import.meta.url));
const git = (...args: string[]) => execFileSync("git", args, { cwd: local, encoding: "utf8" }).trim();
const rows = git("ls-remote", origin, "refs/heads/main", "refs/tags/" + tag, "refs/tags/" + tag + "^{}")
  .split("\n").filter(Boolean).map(line => line.split(/\s+/)).map(([hash, name]) => [name, hash]);
const refs = Object.fromEntries(rows);
const commit = refs["refs/tags/" + tag + "^{}"] ?? refs["refs/tags/" + tag];
const main = refs["refs/heads/main"];
if (!commit || !main || git("rev-parse", "refs/tags/" + tag + "^{commit}") !== commit) {
  throw Error("The upstream release tag must already exist and match the local tag");
}
execFileSync("git", ["merge-base", "--is-ancestor", commit, main], { cwd: local, stdio: "inherit" });
const version = tag.slice("ide-v".length);
const name = "Estragon-IDE-" + version + "-linux-x86_64.tar.gz";
const archive = join(directory, name);
const checksum = archive + ".sha256";
const expected = readFileSync(checksum, "utf8").trim().split(/\s+/);
const hash = createHash("sha256");
for await (const chunk of createReadStream(archive)) hash.update(chunk);
if (expected.length !== 2 || expected[1] !== name || hash.digest("hex") !== expected[0]) {
  throw Error("The reviewed package and its checksum disagree");
}
const provenance = JSON.parse(execFileSync("tar", ["-xOzf", archive, "Estragon-IDE/provenance.json"],
  { encoding: "utf8", maxBuffer: 65536 }));
if (provenance.version !== version || provenance.source?.tag !== tag ||
    provenance.source?.commit !== commit || provenance.source?.dirty !== false) {
  throw Error("The archive was not packaged from the clean reviewed tag");
}
if (!existsSync(notes) || !statSync(notes).isFile() || statSync(notes).size === 0) throw Error("Release notes are required");
if (mode === "--publish") {
  execFileSync("gh", ["release", "create", tag, archive, checksum, "--repo", repository, "--verify-tag",
    "--title", "Estragon IDE " + version, "--notes-file", notes, ...(version.includes("-") ? ["--prerelease"] : [])],
  { cwd: local, stdio: "inherit" });
} else {
  console.log("Verified " + tag + " and " + name + " for owner review.");
}
