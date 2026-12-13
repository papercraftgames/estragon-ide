// Legacy catalog audit and #122 replay. Descriptor-bearing releases use automatic discovery.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { lstatSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const upstream = "papercraftgames/Estragon";
const [tag, reference, destination, cachedAssets] = process.argv.slice(2);
const sdkTag = /^v((?:0|[1-9][0-9]*)\.(?:0|[1-9][0-9]*)\.(?:0|[1-9][0-9]*)(?:-beta\.(?:0|[1-9][0-9]*))?)$/;
const version = sdkTag.exec(tag ?? "")?.[1];
if (!version || !sdkTag.test(reference ?? "") || !destination || process.argv.length > 6) {
  throw Error("Usage: prepare-project-sdk.ts NEW_TAG REVIEWED_REFERENCE_TAG NEW_OUTPUT_DIR [CACHED_ASSET_DIR]");
}

const encode = (value: unknown) => JSON.stringify(value, null, 2) + "\n";
const sha256 = (bytes: Buffer) => createHash("sha256").update(bytes).digest("hex");
const gh = (...args: string[]) => execFileSync("gh", args, { encoding: "utf8" });
const catalog = JSON.parse(readFileSync(new URL("../catalog/toolchains.json", import.meta.url), "utf8"));
const referenceRows = catalog.pairs.filter((row: { sdk: string }) => row.sdk === reference);
if (catalog.schema !== 1 || !Number.isSafeInteger(catalog.revision) || !referenceRows.length ||
    catalog.sdks.some((sdk: { tag: string }) => sdk.tag === tag)) {
  throw Error("Expected an unregistered SDK tag and an existing reference pair set");
}

const release = JSON.parse(gh("api", `repos/${upstream}/releases/tags/${tag}`));
const { sha: commit } = JSON.parse(gh("api", `repos/${upstream}/commits/${tag}`));
if (release.tag_name !== tag || release.draft || release.prerelease !== version.includes("-beta.") || !release.published_at ||
    !/^[0-9a-f]{40}$/.test(commit)) {
  throw Error("Expected an owner-published release with a resolvable source commit");
}

const archive = `estragon-${version}.zip`;
const sidecar = archive + ".sha256";
const assetRoot = `https://github.com/${upstream}/releases/download/${tag}/`;
const output = resolve(destination);
mkdirSync(output);

function verifyAsset(name: string, limit: number) {
  const matches = release.assets.filter((asset: { name: string }) => asset.name === name);
  const [asset] = matches;
  if (matches.length !== 1 || asset.state !== "uploaded" || !Number.isSafeInteger(asset.size) ||
      asset.size <= 0 || asset.size > limit || !/^sha256:[0-9a-f]{64}$/.test(asset.digest) ||
      asset.browser_download_url !== assetRoot + name) {
    throw Error("Missing or unexpected official release asset " + name);
  }
  if (!cachedAssets) gh("release", "download", tag, "-R", upstream, "--pattern", name, "--dir", output);
  const path = resolve(cachedAssets ?? output, name);
  const stat = lstatSync(path);
  if (!stat.isFile() || stat.size !== asset.size) throw Error("Unexpected file or size for " + name);
  const bytes = readFileSync(path);
  const digest = sha256(bytes);
  if ("sha256:" + digest !== asset.digest) throw Error("GitHub asset SHA-256 mismatch for " + name);
  return { path, digest, size: bytes.length, bytes };
}

const zip = verifyAsset(archive, 16 * 1024 * 1024);
const checksum = verifyAsset(sidecar, 4096);
const fields = /^([a-f0-9]{64})[ \t]+\*?([^\r\n]+)\r?\n?$/i.exec(checksum.bytes.toString("utf8"));
if (fields?.[1].toLowerCase() !== zip.digest || fields[2] !== archive) {
  throw Error("The published sidecar must name and match the exact SDK archive");
}

// Compare against the source tree at the resolved commit. The upstream packer
// relocates two documents and materializes the release version in plugin.cfg.
type TreeEntry = { path: string; sha: string; type: string; mode: string };
const sourceTree = JSON.parse(gh("api", `repos/${upstream}/git/trees/${commit}?recursive=1`, "--jq",
  '{truncated, tree: [.tree[] | select((.path | startswith("addons/estragon/")) or .path == "LICENSE" or .path == "packages/estragon/ZIP-README.md")]}'));
if (sourceTree.truncated || !Array.isArray(sourceTree.tree)) throw Error("Incomplete released source tree");
const tracked = new Map<string, TreeEntry>(sourceTree.tree.map((entry: TreeEntry) => [entry.path, entry]));
const prefix = "addons/estragon/";
const plugin = prefix + "editor/plugin.cfg";
const license = prefix + "LICENSE";
const readme = prefix + "README.md";
const expected = [...tracked.values()].filter(entry => entry.path.startsWith(prefix) && entry.type !== "tree")
  .map(entry => entry.path).concat(license, readme).sort();
const members = execFileSync("unzip", ["-Z1", zip.path], { encoding: "utf8" }).trimEnd().split("\n").sort();
if (!members.includes(plugin) || encode(members) !== encode(expected) ||
    members.some(member => !/^addons\/estragon\/(?:[a-z0-9_][a-z0-9_.-]*\/)*(?:[a-z0-9_][a-z0-9_.-]*|LICENSE|README\.md)$/.test(member))) {
  throw Error("ZIP member names differ from the exact tagged addon inventory");
}
const pluginBytes = gh("api", `repos/${upstream}/contents/${plugin}?ref=${commit}`, "-H", "Accept: application/vnd.github.raw+json");
const releasedPlugin = pluginBytes.replace(/^version="0\.0\.0-dev"$/m, `version="${version}"`);
const inventory: Record<string, string> = {};
for (const member of members) {
  const source = tracked.get(member === license ? "LICENSE" : member === readme ? "packages/estragon/ZIP-README.md" : member);
  const bytes = execFileSync("unzip", ["-p", zip.path, member], { maxBuffer: 2 * 1024 * 1024 });
  const blob = createHash("sha1").update(`blob ${bytes.length}\0`).update(bytes).digest("hex");
  if (source?.type !== "blob" || source.mode !== "100644" ||
      (member === plugin ? releasedPlugin === pluginBytes || !bytes.equals(Buffer.from(releasedPlugin)) : blob !== source.sha)) {
    throw Error("ZIP member differs from the released source: " + member);
  }
  inventory[member.slice(prefix.length)] = sha256(bytes);
}
if (sha256(readFileSync(zip.path)) !== zip.digest) throw Error("ZIP changed during member verification");

catalog.revision += 1;
catalog.sdks.push({ tag, sha256: zip.digest, commit });
// Stage the existing contracts as claims to verify on the shipped native client.
catalog.pairs.push(...referenceRows.map((row: object) => ({ ...row, sdk: tag })));
writeFileSync(join(output, "toolchains.json"), encode(catalog));
const evidence = {
  tag, commit, release: release.html_url, published_at: release.published_at,
  reference, revision: catalog.revision,
  assets: [zip, checksum].map(({ digest, size }, index) => ({
    name: [archive, sidecar][index], bytes: size, sha256: digest,
  })),
  members: members.length,
  inventory_sha256: sha256(Buffer.from(encode(inventory))),
  verification: "Published archive and tagged members verified. Pair capabilities and installed inventory require the native replay.",
};
writeFileSync(join(output, "sdk-inventory.json"), encode(inventory));
writeFileSync(join(output, "release-evidence.json"), encode(evidence));
console.log(encode(evidence).trimEnd());
