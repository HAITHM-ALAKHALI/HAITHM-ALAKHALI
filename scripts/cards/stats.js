/**
 * Card 04 — GitHub statistics.
 *
 * Authentic public data only (data/github-stats.json + data/contributions.json).
 *   Left  : lifetime public contributions as a mosaic where 1 square = 1
 *           contribution, coloured by the day's GitHub contribution level.
 *   Right : six metric tiles; each lit square = 1 unit, hollow square = zero.
 *           Any unavailable metric renders as "—" (never fabricated).
 */

import { CARD } from '../lib/tokens.js';
import { cardChrome } from '../lib/chrome.js';
import { fadeInAnim, group, rect, revealGroup, text } from '../lib/svg.js';
import { renderCardDocument } from '../lib/card.js';
import { CARDS, STATS } from '../config/profile.js';

const W = CARD.width;
const T = 2.4;

const LEFT = { x: 28, y: 62, w: 400 };
const MOSAIC = { x: LEFT.x + 16, y: LEFT.y + 108, cell: 6, gap: 2, pitch: 8, cols: 46 };
const TILE = { x0: 446, y0: 62, w: 188, h: 64, gapX: 10, gapY: 10 };

function contributionLevels(contributions) {
  const levels = [];
  for (const [, count, level] of contributions.days ?? []) {
    const lvl = Math.max(1, Math.min(4, Number(level) || 1));
    for (let i = 0; i < Number(count); i++) levels.push(lvl);
  }
  return levels;
}

function formatValue(value) {
  return value === null || value === undefined || Number.isNaN(Number(value)) ? '—' : String(value);
}

function metricValue(stats, metric) {
  switch (metric.field) {
    case 'repositories':
      return stats.profile?.public_repos ?? stats.repositories?.public_count ?? null;
    case 'stars':
      return stats.repositories?.stars_received ?? null;
    case 'followers':
      return stats.profile?.followers ?? null;
    case 'following':
      return stats.profile?.following ?? null;
    case 'pull_requests':
      return stats.pull_requests?.authored_total ?? null;
    case 'issues':
      return stats.issues?.authored_total ?? null;
    default:
      return null;
  }
}

function renderTile({ t, metric, value, index }) {
  const col = index % 2;
  const row = Math.floor(index / 2);
  const x = TILE.x0 + col * (TILE.w + TILE.gapX);
  const y = TILE.y0 + row * (TILE.h + TILE.gapY);
  const display = formatValue(value);
  const numeric = typeof value === 'number' && Number.isFinite(value) ? value : null;

  const sq = 8;
  const gap = 3;
  const pitch = sq + gap;
  const maxSquares = Math.floor((TILE.w - 24 + gap) / pitch);
  let squares = '';

  if (numeric === null) {
    squares = rect(x + 12, y + 39, sq, sq, {
      rx: 1.8,
      fill: 'none',
      stroke: t.border,
      'stroke-width': 1.2,
      'stroke-dasharray': '2 2',
    });
  } else if (numeric <= 0) {
    squares = rect(x + 12, y + 39, sq, sq, {
      rx: 1.8,
      fill: 'none',
      stroke: t.border,
      'stroke-width': 1.2,
    });
  } else {
    const n = Math.min(numeric, maxSquares);
    for (let i = 0; i < n; i++) {
      squares += rect(x + 12 + i * pitch, y + 39, sq, sq, { rx: 1.8, fill: t.accent });
    }
  }

  const body = [
    rect(x, y, TILE.w, TILE.h, {
      rx: 10,
      fill: t.surface,
      stroke: t.borderSoft,
      'stroke-width': 1,
    }),
    text(x + 12, y + 19, metric.label, {
      size: 8.6,
      fill: t.muted,
      weight: 600,
      tracking: 1.05,
    }),
    text(x + TILE.w - 12, y + 23.5, display, {
      size: 23,
      fill: t.text,
      weight: 700,
      anchor: 'end',
    }),
    squares,
  ].join('');

  return revealGroup({
    delay: 0.22 + index * 0.075,
    fade: 0.32,
    total: T,
    rise: 5,
    children: body,
  });
}

