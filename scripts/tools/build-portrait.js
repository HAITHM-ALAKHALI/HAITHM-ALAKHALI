#!/usr/bin/env node
/**
 * build-portrait.js — turns sampled photo colors into the profile's pixel-art
 * portrait.
 *
 * Refined pipeline (44x52 grid, k=12):
 *   1. Read 4x subpixel samples produced by scripts/tools/sample-photo.ps1.
 *   2. Classify background-like subpixels (bright + neutral). A cell survives
 *      as foreground when enough of its 16 subpixels are foreground; its
 *      color is the average of ONLY those foreground subpixels. This removes
 *      the white-background fringe that caused halos in dark mode.
 *   3. Deterministic k-means++ quantizes the foreground cells to k colors.
 *   4. Region-aware cleanup:
 *        - fringe snap: boundary cells noticeably lighter than their interior
 *          neighbours adopt the interior colour family;
 *        - speck removal: isolated lighter specks snap to their neighbours.
 *      Dark features (eyes, brows, mouth) are protected by design.
 *   5. Write portrait JSON (palette + 44x52 character grid) and render
 *      hi-res + actual-size PNG previews (theme-adapted).
 *
 * Deterministic: fixed seed → identical output on every run.
 */

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { Canvas, hexToRgb } from '../lib/png.js';
import { THEMES } from '../lib/tokens.js';
import { adaptPalette } from '../lib/portrait.js';

const ROOT = resolve(import.meta.dirname, '..', '..');
const INDEX_CHARS = '0123456789abcdef';

