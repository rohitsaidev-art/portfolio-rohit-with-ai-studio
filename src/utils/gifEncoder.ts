/**
 * Pure-TypeScript GIF89a animated GIF encoder with shared 6x6x6 + grayscale
 * palette quantization and variable-width LZW compression.
 */

function buildWebSafeAndGrayPalette(): {
  table: Uint8Array;
  mapRgb: (r: number, g: number, b: number) => number;
} {
  // 216 uniform 6x6x6 RGB cube + 40 evenly-spaced neutral gray ramps = 256 colors
  const table = new Uint8Array(256 * 3);
  let ptr = 0;
  for (let r = 0; r < 6; r++) {
    for (let g = 0; g < 6; g++) {
      for (let b = 0; b < 6; b++) {
        table[ptr++] = Math.round((r * 255) / 5);
        table[ptr++] = Math.round((g * 255) / 5);
        table[ptr++] = Math.round((b * 255) / 5);
      }
    }
  }
  for (let i = 0; i < 40; i++) {
    const v = Math.round((i * 255) / 39);
    table[ptr++] = v;
    table[ptr++] = v;
    table[ptr++] = v;
  }

  const mapRgb = (r: number, g: number, b: number): number => {
    const maxC = Math.max(r, g, b);
    const minC = Math.min(r, g, b);
    // Low-saturation neutrals map sharply onto the 40-step gray ramp (indices 216..255)
    if (maxC - minC <= 14) {
      const lum = Math.round(0.299 * r + 0.587 * g + 0.114 * b);
      return 216 + Math.min(39, Math.max(0, Math.round((lum / 255) * 39)));
    }
    const ri = Math.min(5, Math.max(0, Math.round((r / 255) * 5)));
    const gi = Math.min(5, Math.max(0, Math.round((g / 255) * 5)));
    const bi = Math.min(5, Math.max(0, Math.round((b / 255) * 5)));
    return ri * 36 + gi * 6 + bi;
  };

  return { table, mapRgb };
}

function quantizeWithFloydSteinberg(
  rgba: Uint8ClampedArray,
  width: number,
  height: number,
  palette: Uint8Array,
  mapRgb: (r: number, g: number, b: number) => number,
): Uint8Array {
  const errBuf = new Float32Array(width * height * 3);
  for (let i = 0, p = 0; i < width * height; i++, p += 4) {
    errBuf[i * 3] = rgba[p];
    errBuf[i * 3 + 1] = rgba[p + 1];
    errBuf[i * 3 + 2] = rgba[p + 2];
  }

  const indices = new Uint8Array(width * height);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = y * width + x;
      const base = idx * 3;
      const r = Math.min(255, Math.max(0, Math.round(errBuf[base])));
      const g = Math.min(255, Math.max(0, Math.round(errBuf[base + 1])));
      const b = Math.min(255, Math.max(0, Math.round(errBuf[base + 2])));

      const colorIdx = mapRgb(r, g, b);
      indices[idx] = colorIdx;

      const er = r - palette[colorIdx * 3];
      const eg = g - palette[colorIdx * 3 + 1];
      const eb = b - palette[colorIdx * 3 + 2];

      const spread = (nx: number, ny: number, factor: number) => {
        if (nx < 0 || nx >= width || ny >= height) return;
        const nBase = (ny * width + nx) * 3;
        errBuf[nBase] += er * factor;
        errBuf[nBase + 1] += eg * factor;
        errBuf[nBase + 2] += eb * factor;
      };
      spread(x + 1, y, 7 / 16);
      spread(x - 1, y + 1, 3 / 16);
      spread(x, y + 1, 5 / 16);
      spread(x + 1, y + 1, 1 / 16);
    }
  }
  return indices;
}

function lzwEncode(indices: Uint8Array, minCodeSize: number): number[] {
  const clearCode = 1 << minCodeSize;
  const endCode = clearCode + 1;
  let codeSize = minCodeSize + 1;
  let nextCode = endCode + 1;
  let dict = new Map<number, number>();

  const out: number[] = [];
  let bitBuf = 0;
  let bitCount = 0;
  let subBlock: number[] = [];

  const flushSubBlock = () => {
    if (subBlock.length === 0) return;
    out.push(subBlock.length, ...subBlock);
    subBlock = [];
  };

  const emitCode = (code: number) => {
    bitBuf |= code << bitCount;
    bitCount += codeSize;
    while (bitCount >= 8) {
      subBlock.push(bitBuf & 0xff);
      if (subBlock.length === 255) flushSubBlock();
      bitBuf >>= 8;
      bitCount -= 8;
    }
  };

  const resetTable = () => {
    dict = new Map();
    codeSize = minCodeSize + 1;
    nextCode = endCode + 1;
  };

  emitCode(clearCode);
  let prefix = indices[0] ?? 0;

  for (let i = 1; i < indices.length; i++) {
    const k = indices[i];
    const key = prefix * 256 + k;
    const hit = dict.get(key);
    if (hit !== undefined) {
      prefix = hit;
    } else {
      emitCode(prefix);
      if (nextCode < 4096) {
        dict.set(key, nextCode++);
        if (nextCode > 1 << codeSize && codeSize < 12) {
          codeSize++;
        }
      } else {
        emitCode(clearCode);
        resetTable();
      }
      prefix = k;
    }
  }

  emitCode(prefix);
  emitCode(endCode);
  if (bitCount > 0) {
    subBlock.push(bitBuf & 0xff);
  }
  flushSubBlock();
  out.push(0); // block terminator
  return out;
}

export function encodeAnimatedGif(
  frames: readonly { data: Uint8ClampedArray; width: number; height: number }[],
  delayMs: number,
): Uint8Array {
  if (frames.length === 0) {
    throw new Error('encodeAnimatedGif requires at least one frame');
  }
  const { width, height } = frames[0];
  const { table, mapRgb } = buildWebSafeAndGrayPalette();
  const delayCentiseconds = Math.max(2, Math.round(delayMs / 10));

  const bytes: number[] = [];
  const pushStr = (s: string) => {
    for (let i = 0; i < s.length; i++) bytes.push(s.charCodeAt(i));
  };
  const push16 = (v: number) => {
    bytes.push(v & 0xff, (v >> 8) & 0xff);
  };

  // Header + Logical Screen Descriptor (Global Color Table 256 colors)
  pushStr('GIF89a');
  push16(width);
  push16(height);
  bytes.push(0xf7, 0x00, 0x00); // GCT flag + 8-bit color + 256 entries
  for (let i = 0; i < table.length; i++) bytes.push(table[i]);

  // NETSCAPE2.0 infinite loop extension
  bytes.push(0x21, 0xff, 0x0b);
  pushStr('NETSCAPE2.0');
  bytes.push(0x03, 0x01, 0x00, 0x00, 0x00);

  for (const frame of frames) {
    // Graphic Control Extension
    bytes.push(0x21, 0xf9, 0x04, 0x04);
    push16(delayCentiseconds);
    bytes.push(0x00, 0x00);

    // Image Descriptor
    bytes.push(0x2c);
    push16(0);
    push16(0);
    push16(width);
    push16(height);
    bytes.push(0x00); // no local color table

    // Image Data
    const minCodeSize = 8;
    bytes.push(minCodeSize);
    const indices = quantizeWithFloydSteinberg(
      frame.data,
      width,
      height,
      table,
      mapRgb,
    );
    const lzw = lzwEncode(indices, minCodeSize);
    for (let i = 0; i < lzw.length; i++) bytes.push(lzw[i]);
  }

  bytes.push(0x3b); // GIF Trailer
  return new Uint8Array(bytes);
}
