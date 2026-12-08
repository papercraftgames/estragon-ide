import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

export function inspectNative(file: string, target: string) {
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
    verifySignature(slice);
  }
  if (!architectures.has(0x01000007) || !architectures.has(0x0100000c)) {
    throw Error("Expected macOS Intel and Apple Silicon slices");
  }
}

function verifySignature(slice: Buffer) {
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
      for (let page = 0; page < slots; page++) {
        const begin = page * pageSize;
        const hash = createHash(hashType === 1 ? "sha1" : "sha256")
          .update(slice.subarray(begin, Math.min(begin + pageSize, codeLimit))).digest().subarray(0, hashSize);
        const index = hashes + page * hashSize;
        if (!hash.equals(directory.subarray(index, index + hashSize))) throw Error("Invalid macOS code page signature");
      }
      return;
    }
    break;
  }
  throw Error("Missing verifiable ad-hoc macOS CodeDirectory");
}
