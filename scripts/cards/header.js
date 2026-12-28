/**
 * Card 01 — Identity header (typography-first editorial dossier).
 *
 * The opening page of an engineering dossier:
 *   - gold eyebrow: ENGINEERING DOSSIER / 2026
 *   - oversized two-line serif name as the primary visual anchor
 *   - compact positioning ledger (four roles)
 *   - fine editorial rule, full conventional name, philosophy statement, meta
 *
 * No portrait, photograph, avatar, illustration or pixel-art visualization is
 * rendered. The retained data/portrait.json artifact is intentionally not used
 * by this card.
 */

import { CARD, FONTS, TRACKING } from '../lib/tokens.js';
import { cardChrome } from '../lib/chrome.js';
import { drawAnim, el, line, rect, revealGroup, text } from '../lib/svg.js';
import { renderCardDocument } from '../lib/card.js';
import { CARDS, IDENTITY } from '../config/profile.js';

const W = CARD.width;
const H = 360;
const T = 3.0;

const LEFT = CARD.pad;
const RIGHT = W - CARD.pad;

const EYEBROW = { y: 67, squareY: 58.5 };
const NAME = { x: LEFT - 1, size: 86, line1Y: 154, line2Y: 232, tracking: -0.8 };
const PANEL = { x: 544, y: 86, w: 288, h: 150, r: 10, pad: 16 };
const RULE_Y = 262;
const BOTTOM = { fullNameY: 294, metaY: 294, statement1Y: 320, statementLineGap: 17 };

function renderPositioningPanel({ t }) {
  const x = PANEL.x + PANEL.pad;
  const right = PANEL.x + PANEL.w - PANEL.pad;
  const headerY = PANEL.y + 22;
  const dividerY = PANEL.y + 30;
  const firstRowY = PANEL.y + 53;
  const rowPitch = 26;

  const rows = IDENTITY.positions
    .map((position, i) => {
      const rowY = firstRowY + i * rowPitch;
      return [
        text(x, rowY, String(i + 1).padStart(2, '0'), {
          size: 8.4,
          fill: t.accent,
          weight: 700,
          tracking: 0.6,
        }),
        text(x + 24, rowY, position.toUpperCase(), {
          size: 10.4,
          fill: t.text,
          weight: 600,
          tracking: 0.4,
        }),
      ].join('');
    })
    .join('');

  return [
    rect(PANEL.x, PANEL.y, PANEL.w, PANEL.h, {
      rx: PANEL.r,
      fill: t.surface,
      stroke: t.borderSoft,
      'stroke-width': 1,
    }),
    text(x, headerY, 'PROFESSIONAL POSITIONING', {
      size: 8.4,
      fill: t.muted,
      weight: 700,
      tracking: 1.05,
    }),
    text(right, headerY, `${String(IDENTITY.positions.length).padStart(2, '0')} ROLES`, {
      size: 8.2,
      fill: t.faint,
      weight: 600,
      tracking: 0.8,
      anchor: 'end',
    }),
    line(x, dividerY, right, dividerY, { stroke: t.hairline, 'stroke-width': 1 }),
    rows,
  ].join('');
}

function render({ themeName, t }) {
  const meta = CARDS.find((c) => c.slug === 'header');

  const eyebrow = revealGroup({
    delay: 0.1,
    fade: 0.35,
    total: T,
    rise: 2,
    children: [
      rect(LEFT, EYEBROW.squareY, 6, 6, { rx: 1.5, fill: t.accent }),
      text(LEFT + 15, EYEBROW.y, IDENTITY.eyebrow, {
        size: 10.5,
        fill: t.accent,
        weight: 600,
        tracking: TRACKING.eyebrow,
      }),
    ].join(''),
  });

  const name = IDENTITY.nameLines
    .slice(0, 2)
    .map((lineText, i) =>
      revealGroup({
        delay: 0.22 + i * 0.14,
        fade: 0.5,
        total: T,
        rise: 8,
        children: text(NAME.x, i === 0 ? NAME.line1Y : NAME.line2Y, lineText, {
          size: NAME.size,
          fill: t.text,
          family: FONTS.display,
          tracking: NAME.tracking,
        }),
      }),
    )
    .join('');

  const panel = revealGroup({
    delay: 0.52,
    fade: 0.45,
    total: T,
    rise: 5,
    children: renderPositioningPanel({ t }),
  });

  const accentRule = el(
    'line',
    {
      x1: LEFT,
      y1: RULE_Y,
      x2: LEFT + 72,
      y2: RULE_Y,
      stroke: t.accent,
      'stroke-width': 1.3,
      pathLength: 1,
      'stroke-dasharray': 1,
    },
    drawAnim({ delay: 0.62, draw: 0.5, total: T }),
  );
  const hairline = el(
    'line',
    {
      x1: LEFT + 72,
      y1: RULE_Y,
      x2: RIGHT,
      y2: RULE_Y,
      stroke: t.hairline,
      'stroke-width': 1,
      pathLength: 1,
      'stroke-dasharray': 1,
    },
    drawAnim({ delay: 0.72, draw: 0.65, total: T }),
  );

  const fullName = revealGroup({
    delay: 0.78,
    fade: 0.4,
    total: T,
    rise: 4,
    children: text(LEFT, BOTTOM.fullNameY, IDENTITY.fullName, {
      size: 21,
      fill: t.text,
      family: FONTS.display,
      tracking: 0.2,
    }),
  });

  const metaLine = revealGroup({
    delay: 0.86,
    fade: 0.4,
    total: T,
    children: text(RIGHT, BOTTOM.metaY, IDENTITY.meta, {
      size: 9.4,
      fill: t.muted,
      weight: 600,
      tracking: 1.1,
      anchor: 'end',
    }),
  });

  const statement = IDENTITY.statementLines
    .map((lineText, i) =>
      revealGroup({
        delay: 0.94 + i * 0.1,
        fade: 0.4,
        total: T,
        rise: 3,
        children: text(LEFT, BOTTOM.statement1Y + i * BOTTOM.statementLineGap, lineText, {
          size: 12.2,
          fill: t.textSoft,
        }),
      }),
    )
    .join('');

  const body = [
    cardChrome({ t, index: '01', label: 'IDENTITY', right: 'PROFILE / 2026' }),
    eyebrow,
    name,
    panel,
    accentRule,
    hairline,
    fullName,
    metaLine,
    statement,
  ].join('');

  return renderCardDocument({
    slug: 'header',
    width: W,
    height: H,
    themeName,
    title: `Identity — ${IDENTITY.fullName} (typography-first editorial dossier, ${themeName})`,
    desc: meta.alt,
    body,
  });
}

export const headerCard = { slug: 'header', width: W, height: H, render };
