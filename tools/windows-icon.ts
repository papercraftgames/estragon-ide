import { readFileSync, writeFileSync } from "node:fs";

const sizes = [16, 32, 48, 64, 128, 256];

// Resolve the resource leaves in the pinned unsigned Godot PE. Its six
// existing icon slots can hold these frames without relocating sections.
function iconSlots(executable: Buffer) {
  const pe = executable.readUInt32LE(0x3c);
  const optional = pe + 24;
  const resourceRva = executable.readUInt32LE(optional + 112 + 2 * 8);
  const table = optional + executable.readUInt16LE(pe + 20);
  let section = table;
  const end = table + executable.readUInt16LE(pe + 6) * 40;
  while (section < end && executable.toString("ascii", section, section + 5) !== ".rsrc") section += 40;
  if (section === end || resourceRva !== executable.readUInt32LE(section + 12)) {
    throw Error("Unexpected Windows resource section");
  }
  const offset = executable.readUInt32LE(section + 20);
  const bytes = executable.subarray(offset, offset + executable.readUInt32LE(section + 16));
  function entries(directory: number) {
    const count = bytes.readUInt16LE(directory + 12) + bytes.readUInt16LE(directory + 14);
    if (directory + 16 + count * 8 > bytes.length) throw Error("Truncated Windows resource directory");
    return Array.from({ length: count }, (_, i) => {
      const row = directory + 16 + i * 8;
      return { id: bytes.readUInt32LE(row), target: bytes.readUInt32LE(row + 4) };
    });
  }
  function directory(target: number | undefined) {
    if (target === undefined || target < 0x80000000) throw Error("Missing Windows icon resource directory");
    return entries(target & 0x7fffffff);
  }
  function leaf(target: number) {
    const children = directory(target);
    const entry = children[0]?.target;
    if (children.length !== 1 || entry + 16 > bytes.length) throw Error("Unexpected Windows icon language table");
    const start = bytes.readUInt32LE(entry) - resourceRva;
    const length = bytes.readUInt32LE(entry + 4);
    if (start < 0 || start + length > bytes.length) throw Error("Windows icon resource exceeds its section");
    return { data: bytes.subarray(start, start + length), sizeField: offset + entry + 4 };
  }

  const root = entries(0);
  const icons = directory(root.find(entry => entry.id === 3)?.target);
  const groups = directory(root.find(entry => entry.id === 14)?.target);
  const name = groups[0]?.id & 0x7fffffff;
  if (groups.length !== 1 || groups[0].id < 0x80000000 || bytes.readUInt16LE(name) !== 10 ||
      bytes.toString("utf16le", name + 2, name + 22) !== "GODOT_ICON") {
    throw Error("Expected the pinned Windows GODOT_ICON group");
  }
  const group = leaf(groups[0].target).data;
  if (icons.length !== sizes.length || group.length !== 6 + sizes.length * 14 ||
      group.readUInt32LE(0) !== 0x00010000 || group.readUInt16LE(4) !== sizes.length) {
    throw Error("Unexpected Windows icon group layout");
  }
  const slots = sizes.map((size, index) => {
    const entry = 6 + index * 14;
    const id = group.readUInt16LE(entry + 12);
    const target = icons.find(icon => icon.id === id)?.target;
    if (target === undefined || group[entry] !== size % 256 || group[entry + 1] !== size % 256) {
      throw Error("Unexpected Windows icon size or ID");
    }
    return { entry, ...leaf(target) };
  });
  return { group, slots };
}

function icoFrames(ico: Buffer) {
  if (ico.readUInt32LE(0) !== 0x00010000 || ico.readUInt16LE(4) !== sizes.length) {
    throw Error("Expected the reviewed Windows ICO directory");
  }
  return sizes.map((size, index) => {
    const entry = 6 + index * 16;
    const length = ico.readUInt32LE(entry + 8);
    const start = ico.readUInt32LE(entry + 12);
    const data = ico.subarray(start, start + length);
    if (data.length !== length || ico[entry] !== size % 256 || ico[entry + 1] !== size % 256 ||
        ico.readUInt32LE(entry + 4) !== 0x00200001) throw Error("Invalid Windows ICO frame descriptor");
    const valid = size === 256
      ? length >= 24 && data.readBigUInt64BE(0) === 0x89504e470d0a1a0an &&
        data.readUInt32BE(16) === size && data.readUInt32BE(20) === size
      : length === 40 + 4 * size * size + Math.ceil(size / 32) * 4 * size &&
        data.readUInt32LE(0) === 40 && data.readUInt32LE(4) === size &&
        data.readUInt32LE(8) === 2 * size && data.readUInt32LE(12) === 0x00200001;
    if (!valid) throw Error("Invalid Windows ICO frame data");
    return { descriptor: ico.subarray(entry, entry + 8), data };
  });
}

export function installWindowsIcon(path: string, ico: Buffer) {
  const executable = readFileSync(path);
  const { group, slots } = iconSlots(executable);
  const frames = icoFrames(ico);
  if (slots.some((slot, index) => slot.data.length < frames[index].data.length)) {
    throw Error("Windows Tree icon does not fit the pinned template");
  }
  for (const [index, frame] of frames.entries()) {
    const slot = slots[index];
    slot.data.fill(0);
    frame.data.copy(slot.data);
    executable.writeUInt32LE(frame.data.length, slot.sizeField);
    frame.descriptor.copy(group, slot.entry);
    group.writeUInt32LE(frame.data.length, slot.entry + 8);
  }
  verifyWindowsIcon(executable, ico);
  writeFileSync(path, executable);
}

export function verifyWindowsIcon(executable: Buffer, ico: Buffer) {
  const { group, slots } = iconSlots(executable);
  for (const [index, frame] of icoFrames(ico).entries()) {
    const slot = slots[index];
    if (!slot.data.equals(frame.data) || !group.subarray(slot.entry, slot.entry + 8).equals(frame.descriptor) ||
        group.readUInt32LE(slot.entry + 8) !== frame.data.length) {
      throw Error("Windows executable is missing a reviewed Tree icon frame");
    }
  }
}