function parseArgs(argv) {
  const args = {
    samples: 'previews/refined/portrait-samples.json',
    out: 'previews/refined/portrait-candidate.json',
    k: 12,
    bgMin: 176,
    bgSat: 26,
    minFg: 5,
    seed: 44,
    iterations: 60,
    previewDir: 'previews/refined',
    previewBase: 'preview',
    actualSize: true,
    tools: true,
  };
  for (const item of argv) {
    const m = item.match(/^--([a-z-]+)=(.*)$/);
    if (!m) continue;
    const key = m[1].replace(/-([a-z])/g, (_, c) => c.toUpperCase());
    args[key] = m[2] === 'true' ? true : m[2] === 'false' ? false : m[2];
  }
  for (const key of ['k', 'bgMin', 'bgSat', 'minFg', 'seed', 'iterations']) args[key] = Number(args[key]);
  return args;
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function dist2(a, b) {
  const dr = a[0] - b[0];
  const dg = a[1] - b[1];
  const db = a[2] - b[2];
  return dr * dr + dg * dg + db * db;
}

function luma([r, g, b]) {
  return 0.299 * r + 0.587 * g + 0.114 * b;
}

function rgbToHex([r, g, b]) {
  const h = (v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
  return `#${h(r)}${h(g)}${h(b)}`.toUpperCase();
}

function median(values) {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = sorted.length >> 1;
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

function bgLike(rgb, bgMin, bgSat) {
  const mn = Math.min(rgb[0], rgb[1], rgb[2]);
  const mx = Math.max(rgb[0], rgb[1], rgb[2]);
  return mn >= bgMin && mx - mn <= bgSat;
}

/* ── Sampling → cell grid ──────────────────────────────────── */

function cellGridFromSubpixels(samples, opts) {
  const { cols, rows, scale, pixels } = samples;
  const sw = cols * scale;
  const cells = new Array(cols * rows).fill(null);
  let bgCells = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      let sr = 0;
      let sg = 0;
      let sb = 0;
      let fg = 0;
      for (let sy = 0; sy < scale; sy++) {
        for (let sx = 0; sx < scale; sx++) {
          const p = pixels[(r * scale + sy) * sw + (c * scale + sx)];
          if (bgLike(p, opts.bgMin, opts.bgSat)) continue;
          sr += p[0];
          sg += p[1];
          sb += p[2];
          fg++;
        }
      }
      if (fg < opts.minFg) {
        bgCells++;
        continue;
      }
      cells[r * cols + c] = [sr / fg, sg / fg, sb / fg];
    }
  }
  return { cells, bgCells };
}

/** Legacy 1x sample format (old sampler output): border flood-fill. */
function cellGridFromDirectCells(samples, opts) {
  const { cols, rows, cells } = samples;
  const n = cols * rows;
  const candidate = cells.map((rgb) => (bgLike(rgb, opts.bgMin, opts.bgSat) ? 1 : 0));
  const bg = new Uint8Array(n);
  const queue = [];
  const push = (i) => {
    if (candidate[i] && !bg[i]) {
      bg[i] = 1;
      queue.push(i);
    }
  };
  for (let c = 0; c < cols; c++) {
    push(c);
    push((rows - 1) * cols + c);
  }
  for (let r = 0; r < rows; r++) {
    push(r * cols);
    push(r * cols + cols - 1);
  }
  while (queue.length) {
    const i = queue.pop();
    const c = i % cols;
    const r = (i - c) / cols;
    if (c > 0) push(i - 1);
    if (c < cols - 1) push(i + 1);
    if (r > 0) push(i - cols);
    if (r < rows - 1) push(i + cols);
  }
  return {
    cells: cells.map((rgb, i) => (bg[i] ? null : [...rgb])),
    bgCells: bg.reduce((a, b) => a + b, 0),
  };
}

/* ── k-means++ ─────────────────────────────────────────────── */

function kmeans(points, k, seed, iterations) {
  const rand = mulberry32(seed);
  const n = points.length;
  const centroids = [];

  centroids.push([...points[Math.floor(rand() * n)]]);
  const minDist = new Float64Array(n).fill(Infinity);
  while (centroids.length < k) {
    const latest = centroids[centroids.length - 1];
    let total = 0;
    for (let i = 0; i < n; i++) {
      const d = dist2(points[i], latest);
      if (d < minDist[i]) minDist[i] = d;
      total += minDist[i];
    }
    let target = rand() * total;
    let chosen = n - 1;
    for (let i = 0; i < n; i++) {
      target -= minDist[i];
      if (target <= 0) {
        chosen = i;
        break;
      }
    }
    centroids.push([...points[chosen]]);
  }

  const assign = new Int32Array(n).fill(-1);
  for (let iter = 0; iter < iterations; iter++) {
    let changed = false;
    for (let i = 0; i < n; i++) {
      let best = 0;
      let bestD = Infinity;
      for (let c = 0; c < k; c++) {
        const d = dist2(points[i], centroids[c]);
        if (d < bestD) {
          bestD = d;
          best = c;
        }
      }
      if (assign[i] !== best) {
        assign[i] = best;
        changed = true;
      }
    }
    const sums = Array.from({ length: k }, () => [0, 0, 0, 0]);
    for (let i = 0; i < n; i++) {
      const s = sums[assign[i]];
      const p = points[i];
      s[0] += p[0];
      s[1] += p[1];
      s[2] += p[2];
      s[3] += 1;
    }
    for (let c = 0; c < k; c++) {
      if (sums[c][3] === 0) {
        let far = 0;
        let farD = -1;
        for (let i = 0; i < n; i++) {
          const d = dist2(points[i], centroids[assign[i]]);
          if (d > farD) {
            farD = d;
            far = i;
          }
        }
        centroids[c] = [...points[far]];
      } else {
        centroids[c] = [sums[c][0] / sums[c][3], sums[c][1] / sums[c][3], sums[c][2] / sums[c][3]];
      }
    }
    if (!changed && iter > 2) break;
  }

  for (let i = 0; i < n; i++) {
    let best = 0;
    let bestD = Infinity;
    for (let c = 0; c < k; c++) {
      const d = dist2(points[i], centroids[c]);
      if (d < bestD) {
        bestD = d;
        best = c;
      }
    }
    assign[i] = best;
  }

  const order = centroids.map((_, i) => i).sort((a, b) => luma(centroids[a]) - luma(centroids[b]));
  const remap = new Map(order.map((oldIndex, newIndex) => [oldIndex, newIndex]));
  return { palette: order.map((i) => centroids[i]), assign: Array.from(assign, (a) => remap.get(a)) };
}

/* ── Region-aware cleanup ──────────────────────────────────── */

const NEIGHBORS8 = [
  [-1, -1], [0, -1], [1, -1],
  [-1, 0], [1, 0],
  [-1, 1], [0, 1], [1, 1],
];

function neighborIndices(i, cols, rows) {
  const c = i % cols;
  const r = (i - c) / cols;
  const out = [];
  for (const [dx, dy] of NEIGHBORS8) {
    const nc = c + dx;
    const nr = r + dy;
    if (nc >= 0 && nc < cols && nr >= 0 && nr < rows) out.push(nr * cols + nc);
  }
  return out;
}

function modeLabel(indices, labels) {
  const counts = new Map();
  for (const j of indices) counts.set(labels[j], (counts.get(labels[j]) ?? 0) + 1);
  let best = -1;
  let bestCount = -1;
  for (const [label, count] of counts) {
    if (count > bestCount || (count === bestCount && label < best)) {
      best = label;
      bestCount = count;
    }
  }
  return best;
}

/**
 * Deterministic cleanup that respects facial features:
 *   Pass A (fringe snap): a boundary cell noticeably lighter than its
 *     interior neighbours takes the interior colour family (kills white halo).
 *   Pass B (lighter speck removal): an isolated cell lighter than its
 *     neighbours adopts the majority neighbour label. Dark isolated features
 *     (eye pupils, nostrils, mouth line) are never touched.
 * Returns { changedA, changedB } counts.
 */
function cleanupLabels(labels, palette, cols, rows) {
  const n = cols * rows;
  const lumaByLabel = palette.map(luma);
  const isFg = (i) => labels[i] >= 0;

  const boundary = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    if (!isFg(i)) continue;
    if (neighborIndices(i, cols, rows).some((j) => !isFg(j))) boundary[i] = 1;
  }

  // Pass A — fringe snap
  const afterA = labels.slice();
  let changedA = 0;
  for (let i = 0; i < n; i++) {
    if (!boundary[i]) continue;
    const interior = neighborIndices(i, cols, rows).filter((j) => isFg(j) && !boundary[j]);
    if (interior.length < 2) continue;
    const medLuma = median(interior.map((j) => lumaByLabel[labels[j]]));
    if (lumaByLabel[labels[i]] > medLuma + 22) {
      // Most common interior family; on tie pick the one closest to the median.
      const counts = new Map();
      for (const j of interior) counts.set(labels[j], (counts.get(labels[j]) ?? 0) + 1);
      let chosen = interior[0];
      let bestScore = -Infinity;
      for (const [label, count] of counts) {
        const score = count * 100 - Math.abs(lumaByLabel[label] - medLuma);
        if (score > bestScore) {
          bestScore = score;
          chosen = label;
        }
      }
      afterA[i] = chosen;
      changedA++;
    }
  }

  // Pass B — lighter isolated speck removal
  const afterB = afterA.slice();
  let changedB = 0;
  for (let i = 0; i < n; i++) {
    if (!isFg(i)) continue;
    const nb = neighborIndices(i, cols, rows).filter((j) => isFg(j));
    if (nb.length === 0) continue;
    if (nb.some((j) => afterA[j] === afterA[i])) continue; // not isolated
    const medLuma = median(nb.map((j) => lumaByLabel[afterA[j]]));
    if (lumaByLabel[afterA[i]] > medLuma + 8) {
      afterB[i] = modeLabel(nb, afterA);
      changedB++;
    }
  }

  return { labels: afterB, changedA, changedB };
}

