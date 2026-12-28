/**
 * Card 09 — Professional links.
 *
 * Six verified destinations from the portfolio source:
 * GitHub, LinkedIn, Portfolio, ORCID, Kaggle, Email.
 * Visual tiles only: SVG images cannot be clicked on GitHub, so the README
 * (added in Phase 2.5) carries the matching clickable HTML anchor row.
 */

import { CARD } from '../lib/tokens.js';
import { cardChrome } from '../lib/chrome.js';
import { circle, group, num, path, rect, revealGroup, text } from '../lib/svg.js';
import { renderCardDocument } from '../lib/card.js';
import { LOGOS } from '../lib/logos.js';
import { CARDS, LINKS } from '../config/profile.js';

const W = CARD.width;
const H = 270;
const T = 2.2;

const GRID = { x0: 28, y0: 62, w: 260, h: 78, gapX: 12, gapY: 12, cols: 3 };

function iconSvg(icon, chipX, chipY) {
  const size = 16;
  const gx = chipX + 7;
  const gy = chipY + 7;
  if (LOGOS[icon]) {
    const logo = LOGOS[icon];
    return `<g transform="translate(${gx} ${gy}) scale(${num(size / 24, 4)})" fill="${logo.hex}"><path d="${logo.path}"/></g>`;
  }
  const g = (children) =>
    group({ transform: `translate(${gx} ${gy}) scale(${num(size / 24, 4)})` }, children);

  switch (icon) {
    case 'globe':
      return g(
        [
          circle(12, 12, 8.4, { fill: 'none', stroke: '#8BBCE0', 'stroke-width': 1.9 }),
          path('M12 3.6C8.4 7.6 8.4 16.4 12 20.4M12 3.6C15.6 7.6 15.6 16.4 12 20.4M3.6 12h16.8', {
            fill: 'none',
            stroke: '#8BBCE0',
            'stroke-width': 1.6,
          }),
        ].join(''),
      );
    case 'mail':
      return g(
        [
          rect(3.4, 5.6, 17.2, 12.8, {
            rx: 2.4,
            fill: 'none',
            stroke: '#C4A858',
            'stroke-width': 1.9,
          }),
          path('M4.6 7.4 12 13.2l7.4-5.8', {
            fill: 'none',
            stroke: '#C4A858',
            'stroke-width': 1.9,
            'stroke-linecap': 'round',
            'stroke-linejoin': 'round',
          }),
        ].join(''),
      );
    default:
      return '';
  }
}

function renderTile({ t, link, index }) {
  const col = index % GRID.cols;
  const row = Math.floor(index / GRID.cols);
  const x = GRID.x0 + col * (GRID.w + GRID.gapX);
  const y = GRID.y0 + row * (GRID.h + GRID.gapY);
  const chipX = x + 14;
  const chipY = y + 13;

  const body = [
    rect(x, y, GRID.w, GRID.h, {
      rx: 10,
      fill: t.surface,
      stroke: t.borderSoft,
      'stroke-width': 1,
    }),
    rect(chipX, chipY, 30, 30, {
      rx: 8,
      fill: '#0D1117',
      stroke: '#27303C',
      'stroke-width': 1,
    }),
    iconSvg(link.icon, chipX, chipY),
    text(x + 54, y + 31, link.label, {
      size: 8.9,
      fill: t.accent,
      weight: 700,
      tracking: 1.2,
    }),
    text(x + GRID.w - 14, y + 31, '↗', {
      size: 11,
      fill: t.faint,
      anchor: 'end',
    }),
    text(x + 14, y + 62, link.display, {
      size: 11.2,
      fill: t.text,
      weight: 600,
      tracking: 0.15,
    }),
  ].join('');

  return revealGroup({
    delay: 0.15 + index * 0.09,
    fade: 0.35,
    total: T,
    rise: 5,
    children: body,
  });
}

function render({ themeName, t }) {
  const meta = CARDS.find((c) => c.slug === 'links');
  const tiles = LINKS.map((link, i) => renderTile({ t, link, index: i })).join('');

  const footnote = revealGroup({
    delay: 0.78,
    fade: 0.35,
    total: T,
    children: text(CARD.pad, 252, 'VERIFIED FROM THE PORTFOLIO SOURCE · EXACT PUBLIC DESTINATIONS', {
      size: 8.6,
      fill: t.faint,
      weight: 500,
      tracking: 0.7,
    }),
  });

  const body = [
    cardChrome({ t, index: '09', label: 'PROFESSIONAL LINKS', right: 'SIX VERIFIED DESTINATIONS' }),
    tiles,
    footnote,
  ].join('');

  return renderCardDocument({
    slug: 'links',
    width: W,
    height: H,
    themeName,
    title: `Professional links — GitHub, LinkedIn, Portfolio, ORCID, Kaggle, Email (${themeName})`,
    desc: meta.alt,
    body,
  });
}

export const linksCard = { slug: 'links', width: W, height: H, render };
