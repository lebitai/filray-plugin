import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const SIZES = [256, 512];
const OUT_DIR = path.resolve(import.meta.dirname, '../assets');

// Indigo Dusk Filray Brand Mark Colors (--indigo-dusk-900 / 700 / 300 / 50)
const INDIGO_DUSK_900 = [0x34, 0x2f, 0x97];
const INDIGO_DUSK_700 = [0x61, 0x59, 0xd5];
const INDIGO_DUSK_300 = [0xc7, 0xc5, 0xff, 0xff];
const INDIGO_DUSK_50 = [0xf5, 0xf5, 0xff, 0xff];
const TRANSPARENT = [0x00, 0x00, 0x00, 0x00];

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i += 1) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function renderIconPng(size) {
  const raw = Buffer.alloc(size * (1 + size * 4));
  const r = size * 0.24;

  for (let y = 0; y < size; y += 1) {
    const rowStart = y * (1 + size * 4);
    raw[rowStart] = 0;
    for (let x = 0; x < size; x += 1) {
      const u = (x + 0.5) / size;
      const v = (y + 0.5) / size;

      const cx = Math.max(r - x, 0, x - (size - 1 - r));
      const cy = Math.max(r - y, 0, y - (size - 1 - r));
      const insideBadge = cx * cx + cy * cy <= r * r + 0.5;

      let rgba = TRANSPARENT;
      if (insideBadge) {
        const t = Math.min(1, Math.max(0, (u + v) * 0.5));
        rgba = [
          Math.round(INDIGO_DUSK_900[0] + (INDIGO_DUSK_700[0] - INDIGO_DUSK_900[0]) * t),
          Math.round(INDIGO_DUSK_900[1] + (INDIGO_DUSK_700[1] - INDIGO_DUSK_900[1]) * t),
          Math.round(INDIGO_DUSK_900[2] + (INDIGO_DUSK_700[2] - INDIGO_DUSK_900[2]) * t),
          0xff
        ];

        // Soundwave bar 1 & 2 (--indigo-dusk-300 #C7C5FF)
        if (u >= 0.22 && u <= 0.29 && v >= 0.37 && v <= 0.63) {
          rgba = INDIGO_DUSK_300;
        } else if (u >= 0.34 && u <= 0.41 && v >= 0.28 && v <= 0.72) {
          rgba = INDIGO_DUSK_300;
        }
        // Geometric F (--indigo-dusk-50 #F5F5FF)
        else if (
          (u >= 0.48 && u <= 0.57 && v >= 0.24 && v <= 0.76) ||
          (u >= 0.48 && u <= 0.77 && v >= 0.24 && v <= 0.34) ||
          (u >= 0.48 && u <= 0.72 && v >= 0.45 && v <= 0.55)
        ) {
          rgba = INDIGO_DUSK_50;
        }
      }

      const idx = rowStart + 1 + x * 4;
      raw[idx] = rgba[0];
      raw[idx + 1] = rgba[1];
      raw[idx + 2] = rgba[2];
      raw[idx + 3] = rgba[3];
    }
  }

  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const idat = zlib.deflateSync(raw);
  return Buffer.concat([sig, pngChunk('IHDR', ihdr), pngChunk('IDAT', idat), pngChunk('IEND', Buffer.alloc(0))]);
}

fs.mkdirSync(OUT_DIR, { recursive: true });
for (const size of SIZES) {
  const outPath = path.join(OUT_DIR, `icon-${size}.png`);
  fs.writeFileSync(outPath, renderIconPng(size));
}
console.log(JSON.stringify({ generated: SIZES.map((s) => `assets/icon-${s}.png`) }));
