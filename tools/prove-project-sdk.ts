import { createHash } from "node:crypto";
import { execFileSync, spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { engineHash, engineVersion, sdkHash } from "./dist-pins.ts";

const [binaryPath, enginePath, candidatePath, sdkPath, outputPath] = process.argv.slice(2);
if (process.platform !== "linux" || process.arch !== "x64" || process.argv.length !== 7) {
    throw Error("Usage under Xvfb/Openbox: prove-project-sdk.ts IDE_BINARY GODOT CANDIDATE_DIR SDK_ZIP NEW_OUTPUT_DIR");
}
const [binary, engine, candidate, sdk, output] = [binaryPath, enginePath, candidatePath, sdkPath, outputPath].map(path => resolve(path));
const bootstrap = join(dirname(binary), "bootstrap");
const originalSDK = join(bootstrap, "estragon.zip");
const receipt = JSON.parse(readFileSync(join(candidate, "release-evidence.json"), "utf8"));
const provenance = JSON.parse(readFileSync(join(dirname(binary), "provenance.json"), "utf8"));
const digest = (file: string) => createHash("sha256").update(readFileSync(file)).digest("hex");
const inventory = join(candidate, "sdk-inventory.json");
const candidateSDK = receipt.assets[0].sha256;
const shippedBinary = "cf308ccdc4a35abf3e88c91d15f805ed337e2a79a9f1c42b98b85b8e71cec692";
if (receipt.tag !== "v0.1.0-beta.69" || receipt.reference !== "v0.1.0-beta.68" || provenance.version !== "0.1.0-beta.12" ||
    provenance.sdk_sha256 !== sdkHash || provenance.executable.sha256 !== shippedBinary ||
    digest(binary) !== shippedBinary || digest(originalSDK) !== sdkHash ||
    digest(engine) !== engineHash || digest(sdk) !== candidateSDK || digest(inventory) !== receipt.inventory_sha256 ||
    !execFileSync(engine, ["--version"], { encoding: "utf8" }).startsWith(engineVersion)) {
    throw Error("Expected the verified beta.12 distribution, beta.69 candidate and exact Godot editor");
}
const evidence = new URL("../docs/evidence/ide-sdk-catalog-122/", import.meta.url);
const driver = join(output, "replay.gd");
const config = join(output, "config");
const data = join(output, "data");
const cache = join(output, "cache");
const cacheSDKs = join(cache, "estragon-ide");
mkdirSync(output);
mkdirSync(cacheSDKs, { recursive: true });
copyFileSync(originalSDK, join(cacheSDKs, sdkHash + ".zip"));
copyFileSync(join(candidate, "toolchains.json"), join(output, "toolchains.json"));
copyFileSync(inventory, join(output, "sdk-inventory.json"));
copyFileSync(sdk, join(output, "wrong.zip"));
const corrupt = readFileSync(sdk);
corrupt[128] ^= 1;
writeFileSync(join(output, "corrupt.zip"), corrupt);
writeFileSync(join(output, "corrupt.zip.sha256"), candidateSDK + "  corrupt.zip\n");
writeFileSync(join(output, "wrong.zip.sha256"), "0".repeat(64) + "  wrong.zip\n");
copyFileSync(fileURLToPath(new URL("replay.gd.txt", evidence)), driver);

for (const phase of ["acceptance", "restart"]) {
    const result = spawnSync(engine, ["--audio-driver", "Dummy", "--main-pack", binary, "--script", driver, "--", bootstrap, engine], {
        env: { ...process.env, ESTRAGON_CATALOG_PROOF: output, ESTRAGON_CATALOG_PHASE: phase,
            XDG_CONFIG_HOME: config, XDG_DATA_HOME: data, XDG_CACHE_HOME: cache },
        stdio: "inherit",
        timeout: 540_000,
    });
    if (result.error || result.status !== 0) throw Error(`Native ${phase} replay failed: ${result.error ?? result.status}`);
}
