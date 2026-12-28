/**
 * Card 03 — Technical stack.
 *
 * Seven domains × verified technologies = 29 tiles. Each tile carries a local
 * brand mark (Simple Icons path, CC0) on the same dark logo chip in both
 * themes, plus a small set of geometric glyphs for concepts without a brand
 * mark (Power BI, Power Query, DAX, RBF-SVM). Tiles rise into place in a
 * calm, row-ordered stagger.
 */

import { CARD } from '../lib/tokens.js';
import { cardChrome } from '../lib/chrome.js';
import { circle, el, group, num, rect, revealGroup, text } from '../lib/svg.js';
import { renderCardDocument } from '../lib/card.js';
import { LOGOS } from '../lib/logos.js';
import { CARDS, STACK } from '../config/profile.js';

const W = CARD.width;
const T = 2.4;

const TILES_X = 208;
const TILE_H = 30;
const TILE_GAP = 8;
const ROW_GAP = 14;
const CONTENT_TOP = 62;
const RIGHT = W - CARD.pad;

function tileWidth(name) {
  return 8 + 20 + 7 + Math.ceil(name.length * 6.42) + 10;
}

function glyphSvg(item, chipX, chipY) {
  const size = 14;
  const x = chipX + 3;
  const y = chipY + 3;
  if (LOGOS[item.icon]) {
    const logo = LOGOS[item.icon];
    return `<g transform="translate(${x} ${y}) scale(${num(size / 24, 4)})" fill="${logo.hex}"><path d="${logo.path}"/></g>`;
  }
  const g = (children) =>
    group({ transform: `translate(${x} ${y}) scale(${num(size / 24, 4)})` }, children);

  switch (item.icon) {
    case 'powerbi':
      return g(
        [
          rect(3, 13.5, 5, 8, { rx: 1.4, fill: '#F2C811' }),
          rect(9.5, 8.5, 5, 13, { rx: 1.4, fill: '#F2C811' }),
          rect(16, 3.5, 5, 18, { rx: 1.4, fill: '#F2C811' }),
        ].join(''),
      );
    case 'powerquery':
      return g(
        el('path', {
          d: 'M4.5 9.5h13.5l-3.4-3.4M19.5 14.5H6l3.4 3.4',
          fill: 'none',
          stroke: '#3DBE94',
          'stroke-width': 2.4,
          'stroke-linecap': 'round',
          'stroke-linejoin': 'round',
        }),
      );
    case 'dax':
      return g(
        el('path', {
          d: 'M18.2 5H7.2l5.2 7-5.2 7h11',
          fill: 'none',
          stroke: '#E0A458',
          'stroke-width': 2.4,
          'stroke-linecap': 'round',
          'stroke-linejoin': 'round',
        }),
      );
    case 'rbfsvm':
      return g(
        [
          el('line', {
            x1: 3,
            y1: 20,
            x2: 21,
            y2: 4,
            stroke: '#9AA7B8',
            'stroke-width': 1.6,
            'stroke-dasharray': '2.4 2.4',
          }),
          circle(5.2, 17.8, 1.9, { fill: '#E3C878' }),
          circle(9.2, 15.2, 1.9, { fill: '#E3C878' }),
          circle(12.4, 17.4, 1.9, { fill: '#E3C878' }),
          circle(17.4, 9.4, 1.9, { fill: '#8BBCE0' }),
          circle(20.4, 5.8, 1.9, { fill: '#8BBCE0' }),
        ].join(''),
      );
    default:
      return '';
  }
}

function layoutTiles(groups) {
  const placed = [];
  const labels = [];
  let cursorY = CONTENT_TOP;

  groups.forEach((g, gi) => {
    labels.push({ label: g.label, y: cursorY + 20 });
    let x = TILES_X;
    let lineY = cursorY;
    g.items.forEach((item, ii) => {
      const w = tileWidth(item.name);
      if (x + w > RIGHT && x > TILES_X) {
        x = TILES_X;
        lineY += TILE_H + TILE_GAP;
      }
      placed.push({ item, gi, ii, x, y: lineY, w });
      x += w + TILE_GAP;
    });
    cursorY = lineY + TILE_H + ROW_GAP;
  });

  return { placed, labels, height: cursorY - ROW_GAP + 24 };
}

const LAYOUT = layoutTiles(STACK.groups);

function render({ themeName, t }) {
  const meta = CARDS.find((c) => c.slug === 'stack');
  const { placed, labels, height } = LAYOUT;

  const labelSvg = labels
    .map(({ label, y }, gi) =>
      revealGroup({
        delay: 0.1 + gi * 0.14,
        fade: 0.32,
        total: T,
        rise: 3,
        children: text(CARD.pad, y, label, {
          size: 9.3,
          fill: t.accent,
          weight: 700,
          tracking: 1.25,
        }),
      }),
    )
    .join('');

  const tilesSvg = placed
    .map((p) => {
      const chipX = p.x + 8;
      const chipY = p.y + 5;
      const tile = [
        rect(p.x, p.y, p.w, TILE_H, {
          rx: 7,
          fill: t.surface,
          stroke: t.borderSoft,
          'stroke-width': 1,
        }),
        rect(chipX, chipY, 20, 20, {
          rx: 5,
          fill: '#0D1117',
          stroke: '#27303C',
          'stroke-width': 1,
        }),
        glyphSvg(p.item, chipX, chipY),
        text(p.x + 35, p.y + 19.4, p.item.name, {
          size: 10.5,
          fill: t.textSoft,
          weight: 500,
          tracking: 0.2,
        }),
      ].join('');
      return revealGroup({
        delay: 0.18 + p.gi * 0.14 + p.ii * 0.045,
        fade: 0.3,
        total: T,
        rise: 4,
        children: tile,
      });
    })
    .join('');

  const body = [
    cardChrome({ t, index: '03', label: 'TECHNICAL STACK', right: STACK.meta }),
    labelSvg,
    tilesSvg,
  ].join('');

  return renderCardDocument({
    slug: 'stack',
    width: W,
    height,
    themeName,
    title: `Technical stack — ${placed.length} verified technologies across ${STACK.groups.length} domains (${themeName})`,
    desc: meta.alt,
    body,
  });
}

export const stackCard = { slug: 'stack', width: W, height: LAYOUT.height, render };
