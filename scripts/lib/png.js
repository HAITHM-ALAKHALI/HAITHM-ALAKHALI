/**
 * png.js — tiny dependency-free PNG rasterizer for local previews only.
 * Not used by any generated profile asset.
 */

import zlib from 'node:zlib';

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buffer) {
  let c = 0xffffffff;
  for (let i = 0; i < buffer.length; i++) c = CRC_TABLE[(c ^ buffer[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([length, typeBuf, data, crcBuf]);
}

/** Encode an RGB buffer (width * height * 3) as a PNG file Buffer. */
export function encodePng(width, height, rgb) {
  const stride = width * 3;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (stride + 1)] = 0; // filter: none
    rgb.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // color type: truecolor
  const idat = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', idat),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

export function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

export class Canvas {
  constructor(width, height, fill = [13, 17, 23]) {
    this.width = width;
    this.height = height;
    this.data = Buffer.alloc(width * height * 3);
    this.fill(fill);
  }

  fill(rgb) {
    for (let i = 0; i < this.data.length; i += 3) {
      this.data[i] = rgb[0];
      this.data[i + 1] = rgb[1];
      this.data[i + 2] = rgb[2];
    }
  }

  set(x, y, rgb) {
    if (x < 0 || y < 0 || x >= this.width || y >= this.height) return;
    const i = (y * this.width + x) * 3;
    this.data[i] = rgb[0];
    this.data[i + 1] = rgb[1];
    this.data[i + 2] = rgb[2];
  }

  fillRect(x, y, w, h, rgb) {
    for (let dy = 0; dy < h; dy++) for (let dx = 0; dx < w; dx++) this.set(x + dx, y + dy, rgb);
  }

  /** Filled rectangle with rounded corners (pixel-accurate). */
  fillRoundRect(x, y, w, h, radius, rgb) {
    const r = Math.min(radius, w / 2, h / 2);
    for (let dy = 0; dy < h; dy++) {
      for (let dx = 0; dx < w; dx++) {
        let inside = true;
        const cx = dx < r ? r - dx : dx >= w - r ? dx - (w - r) + 1 : 0;
        const cy = dy < r ? r - dy : dy >= h - r ? dy - (h - r) + 1 : 0;
        if (cx > 0 && cy > 0) {
          inside = cx * cx + cy * cy <= r * r + 0.5;
        }
        if (inside) this.set(x + dx, y + dy, rgb);
      }
    }
  }

  strokeRoundRect(x, y, w, h, radius, rgb, thickness = 1) {
    const r = Math.min(radius, w / 2, h / 2);
    for (let dy = -thickness; dy < h + thickness; dy++) {
      for (let dx = -thickness; dx < w + thickness; dx++) {
        const inOuter = this.#inRound(dx, dy, w, h, r, thickness);
        const inInner = this.#inRound(dx, dy, w, h, r, 0);
        if (inOuter && !inInner) this.set(x + dx, y + dy, rgb);
      }
    }
  }

  #inRound(dx, dy, w, h, r, grow) {
    if (dx < -grow || dy < -grow || dx >= w + grow || dy >= h + grow) return false;
    const x0 = -grow;
    const y0 = -grow;
    const x1 = w + grow;
    const y1 = h + grow;
    let cx = 0;
    let cy = 0;
    if (dx < x0 + r) cx = x0 + r - dx;
    else if (dx >= x1 - r) cx = dx - (x1 - r) + 1;
    if (dy < y0 + r) cy = y0 + r - dy;
    else if (dy >= y1 - r) cy = dy - (y1 - r) + 1;
    if (cx > 0 && cy > 0) return cx * cx + cy * cy <= r * r + 0.5;
    return true;
  }

  toPng() {
    return encodePng(this.width, this.height, this.data);
  }
}
