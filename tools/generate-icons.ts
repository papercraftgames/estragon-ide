import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const directory = fileURLToPath(new URL("../packaging/icons/", import.meta.url));
const base = join(directory, "estragon-tree");
const sizes = [16, 24, 32, 48, 64, 128, 256, 512, 1024];
const images = new Map<number, Buffer>();
for (const size of sizes) {
  const path = base + "-" + size + ".png";
  execFileSync("convert", ["-background", "none", "-density", "384", base + ".svg",
    "-resize", size + "x" + size, "-strip", "-define", "png:exclude-chunks=all", "PNG32:" + path]);
  images.set(size, readFileSync(path));
}

// Use the sizes in the reviewed Windows template's GODOT_ICON group.
const windowsSizes = [16, 32, 48, 64, 128, 256];
const icoDirectory = Buffer.alloc(6 + 16 * windowsSizes.length);
icoDirectory.writeUInt16LE(1, 2);
icoDirectory.writeUInt16LE(windowsSizes.length, 4);
let imageOffset = icoDirectory.length;
const icoImages = windowsSizes.map((size, index) => {
  const image = size === 256 ? images.get(size)! : bitmapFrame(size);
  const entry = 6 + index * 16;
  icoDirectory[entry] = icoDirectory[entry + 1] = size % 256;
  icoDirectory.writeUInt16LE(1, entry + 4);
  icoDirectory.writeUInt16LE(32, entry + 6);
  icoDirectory.writeUInt32LE(image.length, entry + 8);
  icoDirectory.writeUInt32LE(imageOffset, entry + 12);
  imageOffset += image.length;
  return image;
});
writeFileSync(base + ".ico", Buffer.concat([icoDirectory, ...icoImages]));

// ICO uses a bottom-up BGRA DIB and a one-bit mask for the smaller sizes.
function bitmapFrame(size: number) {
  const bgra = execFileSync("convert", [base + "-" + size + ".png", "-flip", "-depth", "8", "BGRA:-"]);
  const maskStride = Math.ceil(size / 32) * 4;
  const frame = Buffer.alloc(40 + bgra.length + maskStride * size);
  frame.writeUInt32LE(40, 0);
  frame.writeUInt32LE(size, 4);
  frame.writeUInt32LE(size * 2, 8);
  frame.writeUInt16LE(1, 12);
  frame.writeUInt16LE(32, 14);
  frame.writeUInt32LE(bgra.length, 20);
  bgra.copy(frame, 40);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (bgra[(y * size + x) * 4 + 3] === 0) {
        frame[40 + bgra.length + y * maskStride + (x >> 3)] |= 0x80 >> (x & 7);
      }
    }
  }
  return frame;
}

const macTypes = new Map([[16, "icp4"], [32, "icp5"], [64, "icp6"],
  [128, "ic07"], [256, "ic08"], [512, "ic09"], [1024, "ic10"]]);
const icns = Buffer.concat(Array.from(macTypes, ([size, type]) => {
  const image = images.get(size)!;
  const header = Buffer.alloc(8);
  header.write(type);
  header.writeUInt32BE(image.length + header.length, 4);
  return Buffer.concat([header, image]);
}));
const icnsHeader = Buffer.alloc(8);
icnsHeader.write("icns");
icnsHeader.writeUInt32BE(icns.length + icnsHeader.length, 4);
writeFileSync(base + ".icns", Buffer.concat([icnsHeader, icns]));