/* ── Skin smoothing + source-validated feature layer ───────── */

// Clusters 5..11 are warm skin families (light to mid tones).
const SKIN_LABELS = new Set([5, 6, 7, 8, 9, 10, 11]);

/**
 * Conservative majority smoothing inside skin tones only. A skin cell snaps
 * to another skin label only when at least 5 of its 8 neighbours already
 * share that label. Dark features (hair, brows, eyes, mouth shadow) are not
 * in SKIN_LABELS, so they can never be smoothed away.
 */
function smoothSkinLabels(labels, cols, rows, passes = 2) {
  let current = labels.slice();
  let changed = 0;
  for (let pass = 0; pass < passes; pass++) {
    const next = current.slice();
    for (let i = 0; i < current.length; i++) {
      const label = current[i];
      if (!SKIN_LABELS.has(label)) continue;
      const nb = neighborIndices(i, cols, rows)
        .map((j) => current[j])
        .filter((v) => SKIN_LABELS.has(v));
      if (nb.length < 5) continue;
      const counts = new Map();
      for (const v of nb) counts.set(v, (counts.get(v) ?? 0) + 1);
      let bestLabel = label;
      let bestCount = 0;
      for (const [v, count] of counts) {
        if (count > bestCount || (count === bestCount && v < bestLabel)) {
          bestLabel = v;
          bestCount = count;
        }
      }
      if (bestLabel !== label && bestCount >= 5) {
        next[i] = bestLabel;
        changed++;
      }
    }
    current = next;
  }
  return { labels: current, changed };
}

