/**
 * portrait.js — decode data/portrait.json and adapt its palette per theme.
 *
 * The light theme uses the quantized photo palette unchanged (it reads
 * naturally on the warm paper canvas). The dark theme lifts only the darkest
 * clusters (hair, pupils) toward a slate tone so the silhouette stays legible
 * against GitHub's dark canvas while every other color remains untouched.
 */

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

export const PORTRAIT_PATH = resolve(import.meta.dirname, '..', '..', 'data', 'portrait.json');

const INDEX_MAP = Object.fromEntries([...'0123456789abcdef'].map((ch, i) => [ch, i]));

export function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

export function rgbToHex([r, g, b]) {
  const h = (v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
  return `#${h(r)}${h(g)}${h(b)}`.toUpperCase();
}

function luma([r, g, b]) {
  return 0.299 * r + 0.587 * g + 0.114 * b;
}

/**
 * Theme-specific display palette.
 * Dark: only the darkest clusters (luma < 42, e.g. hair/pupils) are lifted
 * to a coherent slate floor at luma 48. Everything else — dark browns,
 * slates — is left untouched, so the hair reads as a solid form without an
 * artificial halo and mid-tones keep their natural value.
 */
const DARK_TARGET = [66, 82, 104]; // slate #425268, luma ≈ 79.7
const DARK_LIFT_BELOW = 42;
const DARK_FLOOR_LUMA = 48;

export function adaptPalette(palette, themeName) {
  if (themeName !== 'dark') return palette.slice();
  const targetLuma = luma(DARK_TARGET);
  return palette.map((hex) => {
    const rgb = hexToRgb(hex);
    const l = luma(rgb);
    if (l >= DARK_LIFT_BELOW) return hex.toUpperCase();
    const t = Math.min(1, Math.max(0, (DARK_FLOOR_LUMA - l) / (targetLuma - l)));
    return rgbToHex(rgb.map((channel, i) => channel + (DARK_TARGET[i] - channel) * t));
  });
}

/** Load and decode the committed portrait artifact. */
export function loadPortrait(path = PORTRAIT_PATH) {
  const raw = JSON.parse(readFileSync(path, 'utf8'));
  const { cols, rows, palette, grid } = raw;
  const cells = new Int16Array(cols * rows).fill(-1);
  for (let r = 0; r < rows; r++) {
    const line = grid[r] ?? '';
    for (let c = 0; c < cols; c++) {
      const ch = line[c];
      if (ch && ch !== '.' && ch in INDEX_MAP) cells[r * cols + c] = INDEX_MAP[ch];
    }
  }
  return { cols, rows, palette, cells, source: raw.source };
}