function renderMosaic({ t, levels, rows, cols }) {
  const total = levels.length;
  let svg = '';
  for (let row = 0; row < rows; row++) {
    const empties = [];
    const byLevel = new Map();
    for (let col = 0; col < cols; col++) {
      const i = row * cols + col;
      const x = MOSAIC.x + col * MOSAIC.pitch;
      const y = MOSAIC.y + row * MOSAIC.pitch;
      if (i >= total) {
        empties.push(
          rect(x, y, MOSAIC.cell, MOSAIC.cell, { rx: 1.3, fill: t.squareEmpty }),
        );
      } else {
        const lvl = levels[i];
        if (!byLevel.has(lvl)) byLevel.set(lvl, []);
        byLevel.get(lvl).push(`<use href="#statSq" x="${x}" y="${y}"/>`);
      }
    }
    let children = '';
    if (empties.length) children += group({ fill: t.squareEmpty }, empties.join(''));
    for (const [lvl, uses] of [...byLevel.entries()].sort((a, b) => a[0] - b[0])) {
      children += group({ fill: t.contrib[lvl] }, uses.join(''));
    }
    svg += group({}, `${fadeInAnim({ delay: 0.5 + row * 0.07, fade: 0.3, total: T })}${children}`);
  }
  return svg;
}

function render({ themeName, t, data }) {
  const meta = CARDS.find((c) => c.slug === 'stats');
  const { stats, contributions } = data;

  const levels = contributionLevels(contributions);
  const total = contributions.lifetime_total ?? levels.length;
  const cols = MOSAIC.cols;
  const rows = Math.max(1, Math.ceil(Math.max(total, 1) / cols));
  const gridHeight = rows * MOSAIC.pitch - MOSAIC.gap;
  const gridBottom = MOSAIC.y + gridHeight;

  // Right grid: 2 columns × 3 rows.
  const tileRows = Math.ceil(STATS.metrics.length / 2);
  const rightBottom = TILE.y0 + tileRows * TILE.h + (tileRows - 1) * TILE.gapY;

  const panelBottom = Math.max(rightBottom, gridBottom + 14);
  const panelHeight = panelBottom - LEFT.y;

  const yearsDesc = [...(contributions.years ?? [])].reverse();
  const breakdown = yearsDesc.map((y) => `${y.year} — ${y.total}`).join('   ·   ');

  const panelBody = revealGroup({
    delay: 0.08,
    fade: 0.38,
    total: T,
    rise: 4,
    children: [
      rect(LEFT.x, LEFT.y, LEFT.w, panelHeight, {
        rx: 10,
        fill: t.surface,
        stroke: t.borderSoft,
        'stroke-width': 1,
      }),
      rect(LEFT.x + 16, LEFT.y + 18, 8, 8, { rx: 2, fill: t.contrib[3] }),
      text(LEFT.x + 30, LEFT.y + 26, STATS.labelContributions, {
        size: 9,
        fill: t.muted,
        weight: 600,
        tracking: 1.05,
      }),
      text(LEFT.x + 16, LEFT.y + 68, String(total), {
        size: 40,
        fill: t.text,
        weight: 700,
      }),
      text(LEFT.x + 16, LEFT.y + 92, breakdown, {
        size: 10.2,
        fill: t.textSoft,
        weight: 500,
      }),
    ].join(''),
  });

  const mosaic = renderMosaic({ t, levels, rows, cols });

  const tiles = STATS.metrics
    .map((metric, i) =>
      renderTile({ t, metric, value: metricValue(stats, metric), index: i }),
    )
    .join('');

  const unavailable = STATS.metrics.some((m) => metricValue(stats, m) === null);
  const note = `${STATS.note}${unavailable ? ' · — = NOT AVAILABLE FROM CURRENT SNAPSHOT' : ''}`;
  const footnoteY = panelBottom + 24;
  const height = footnoteY + 16;

  const footnote = revealGroup({
    delay: 0.9,
    fade: 0.4,
    total: T,
    children: text(CARD.pad, footnoteY, note, {
      size: 8.8,
      fill: t.faint,
      tracking: 0.7,
      weight: 500,
    }),
  });

  const body = [
    cardChrome({
      t,
      index: '04',
      label: 'GITHUB STATISTICS',
      right: `PUBLIC DATA · AS OF ${contributions.as_of}`,
    }),
    panelBody,
    mosaic,
    tiles,
    footnote,
  ].join('');

  return renderCardDocument({
    slug: 'stats',
    width: W,
    height,
    themeName,
    title: `GitHub statistics ledger — authentic public data as of ${contributions.as_of} (${themeName})`,
    desc: meta.alt,
    extraDefs: `<rect id="statSq" width="${MOSAIC.cell}" height="${MOSAIC.cell}" rx="1.3"/>`,
    body,
  });
}

export const statsCard = {
  slug: 'stats',
  width: W,
  height: 314,
  render,
};