/**
 * Selective facial-feature clarification. Every cell below is supported by
 * the measured source colour of that cell in the refined crop (luminance /
 * warmth are quoted in the comments) — nothing is invented.
 *
 * Applied after automatic quantization, smoothing and cleanup so the result
 * is deterministic and reproducible. Labels: 3 = dark warm brown,
 * 1 = dark neutral (pupils), 5 = warm dark skin shadow, 6 = muted rose.
 */
const FEATURE_LAYER = [
  // Eyebrows. Source luminance: row 21 cols 15-16 = 110-113; row 22 cols
  // 13-17 = 86-95; row 21 cols 26-29 = 88-110. Unified dark-warm tone avoids
  // slate/blue cast from neutral hair-shadow pixels.
  ['21,15', 3], ['21,16', 3],
  ['21,26', 3], ['21,27', 3], ['21,28', 3], ['21,29', 3],
  // Eyes. Darkest cells in the eye rows (L41-63): left (25,15-16), right
  // (24,27-28). 25,17 is a cool sclera-shadow pixel → warm shadow; the right
  // eye's lower shadow (25,27, L61) becomes warm lid shadow so both pupils
  // read as clean two-cell marks.
  ['25,15', 1], ['25,16', 1], ['24,27', 1], ['24,28', 1],
  ['25,17', 5], ['25,26', 3], ['25,27', 3], ['24,26', 3], ['24,29', 3],
  // Nostrils. Left nostril cells (32,19-20) already measure L104-108; mirror
  // the right nostril shade at (32,23) where the source dips to L129.
  ['32,19', 5], ['32,20', 5], ['32,23', 5],
  // Closed mouth line. Row 36 measures L93-125 versus L135-155 in rows 35/37.
  // Darkest corners (18 & 25) → cluster 3, lip edge → 5, lip body → muted rose.
  ['36,17', 5], ['36,18', 3], ['36,19', 5], ['36,20', 5],
  ['36,21', 6], ['36,22', 6], ['36,23', 6], ['36,24', 5],
  ['36,25', 3], ['36,26', 5],
];

function applyFeatureLayer(labels, cols, rows) {
  const next = labels.slice();
  let changed = 0;
  for (const [key, label] of FEATURE_LAYER) {
    const [r, c] = key.split(',').map(Number);
    const i = r * cols + c;
    if (i < 0 || i >= next.length || next[i] < 0) {
      throw new Error(`feature layer target ${key} is not a foreground cell`);
    }
    if (next[i] !== label) {
      next[i] = label;
      changed++;
    }
  }
  return { labels: next, changed };
}

