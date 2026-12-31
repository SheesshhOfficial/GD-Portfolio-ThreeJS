import type { Buffer } from 'node:buffer';

/** The canvas dimensions in a WebP container, without decoding image pixels. */
export function webpDimensions(file: Buffer, label: string) {
  const invalid = () => new Error(`Invalid or incomplete WebP header: ${label}`);
  if (file.length < 20 || file.toString('ascii', 0, 4) !== 'RIFF' ||
      file.toString('ascii', 8, 12) !== 'WEBP' || file.readUInt32LE(4) + 8 !== file.length) {
    throw invalid();
  }
  const kind = file.toString('ascii', 12, 16);
  const size = file.readUInt32LE(16);
  if (20 + size + (size & 1) > file.length) throw invalid();

  if (kind === 'VP8X' && size >= 10) {
    return { width: file.readUIntLE(24, 3) + 1, height: file.readUIntLE(27, 3) + 1 };
  }
  if (kind === 'VP8L' && size >= 5 && file[20] === 0x2f) {
    const packed = file.readUInt32LE(21);
    return { width: (packed & 0x3fff) + 1, height: ((packed >>> 14) & 0x3fff) + 1 };
  }
  if (kind === 'VP8 ' && size >= 10 && !(file[20] & 1) &&
      file[23] === 0x9d && file[24] === 0x01 && file[25] === 0x2a) {
    const width = file.readUInt16LE(26) & 0x3fff;
    const height = file.readUInt16LE(28) & 0x3fff;
    if (width > 0 && height > 0) return { width, height };
  }
  throw invalid();
}
