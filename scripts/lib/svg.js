/**
 * svg.js — dependency-free SVG + SMIL primitives.
 *
 * Animation contract (important for GitHub reliability):
 *   Every animated element is rendered in its FINAL, visible state in markup.
 *   SMIL animations start at t=0 with `fill="freeze"` and hold the hidden
 *   state until their stagger delay via keyTimes. Browsers with SMIL support
 *   therefore play the reveal; any renderer without SMIL simply shows the
 *   complete static composition. No animation is required to make a card legible.
 */

import { FONTS } from './tokens.js';

const XML_ESCAPES = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&apos;',
};

/** Escape text content or attribute values for XML. */
export function esc(value) {
  return String(value).replace(/[&<>"']/g, (ch) => XML_ESCAPES[ch]);
}

/** Compact number formatting for coordinates and timings. */
export function num(value, digits = 2) {
  return Number(Number(value).toFixed(digits)).toString();
}

function attrString(attrs = {}) {
  return Object.entries(attrs)
    .filter(([, v]) => v !== undefined && v !== null && v !== false)
    .map(([k, v]) => ` ${k}="${esc(v)}"`)
    .join('');
}

/** Generic element builder. */
export function el(tag, attrs = {}, children = '') {
  const open = `<${tag}${attrString(attrs)}`;
  return children ? `${open}>${children}</${tag}>` : `${open}/>`;
}

export function rect(x, y, w, h, attrs = {}) {
  return el('rect', { x, y, width: w, height: h, ...attrs });
}

export function circle(cx, cy, r, attrs = {}) {
  return el('circle', { cx, cy, r, ...attrs });
}

export function line(x1, y1, x2, y2, attrs = {}) {
  return el('line', { x1, y1, x2, y2, ...attrs });
}

export function path(d, attrs = {}) {
  return el('path', { d, ...attrs });
}

export function group(attrs = {}, children = '') {
  return el('g', attrs, children);
}

/**
 * Text element with the project's typography defaults.
 * `opts.raw` allows pre-built <tspan> children.
 */
export function text(x, y, content, opts = {}) {
  const {
    size = 12,
    fill = '#000',
    family = FONTS.mono,
    weight,
    tracking,
    anchor,
    opacity,
    attrs = {},
    raw = false,
  } = opts;
  return el(
    'text',
    {
      x,
      y,
      'font-family': family,
      'font-size': size,
      fill,
      'font-weight': weight,
      'letter-spacing': tracking,
      'text-anchor': anchor,
      opacity,
      ...attrs,
    },
    raw ? content : esc(content),
  );
}

/**
 * Full SVG document. `title`/`desc` provide the accessible name and
 * description when the SVG is loaded as an image.
 */
export function svgDocument({ width, height, title, desc, defs = '', body }) {
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${esc(title)}">`,
    `<title>${esc(title)}</title>`,
    `<desc>${esc(desc)}</desc>`,
    defs ? `<defs>${defs}</defs>` : '',
    body,
    '</svg>',
    '',
  ].join('');
}

/* ──────────────────────────────────────────────────────────────
   Card frame (canvas + rounded border + clip path)
   ────────────────────────────────────────────────────────────── */

export function cardFrame({ t, width, height, radius = 14, extraDefs = '', body }) {
  const clipId = 'cardClip';
  const defs = [
    `<clipPath id="${clipId}"><rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="${radius}"/></clipPath>`,
    extraDefs,
  ].join('');
  const frame = [
    rect(0.5, 0.5, width - 1, height - 1, { rx: radius, fill: t.canvas }),
    group({ 'clip-path': `url(#${clipId})` }, body),
    rect(0.5, 0.5, width - 1, height - 1, {
      rx: radius,
      fill: 'none',
      stroke: t.border,
      'stroke-width': 1,
    }),
  ].join('');
  return { defs, body: frame };
}

/* ──────────────────────────────────────────────────────────────
   SMIL timeline helpers
   ────────────────────────────────────────────────────────────── */

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function window_(delay, duration, total) {
  const t1 = clamp(delay / total, 0, 0.999);
  const t2 = clamp((delay + duration) / total, t1, 0.9999);
  return { t1, t2 };
}

/**
 * Fade an element from opacity 0 to 1 at `delay` seconds inside a `total`
 * second timeline. Rendered base opacity must stay at its final value.
 */
export function fadeInAnim({ delay = 0, fade = 0.45, total = 3 }) {
  const { t1, t2 } = window_(delay, fade, total);
  const dur = `${num(total, 2)}s`;
  if (t1 <= 0.0001) {
    return `<animate attributeName="opacity" values="0;1;1" keyTimes="0;${num(t2, 4)};1" dur="${dur}" begin="0s" fill="freeze"/>`;
  }
  return `<animate attributeName="opacity" values="0;0;1;1" keyTimes="0;${num(t1, 4)};${num(t2, 4)};1" dur="${dur}" begin="0s" fill="freeze"/>`;
}

/** Translate an element into place from `rise` pixels below (same contract). */
export function riseInAnim({ delay = 0, fade = 0.45, total = 3, rise = 6 }) {
  const { t1, t2 } = window_(delay, fade, total);
  const dur = `${num(total, 2)}s`;
  if (t1 <= 0.0001) {
    return `<animateTransform attributeName="transform" type="translate" values="0 ${num(rise)};0 0;0 0" keyTimes="0;${num(t2, 4)};1" dur="${dur}" begin="0s" fill="freeze"/>`;
  }
  return `<animateTransform attributeName="transform" type="translate" values="0 ${num(rise)};0 ${num(rise)};0 0;0 0" keyTimes="0;${num(t1, 4)};${num(t2, 4)};1" dur="${dur}" begin="0s" fill="freeze"/>`;
}

/**
 * Draw a stroked path/line progressively. The element must carry
 * `pathLength="1" stroke-dasharray="1"` so the dash-offset is normalized.
 */
export function drawAnim({ delay = 0, draw = 1, total = 3 }) {
  const { t1, t2 } = window_(delay, draw, total);
  const dur = `${num(total, 2)}s`;
  if (t1 <= 0.0001) {
    return `<animate attributeName="stroke-dashoffset" values="1;0;0" keyTimes="0;${num(t2, 4)};1" dur="${dur}" begin="0s" fill="freeze"/>`;
  }
  return `<animate attributeName="stroke-dashoffset" values="1;1;0;0" keyTimes="0;${num(t1, 4)};${num(t2, 4)};1" dur="${dur}" begin="0s" fill="freeze"/>`;
}

/**
 * A <g> that fades (and optionally rises) into place while keeping its
 * final state as the non-animated fallback.
 */
export function revealGroup({ delay = 0, fade = 0.45, total = 3, rise = 0, attrs = {}, children = '' }) {
  const anims = [fadeInAnim({ delay, fade, total })];
  if (rise) anims.push(riseInAnim({ delay, fade, total, rise }));
  return group(attrs, `${anims.join('')}${children}`);
}

/* ──────────────────────────────────────────────────────────────
   Square-mosaic helpers
   ────────────────────────────────────────────────────────────── */

/** A single axis-aligned square as path data (used for dense mosaics). */
export function cellPath(x, y, size) {
  const s = num(size, 2);
  return `M${num(x, 2)} ${num(y, 2)}h${s}v${s}h-${s}z`;
}

/**
 * Merge an array of grid coordinates into one crisp path per color.
 * `cells` = [{ col, row, color? }] — only the `color` groups are needed here,
 * the caller partitions cells per color.
 */
export function mergedCells(cells, { x, y, size, pitch }) {
  return cells
    .map(([col, row]) => cellPath(x + col * pitch, y + row * pitch, size))
    .join('');
}

/** Standard card-wide hairline. */
export function hairline(t, x1, x2, y) {
  return line(x1, y, x2, y, { stroke: t.hairline, 'stroke-width': 1 });
}
