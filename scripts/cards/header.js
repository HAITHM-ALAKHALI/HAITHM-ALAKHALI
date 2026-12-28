/**
 * Card 01 — Identity header.
 *
 * Left: the approved 44x52 pixel portrait rendered as contribution squares
 *       (static; palette adapted for the theme via lib/portrait.js).
 * Right: pixel-font name "HAITHM / AL-AKHALI" drawn from contribution squares
 *        that sweep in left-to-right, then full name, headline, statement, meta.
 *
 * The approved data/portrait.json is used unchanged.
 */

import { CARD, FONTS, TRACKING } from '../lib/tokens.js';
import { cardChrome } from '../lib/chrome.js';
import { fadeInAnim, group, num, rect, revealGroup, text } from '../lib/svg.js';
import { renderCardDocument } from '../lib/card.js';
import { layoutPixelText } from '../lib/pixel-font.js';
import { adaptPalette } from '../lib/portrait.js';
import { CARDS, IDENTITY } from '../config/profile.js';

const W = CARD.width;
const H = 352;
const T = 3.0;

const PANEL = { x: 28, y: 52, w: 239, h: 279, r: 10 };
const MATRIX = { x: PANEL.x + 10, y: PANEL.y + 10, cell: 4, gap: 1, pitch: 5 };

const COL_X = 298;
const NAME = { cell: 5, gap: 2, pitch: 7, top: 80, lineGap: 10, bandCols: 4 };

function renderPortrait({ t, themeName, portrait }) {
  const colors = adaptPalette(portrait.palette, themeName);
  const { x, y, cell, gap, pitch } = MATRIX;
  const width = portrait.cols * pitch - gap;
  const height = portrait.rows * pitch - gap;

  const pattern = [
    `<pattern id="portraitEmpty" width="${pitch}" height="${pitch}" patternUnits="userSpaceOnUse">`,
    `<rect width="${cell}" height="${cell}" rx="1" fill="${t.portraitEmpty}"/>`,
    '</pattern>',
  ].join('');

  const buckets = Array.from({ length: portrait.palette.length }, () => []);
  for (let r = 0; r < portrait.rows; r++) {
    for (let c = 0; c < portrait.cols; c++) {
      const v = portrait.cells[r * portrait.cols + c];
      if (v >= 0) buckets[v].push([c, r]);
    }
  }

  const layer = buckets
    .map((cells, i) => {
      if (cells.length === 0) return '';
      const uses = cells
        .map(([c, r]) => `<use href="#portraitSq" x="${x + c * pitch}" y="${y + r * pitch}"/>`)
        .join('');
      return group({ fill: colors[i] }, uses);
    })
    .join('');

  return {
    defs: `${pattern}<rect id="portraitSq" width="${cell}" height="${cell}" rx="1"/>`,
    svg: [
      rect(PANEL.x, PANEL.y, PANEL.w, PANEL.h, {
        rx: PANEL.r,
        fill: t.surface,
        stroke: t.borderSoft,
        'stroke-width': 1,
      }),
      rect(x, y, width, height, { fill: 'url(#portraitEmpty)' }),
      layer,
    ].join(''),
  };
}

function renderNameSquares(t) {
  const line1 = layoutPixelText(IDENTITY.nameLines[0]);
  const line2 = layoutPixelText(IDENTITY.nameLines[1]);
  const line1Y = NAME.top;
  const line2Y = line1Y + 7 * NAME.pitch + NAME.lineGap;

  const bands = new Map();
  const addLine = (layout, yBase) => {
    for (const [col, row] of layout.cells) {
      const band = Math.floor(col / NAME.bandCols);
      if (!bands.has(band)) bands.set(band, []);
      bands.get(band).push(
        `<use href="#nameSq" x="${COL_X + col * NAME.pitch}" y="${yBase + row * NAME.pitch}"/>`,
      );
    }
  };
  addLine(line1, line1Y);
  addLine(line2, line2Y);

  return [...bands.keys()]
    .sort((a, b) => a - b)
    .map((band) => {
      const delay = 0.65 + band * 0.08;
      return group(
        { fill: t.text },
        `${fadeInAnim({ delay, fade: 0.34, total: T })}${bands.get(band).join('')}`,
      );
    })
    .join('');
}

function render({ themeName, t, data }) {
  const meta = CARDS.find((c) => c.slug === 'header');
  const portrait = data.portrait;
  const p = renderPortrait({ t, themeName, portrait });
  const nameDefs = `<rect id="nameSq" width="${NAME.cell}" height="${NAME.cell}" rx="1.2"/>`;

  const panelBody = p.svg;
  const nameSquares = renderNameSquares(t);

  const eyebrow = revealGroup({
    delay: 0.12,
    fade: 0.4,
    total: T,
    children: [
      rect(COL_X, 57.5, 6, 6, { rx: 1.5, fill: t.accent }),
      text(COL_X + 15, 66, IDENTITY.eyebrow, {
        size: 10.5,
        fill: t.accent,
        weight: 600,
        tracking: TRACKING.eyebrow,
      }),
    ].join(''),
  });

  const fullName = revealGroup({
    delay: 1.8,
    fade: 0.45,
    total: T,
    rise: 4,
    children: text(COL_X, 210, IDENTITY.fullName, {
      size: 18.5,
      fill: t.text,
      family: FONTS.display,
      tracking: 0.2,
    }),
  });

  const headline = IDENTITY.headlineLines
    .map((line, i) =>
      revealGroup({
        delay: 1.95 + i * 0.1,
        fade: 0.4,
        total: T,
        rise: 4,
        children: text(COL_X, 234 + i * 18, line, {
          size: 10.6,
          fill: t.accent,
          weight: 600,
          tracking: 1.25,
        }),
      }),
    )
    .join('');

  const statement = IDENTITY.statementLines
    .map((line, i) =>
      revealGroup({
        delay: 2.2 + i * 0.1,
        fade: 0.4,
        total: T,
        rise: 3,
        children: text(COL_X, 276 + i * 17, line, {
          size: 12.1,
          fill: t.textSoft,
        }),
      }),
    )
    .join('');

  const metaLine = revealGroup({
    delay: 2.45,
    fade: 0.4,
    total: T,
    children: text(COL_X, 319, IDENTITY.meta, {
      size: 9.2,
      fill: t.faint,
      weight: 600,
      tracking: 1.2,
    }),
  });

  // Full-name composition for screen readers is carried by title/desc;
  // the pixel wordmark spells HAITHM / AL-AKHALI.
  const body = [
    cardChrome({ t, index: '01', label: 'IDENTITY', right: 'PIXEL GRID 44×52 · 12 COLORS' }),
    panelBody,
    eyebrow,
    group({ fill: t.text }, nameSquares),
    fullName,
    headline,
    statement,
    metaLine,
  ].join('');

  return renderCardDocument({
    slug: 'header',
    width: W,
    height: H,
    themeName,
    title: `Identity — ${IDENTITY.fullName} (pixel portrait and square wordmark, ${themeName})`,
    desc: meta.alt,
    extraDefs: p.defs + nameDefs,
    body,
  });
}

export const headerCard = { slug: 'header', width: W, height: H, render };
