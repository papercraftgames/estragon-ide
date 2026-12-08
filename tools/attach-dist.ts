import { execFileSync } from "node:child_process";
import { readFileSync, statSync } from "node:fs";
import { isAbsolute, join } from "node:path";
import { sha256, versionTag } from "./dist-files.ts";

const repository = "papercraftgames/estragon-ide";
const [folder, mode, previewTag, previewCommit] = process.argv.slice(2);
const preview = mode === "--dry-run";
if (!folder || !isAbsolute(folder) || (mode !== undefined && !preview)) {
  throw Error("Usage: attach-dist.ts ABSOLUTE_ASSETS [--dry-run TAG COMMIT]");
}
const event = preview ? null : JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH!, "utf8"));
if (!preview && (process.env.GITHUB_REPOSITORY !== repository || process.env.GITHUB_EVENT_NAME !== "release" ||
    event.action !== "published" || event.release?.draft !== false || !event.release?.published_at)) {
  throw Error("Attachment requires a published release event in the canonical repository");
}
const tag = preview ? previewTag : event.release.tag_name;
const commit = preview ? previewCommit : process.env.GITHUB_SHA;
if (!versionTag.test(tag) || !/^[0-9a-f]{40}$/.test(commit) ||
    (!preview && process.env.GITHUB_REF !== "refs/tags/" + tag)) throw Error("Invalid release ref");
const version = tag.slice("ide-v".length);
const provenance = JSON.parse(readFileSync(join(folder, "provenance.json"), "utf8"));
if (provenance.version !== version || provenance.source?.commit !== commit || provenance.source?.dirty !== false ||
    provenance.source?.tag !== (preview ? null : tag)) throw Error("Release source provenance does not match the event");

const names = ["linux-x86_64.tar.gz", "windows-x86_64.zip", "macos-universal.zip"]
  .map(suffix => "Estragon-IDE-" + version + "-" + suffix);
if (!Array.isArray(provenance.artifacts) || provenance.artifacts.length !== names.length) {
  throw Error("Incomplete release artifact manifest");
}
const checksums = [];
const files = new Map<string, string>();
for (const name of names) {
  const path = join(folder, name);
  const hash = await sha256(path);
  const record = provenance.artifacts.find((entry: { name: string }) => entry.name === name);
  if (!record || record.sha256 !== hash || record.size !== statSync(path).size) throw Error("Invalid release artifact " + name);
  files.set(name, hash);
  checksums.push(hash + "  " + name);
}
if (readFileSync(join(folder, "SHA256SUMS"), "utf8") !== checksums.join("\n") + "\n") {
  throw Error("Release checksum list does not match the archives");
}
for (const name of ["SHA256SUMS", "provenance.json"]) files.set(name, await sha256(join(folder, name)));
if (preview) {
  for (const [name, hash] of files) console.log(hash + "  " + name);
} else {
  const api = (path: string) => JSON.parse(execFileSync("gh", ["api", "repos/" + repository + "/" + path], { encoding: "utf8" }));
  const release = api("releases/tags/" + tag);
  if (release.id !== event.release.id || release.draft || !release.published_at || release.tag_name !== tag ||
      api("commits/" + tag).sha !== commit) {
    throw Error("The published release or tag changed during packaging");
  }
  const missing = [];
  for (const [name, hash] of files) {
    const existing = release.assets.find((asset: { name: string }) => asset.name === name);
    if (!existing) missing.push(name);
    else if (existing.state !== "uploaded" || existing.digest !== "sha256:" + hash) {
      throw Error("Conflicting or unverifiable existing asset " + name + ". An owner must resolve it before retrying.");
    } else console.log("Already attached and verified " + name);
  }
  for (const name of missing) {
    execFileSync("gh", ["release", "upload", tag, join(folder, name), "--repo", repository], { stdio: "inherit" });
  }
}
