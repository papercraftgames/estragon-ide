import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";

// The Retina representations use pixel dimensions but distinct ICNS record types.
export const macIconFrames = [
  ["icp4", 16], ["icp5", 32], ["icp6", 64], ["ic07", 128], ["ic08", 256], ["ic09", 512],
  ["ic11", 32], ["ic12", 64], ["ic13", 256], ["ic14", 512], ["ic10", 1024],
] as const;

interface BundleMetadata {
  info: Buffer;
  resources: Buffer;
}

export function inspectNative(file: string, target: string, bundle?: BundleMetadata) {
  const bytes = readFileSync(file);
  if (target === "linux-x86_64") {
    if (bytes.readUInt32BE(0) !== 0x7f454c46 || bytes[4] !== 2 || bytes[5] !== 1 || bytes.readUInt16LE(18) !== 62) {
      throw Error("Expected a Linux ELF x86-64 executable");
    }
    return;
  }
  if (target === "windows-x86_64") {
    const header = bytes.readUInt32LE(60);
    if (bytes.readUInt16LE(0) !== 0x5a4d || bytes.readUInt32LE(header) !== 0x4550 ||
        bytes.readUInt16LE(header + 4) !== 0x8664 || bytes.readUInt16LE(header + 24) !== 0x20b ||
        bytes.readUInt32LE(header + 24 + 112 + 4 * 8 + 4) !== 0) {
      throw Error("Expected an unsigned Windows PE32+ x86-64 executable");
    }
    return;
  }
  if (bytes.readUInt32BE(0) !== 0xcafebabe || bytes.readUInt32BE(4) !== 2) {
    throw Error("Expected a Universal 2 macOS executable");
  }
  const architectures = new Set<number>();
  for (const offset of [8, 28]) {
    const architecture = bytes.readUInt32BE(offset);
    const start = bytes.readUInt32BE(offset + 8);
    const slice = bytes.subarray(start, start + bytes.readUInt32BE(offset + 12));
    if (slice.readUInt32LE(0) !== 0xfeedfacf || slice.readUInt32LE(4) !== architecture) {
      throw Error("Invalid macOS executable slice");
    }
    architectures.add(architecture);
    verifySignature(slice, bundle);
  }
  if (!architectures.has(0x01000007) || !architectures.has(0x0100000c)) {
    throw Error("Expected macOS Intel and Apple Silicon slices");
  }
}

function verifySignature(slice: Buffer, bundle?: BundleMetadata) {
  let command = 32;
  for (let i = 0; i < slice.readUInt32LE(16); i++) {
    if (slice.readUInt32LE(command) !== 0x1d) {
      command += slice.readUInt32LE(command + 4);
      continue;
    }
    const start = slice.readUInt32LE(command + 8);
    const signature = slice.subarray(start, start + slice.readUInt32LE(command + 12));
    if (signature.readUInt32BE(0) !== 0xfade0cc0) break;
    for (let index = 0; index < signature.readUInt32BE(8); index++) {
      const entry = 12 + index * 8;
      if (signature.readUInt32BE(entry) !== 0) continue;
      const directory = signature.subarray(signature.readUInt32BE(entry + 4));
      if (directory.readUInt32BE(0) !== 0xfade0c02 || !(directory.readUInt32BE(12) & 2)) break;
      const hashes = directory.readUInt32BE(16);
      const slots = directory.readUInt32BE(28);
      const codeLimit = directory.readUInt32BE(32);
      const hashSize = directory[36];
      const hashType = directory[37];
      const pageSize = 2 ** directory[39];
      if (codeLimit !== start || slots !== Math.ceil(codeLimit / pageSize) || ![1, 2, 3].includes(hashType)) break;
      const digest = (data: Buffer) => createHash(hashType === 1 ? "sha1" : "sha256")
        .update(data).digest().subarray(0, hashSize);
      if (bundle && (directory.readUInt32BE(24) < 3 ||
          !digest(bundle.info).equals(directory.subarray(hashes - hashSize, hashes)) ||
          !digest(bundle.resources).equals(directory.subarray(hashes - 3 * hashSize, hashes - 2 * hashSize)))) {
        throw Error("Invalid macOS bundle metadata signature");
      }
      for (let page = 0; page < slots; page++) {
        const begin = page * pageSize;
        const hash = digest(slice.subarray(begin, Math.min(begin + pageSize, codeLimit)));
        const index = hashes + page * hashSize;
        if (!hash.equals(directory.subarray(index, index + hashSize))) throw Error("Invalid macOS code page signature");
      }
      return;
    }
    break;
  }
  throw Error("Missing verifiable ad-hoc macOS CodeDirectory");
}