/* ── Previews ──────────────────────────────────────────────── */

function renderMatrix({ cols, rows, palette, indices }, theme, { cell = 9, gap = 1, pad = 18, radius = 2 }) {
  const pitch = cell + gap;
  const matrixW = cols * cell + (cols - 1) * gap;
  const matrixH = rows * cell + (rows - 1) * gap;
  const canvas = new Canvas(matrixW + pad * 2, matrixH + pad * 2, hexToRgb(theme.canvas));
  const emptyRgb = hexToRgb(theme.portraitEmpty);
  const paletteRgb = adaptPalette(palette, theme.name).map(hexToRgb);

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const v = indices[r * cols + c];
      const rgb = v < 0 ? emptyRgb : paletteRgb[v];
      canvas.fillRoundRect(pad + c * pitch, pad + r * pitch, cell, cell, Math.min(radius, cell / 2), rgb);
    }
  }
  canvas.strokeRoundRect(pad - 1, pad - 1, matrixW + 2, matrixH + 2, Math.min(10, pad - 2), hexToRgb(theme.border), 1);
  return { png: canvas.toPng(), width: canvas.width, height: canvas.height };
}

/** Both themes side by side at actual GitHub display size (~220px matrix). */
function renderActualSizeSheet(portrait) {
  const opts = { cell: 4, gap: 1, pad: 12, radius: 1 };
  const gap = 12;
  const matrixW = portrait.cols * 4 + (portrait.cols - 1) * 1;
  const matrixH = portrait.rows * 4 + (portrait.rows - 1) * 1;
  const panelW = matrixW + opts.pad * 2;
  const panelH = matrixH + opts.pad * 2;
  const canvas = new Canvas(panelW * 2 + gap, panelH, [11, 13, 16]);
  const drawPanel = (offsetX, theme) => {
    const emptyRgb = hexToRgb(theme.portraitEmpty);
    const paletteRgb = adaptPalette(portrait.palette, theme.name).map(hexToRgb);
    canvas.fillRoundRect(offsetX, 0, panelW, panelH, 12, hexToRgb(theme.canvas));
    for (let r = 0; r < portrait.rows; r++) {
      for (let c = 0; c < portrait.cols; c++) {
        const v = portrait.indices[r * portrait.cols + c];
        const rgb = v < 0 ? emptyRgb : paletteRgb[v];
        canvas.fillRoundRect(
          offsetX + opts.pad + c * 5,
          opts.pad + r * 5,
          4,
          4,
          1,
          rgb,
        );
      }
    }
    canvas.strokeRoundRect(offsetX + opts.pad - 1, opts.pad - 1, matrixW + 2, matrixH + 2, 10, hexToRgb(theme.border), 1);
  };
  drawPanel(0, THEMES.dark);
  drawPanel(panelW + gap, THEMES.light);
  return canvas.toPng();
}

/* ── Main ──────────────────────────────────────────────────── */

