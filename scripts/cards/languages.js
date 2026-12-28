/**
 * Card 05 — Programming languages, 100 squares = 100%.
 *
 * GitHub language bytes (data/languages.json) are grouped per config
 * LANGUAGE_GROUPS, normalized with largest-remainder rounding so the integer
 * percentages sum to exactly 100, and drawn as a 10x10 contribution-square
 * grid. The card states plainly that bytes measure code volume, not time or
 * proficiency.
 */

import { CARD, LANGUAGE_COLORS } from '../lib/tokens.js';
import { cardChrome } from '../lib/chrome.js';
import { fadeInAnim, line, rect, revealGroup, text } from '../lib/svg.js';
import { renderCardDocument } from '../lib/card.js';
import { computeLanguageDistribution } from '../lib/languages.js';
import { CARDS, LANGUAGES, LANGUAGE_GROUPS } from '../config/profile.js';

const W = CARD.width;
const H = 372;
const T = 2.2;

const GRID = { x: 28, y: 64, cell: 17, gap: 6, pitch: 23, cols: 10 };
const LEGEND = { swatchX: 280, labelX: 300, pctX: 706, rawX: 832, top: 78, pitch: 30 };

function rawLabel(rawPct) {
  return rawPct < 1 ? `${rawPct.toFixed(2)}%` : `${rawPct.toFixed(1)}%`;
}

function colorFor(row) {
  return LANGUAGE_COLORS[row.colorKey] ?? '#8B949E';
}

function render({ themeName, t, data }) {
  const meta = CARDS.find((c) => c.slug === 'languages');
  const dist = computeLanguageDistribution(data.languages.totals ?? {}, LANGUAGE_GROUPS);

  // Expand squares in legend order (row-major grid order).
  const squareColors = [];
  for (const row of dist.rows) {
    const color = colorFor(row);
    for (let i = 0; i < row.squares; i++) squareColors.push(color);
  }
  if (squareColors.length !== 100) {
    throw new Error(`Language distribution must fill exactly 100 squares (got ${squareColors.length})`);
  }

  // Grid rows (10 bands of 10 squares).
  let gridSvg = '';
  for (let r = 0; r < 10; r++) {
    let cells = '';
    for (let c = 0; c < 10; c++) {
      const color = squareColors[r * 10 + c];
      cells += rect(GRID.x + c * GRID.pitch, GRID.y + r * GRID.pitch, GRID.cell, GRID.cell, {
        rx: 4,
        fill: color,
      });
    }
    gridSvg += `<g>${fadeInAnim({ delay: 0.15 + r * 0.07, fade: 0.28, total: T })}${cells}</g>`;
  }

  // Legend header.
  const legendHeader = [
    text(LEGEND.labelX, 64, 'LANGUAGE', {
      size: 8.6,
      fill: t.faint,
      weight: 600,
      tracking: 1.1,
    }),
    text(LEGEND.pctX, 64, 'DISPLAY', {
      size: 8.6,
      fill: t.faint,
      weight: 600,
      tracking: 1.1,
      anchor: 'end',
    }),
    text(LEGEND.rawX, 64, 'BYTES', {
      size: 8.6,
      fill: t.faint,
      weight: 600,
      tracking: 1.1,
      anchor: 'end',
    }),
  ].join('');

  const htmlRow = dist.rows.find((r) => r.squares === 0 && r.bytes > 0);
  const htmlRawText = htmlRow ? `${htmlRow.rawPct.toFixed(2)}%` : '';

  const legendRows = dist.rows
    .map((row, i) => {
      const top = LEGEND.top + i * LEGEND.pitch;
      const baseline = top + 13;
      const color = colorFor(row);
      const note =
        row.note || (row.squares === 0 && row.bytes > 0 ? 'rounds below one square' : '');
      const labelWidth = Math.ceil(row.label.length * 12 * 0.61);
      const display = row.squares > 0 ? `${row.squares}%` : '0%';

      const body = [
        rect(LEGEND.swatchX, top + 2, 12, 12, {
          rx: 2.5,
          fill: row.squares > 0 ? color : 'none',
          stroke: row.squares > 0 ? undefined : color,
          'stroke-width': row.squares > 0 ? undefined : 1.5,
        }),
        text(LEGEND.labelX, baseline, row.label, {
          size: 12,
          fill: t.text,
          weight: 600,
        }),
        note
          ? text(LEGEND.labelX + labelWidth + 9, baseline, note, {
              size: 9.2,
              fill: t.muted,
            })
          : '',
        text(LEGEND.pctX, baseline, display, {
          size: 12,
          fill: row.squares > 0 ? t.text : t.muted,
          weight: 700,
          anchor: 'end',
        }),
        text(LEGEND.rawX, baseline, rawLabel(row.rawPct), {
          size: 9.8,
          fill: t.muted,
          anchor: 'end',
        }),
      ].join('');

      return revealGroup({
        delay: 0.35 + i * 0.07,
        fade: 0.35,
        total: T,
        rise: 3,
        children: body,
      });
    })
    .join('');

  // Methodology notes.
  const grouping = LANGUAGE_GROUPS.filter((g) => g.members.length > 1)
    .map((g) => `${g.members.slice(1).join('/').toUpperCase()} → ${g.label.toUpperCase()}`)
    .join(' · ');

  const repoWithData = data.languages.repos_with_language_data?.length ?? 0;
  const repoTotal = data.languages.public_repositories ?? 0;

  const notes = [
    `${LANGUAGES.methodNote} · LARGEST-REMAINDER ROUNDING OF GITHUB LANGUAGE BYTES.`,
    `GROUPING: ${grouping} · HTML (${htmlRawText} OF BYTES) ROUNDS BELOW ONE SQUARE.`,
    `SOURCE: GITHUB LANGUAGES API · ${repoWithData} OF ${repoTotal} PUBLIC REPOSITORIES RETURN CODE BYTES — CODE VOLUME, NOT DEVELOPMENT TIME OR PROFICIENCY.`,
  ];

  const notesSvg = [
    line(CARD.pad, 306, W - CARD.pad, 306, { stroke: t.hairline, 'stroke-width': 1 }),
    ...notes.map((n, i) =>
      text(CARD.pad, 324 + i * 15, n, {
        size: 9,
        fill: t.muted,
        tracking: 0.3,
        weight: 500,
      }),
    ),
  ].join('');

  const body = [
    cardChrome({ t, index: '05', label: 'PROGRAMMING LANGUAGES', right: LANGUAGES.meta }),
    legendHeader,
    gridSvg,
    legendRows,
    revealGroup({ delay: 0.95, fade: 0.4, total: T, children: notesSvg }),
  ].join('');

  return renderCardDocument({
    slug: 'languages',
    width: W,
    height: H,
    themeName,
    title: `Programming languages — 100-square byte distribution (${themeName})`,
    desc: meta.alt,
    body,
  });
}

export const languagesCard = { slug: 'languages', width: W, height: H, render };