function inspectIcns(icon: Buffer) {
  if (icon.length < 8 || icon.toString("ascii", 0, 4) !== "icns" || icon.readUInt32BE(4) !== icon.length) {
    throw Error("Invalid macOS ICNS header");
  }
  const sizes = new Map<string, number>(macIconFrames);
  const pngIhdr = Buffer.from("89504e470d0a1a0a0000000d49484452", "hex");
  for (let offset = 8; offset < icon.length;) {
    if (icon.length - offset < 41) throw Error("Incomplete macOS ICNS record");
    const type = icon.toString("ascii", offset, offset + 4);
    const length = icon.readUInt32BE(offset + 4);
    const size = sizes.get(type);
    const png = offset + 8;
    if (size === undefined || length < 41 || length > icon.length - offset ||
        !icon.subarray(png, png + pngIhdr.length).equals(pngIhdr) ||
        icon.readUInt32BE(png + 16) !== size || icon.readUInt32BE(png + 20) !== size) {
      throw Error("Invalid macOS ICNS record " + type);
    }
    sizes.delete(type);
    offset += length;
  }
  if (sizes.size) throw Error("Missing macOS ICNS records: " + [...sizes.keys()].join(", "));
}

export function inspectMacIcon(binary: string, expected: Buffer, shortVersion: string, buildVersion: string) {
  const contents = dirname(dirname(binary));
  const info = readFileSync(join(contents, "Info.plist"));
  const resources = readFileSync(join(contents, "_CodeSignature/CodeResources"));
  const seal = resources.toString("utf8");
  const plist = info.toString("utf8");
  const icon = readFileSync(join(contents, "Resources/icon.icns"));
  const iconSeal = seal.match(/<key>Resources\/icon\.icns<\/key>\s*<dict>([\s\S]*?)<\/dict>/)?.[1];
  const iconDigest = iconSeal?.match(/<key>hash2<\/key>\s*<data>\s*(\S+)\s*<\/data>/)?.[1];
  const plistString = (key: string) => plist.match(new RegExp("<key>" + key + "</key>\\s*<string>([^<]*)</string>"))?.[1];
  if (!icon.equals(expected) || iconDigest !== createHash("sha256").update(icon).digest("base64") ||
      !/<key>CFBundleIconFile<\/key>\s*<string>icon\.icns<\/string>/.test(plist) ||
      plistString("CFBundleIdentifier") !== "com.papercraftgames.estragon-ide" ||
      plistString("CFBundleExecutable") !== "Estragon-IDE" || plistString("CFBundlePackageType") !== "APPL" ||
      plistString("CFBundleShortVersionString") !== shortVersion || plistString("CFBundleVersion") !== buildVersion ||
      !seal.includes("Resources/Estragon-IDE.pck") ||
      !seal.includes("Resources/bootstrap/build-worker.gd") || !seal.includes("Resources/licenses/Estragon-MIT.txt")) {
    throw Error("Incomplete or mismatched macOS icon, resource seal or bundle metadata");
  }
  inspectIcns(icon);
  inspectNative(binary, "macos-universal", { info, resources });
}