function main() {
  const args = parseArgs(process.argv.slice(2));
  const samples = JSON.parse(readFileSync(resolve(ROOT, args.samples), 'utf8'));
  const { cols, rows } = samples;

  const grid = samples.pixels && samples.scale
    ? cellGridFromSubpixels(samples, args)
    : cellGridFromDirectCells(samples, args);

  const fgIndices = [];
  const points = [];
  for (let i = 0; i < grid.cells.length; i++) {
    const rgb = grid.cells[i];
    if (rgb) {
      fgIndices.push(i);
      points.push(rgb);
    }
  }

  const { palette, assign } = kmeans(points, args.k, args.seed, args.iterations);

  const labels = new Int16Array(cols * rows).fill(-1);
  fgIndices.forEach((cellIndex, k) => {
    labels[cellIndex] = assign[k];
  });

  const smoothed = smoothSkinLabels(labels, cols, rows);
  const cleaned = cleanupLabels(smoothed.labels, palette, cols, rows);
  const featured = applyFeatureLayer(cleaned.labels, cols, rows);

  // Build grid strings from final labels.
  const gridRows = Array.from({ length: rows }, () => Array(cols).fill('.'));
  const indices = new Int16Array(cols * rows).fill(-1);
  for (let i = 0; i < labels.length; i++) {
    const label = featured.labels[i];
    if (label < 0) continue;
    indices[i] = label;
    gridRows[Math.floor(i / cols)][i % cols] = INDEX_CHARS[label];
  }
  const counts = new Array(palette.length).fill(0);
  for (const v of indices) if (v >= 0) counts[v]++;

  const paletteHex = palette.map(rgbToHex);
  const portrait = {
    source: samples.source ?? '1.jpg',
    cols,
    rows,
    palette: paletteHex,
    grid: gridRows.map((row) => row.join('')),
    stats: {
      cells: cols * rows,
      portraitCells: fgIndices.length,
      backgroundCells: cols * rows - fgIndices.length,
      paletteSize: palette.length,
      clusterCounts: counts,
      cleanup: {
        skinSmoothed: smoothed.changed,
        fringeAdjusted: cleaned.changedA,
        specksRemoved: cleaned.changedB,
        featureAdjusted: featured.changed,
      },
    },
    sampling: samples.crop
      ? { crop: samples.crop, subpixelsPerCell: samples.scale ?? 1, bgLike: `min>=${args.bgMin}, spread<=${args.bgSat}`, minForeground: args.minFg }
      : { subpixelsPerCell: 1 },
    method: `photo cropped and downsampled to ${cols}x${rows} (${samples.scale ?? 1}x subpixels), white-background fringe decontaminated, deterministic k-means++ (k=${palette.length}, seed=${args.seed}), region-aware fringe/speck cleanup, conservative skin majority smoothing and a source-validated facial-feature layer`,
  };

  const outPath = resolve(ROOT, args.out);
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, `${JSON.stringify(portrait, null, 2)}\n`, 'utf8');

  // Previews
  const previewDir = resolve(ROOT, args.previewDir);
  mkdirSync(previewDir, { recursive: true });
  const renderData = { cols, rows, palette: paletteHex, indices };
  for (const themeName of ['dark', 'light']) {
    const hi = renderMatrix(renderData, THEMES[themeName], { cell: 9, gap: 1, pad: 18, radius: 2 });
    const hiFile = resolve(previewDir, `${args.previewBase}-${themeName}.png`);
    writeFileSync(hiFile, hi.png);
    console.log(`preview        → ${hiFile} (${hi.width}x${hi.height}, ${hi.png.length} bytes)`);

    if (args.actualSize) {
      const actual = renderMatrix(renderData, THEMES[themeName], { cell: 4, gap: 1, pad: 12, radius: 1 });
      const actualFile = resolve(previewDir, `actual-size-${themeName}.png`);
      writeFileSync(actualFile, actual.png);
      console.log(`actual size    → ${actualFile} (${actual.width}x${actual.height}, ${actual.png.length} bytes)`);
    }
  }
  if (args.actualSize) {
    const sheet = renderActualSizeSheet(renderData);
    const sheetFile = resolve(previewDir, 'actual-size-sheet.png');
    writeFileSync(sheetFile, sheet);
    console.log(`actual sheet   → ${sheetFile} (${sheet.length} bytes)`);
  }

  console.log(`portrait       → ${outPath}`);
  console.log(`k=${palette.length} · foreground=${fgIndices.length} · background=${cols * rows - fgIndices.length}`);
  console.log(`cleanup        · skinSmoothed=${smoothed.changed} · fringeAdjusted=${cleaned.changedA} · specksRemoved=${cleaned.changedB} · featureAdjusted=${featured.changed}`);
  console.log('palette        :', paletteHex.join(' '));
  console.log('cluster counts :', counts.join(', '));
  if (args.printGrid) {
    console.log(portrait.grid.join('\n'));
  }
}

main();
