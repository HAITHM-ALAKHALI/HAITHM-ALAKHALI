/**
 * Card 07 — Featured projects + "Also Built" strip.
 *
 * Four image-free project cards (2x2). Each card is pure typography and
 * contribution-square motifs:
 *   - a deterministic 5x5 symmetric square sigil derived from the title
 *   - case label, serif title, concise technical summary
 *   - stack chips and accent link labels
 * Below: a compact "Also Built" strip listing three secondary projects.
 *
 * No screenshots, thumbnails, banners or project imagery anywhere.
 */

import { CARD, FONTS } from '../lib/tokens.js';
import { cardChrome, chip } from '../lib/chrome.js';
import { rect, revealGroup, text } from '../lib/svg.js';
import { estMonoWidth, displayUrl, wrapText } from '../lib/text.js';
import { renderCardDocument } from '../lib/card.js';
import { CARDS, PROJECTS } from '../config/profile.js';

const W = CARD.width;
const T = 2.6;

const GRID = { x0: 28, y0: 60, w: 394, gapX: 16, gapY: 14, pad: 16, innerW: 362 };
const SUMMARY = { size: 10.5, lh: 15.2, first: 86 };
const CHIP = { height: 22, fontSize: 9.3, gap: 6, lineGap: 5 };
const LINK = { size: 9.6, lh: 16.5 };
const TITLE_SIZE = 17.8;

const STRIP = { x: 28, w: 804, h: 64, labelX: 44, itemX: 104, colW: 228, colGap: 14 };

/* ── deterministic square sigil ───────────────────────────── */

function hashString(value) {
  let h = 2166136261;
  for (const ch of value) {
    h ^= ch.codePointAt(0);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** 5x5 vertically symmetric lit-cell pattern, deterministic per title. */
export function identiconCells(seed) {
  let state = hashString(seed) || 1;
  const rand = () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
  const grid = Array.from({ length: 5 }, () => Array(5).fill(false));
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 3; c++) {
      const on = r === 0 && c === 0 ? true : rand() > 0.42;
      grid[r][c] = on;
      grid[r][4 - c] = on;
    }
  }
  return grid;
}

/* ── layout helpers ───────────────────────────────────────── */

function summaryMaxChars() {
  return Math.floor(GRID.innerW / (SUMMARY.size * 0.61));
}

function layoutChipLines(items) {
  const lines = [];
  let line = { items: [], width: 0 };
  for (const name of items) {
    const w = Math.ceil(name.length * CHIP.fontSize * 0.62 + 18);
    const next = line.items.length ? line.width + CHIP.gap + w : w;
    if (line.items.length && next > GRID.innerW) {
      lines.push(line);
      line = { items: [], width: 0 };
    }
    const cx = line.items.length ? line.width + CHIP.gap : 0;
    line.items.push({ name, x: cx, w });
    line.width = cx + w;
  }
  if (line.items.length) lines.push(line);
  return lines;
}

function layoutLinkLines(links) {
  const sepText = ' · ';
  const sepW = estMonoWidth(sepText, LINK.size);
  const lines = [];
  let line = { items: [], width: 0 };
  for (const link of links) {
    const label = `↗ ${link.display}`;
    const w = estMonoWidth(label, LINK.size);
    const startX = line.items.length ? line.width + sepW : 0;
    if (line.items.length && startX + w > GRID.innerW) {
      lines.push(line);
      line = { items: [], width: 0 };
    }
    const cx = line.items.length ? line.width + sepW : 0;
    line.items.push({ text: label, x: cx, sepX: line.items.length ? cx - sepW / 2 : null });
    line.width = cx + w;
  }
  if (line.items.length) lines.push(line);
  return lines;
}

function measureProject(project) {
  const summaryLines = wrapText(project.summary, summaryMaxChars());
  const chipLines = layoutChipLines(project.stack);
  const linkLines = layoutLinkLines(project.links);

  const summaryLast = SUMMARY.first + (summaryLines.length - 1) * SUMMARY.lh;
  const chipsTop = summaryLast + 11;
  const chipsBottom = chipsTop + (chipLines.length - 1) * (CHIP.height + CHIP.lineGap) + CHIP.height;
  const linksFirst = chipsBottom + 16;
  const linksLast = linksFirst + (linkLines.length - 1) * LINK.lh;
  const height = Math.ceil(linksLast + 22);
  return { summaryLines, chipLines, linkLines, chipsTop, linksFirst, height };
}

/* ── renderers ─────────────────────────────────────────────── */

function renderProject({ t, project, index, x, y, height, measured }) {
  const relX = x + GRID.pad;
  const cells = identiconCells(project.title);
  const sigil = [];
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 5; c++) {
      sigil.push(
        rect(x + 16 + c * 5, y + 16 + r * 5, 4, 4, {
          rx: 1,
          fill: cells[r][c] ? t.accent : t.squareEmpty,
        }),
      );
    }
  }

  const caseLabel = text(x + 48, y + 31, project.caseLabel, {
    size: 8.2,
    fill: t.muted,
    weight: 600,
    tracking: 0.85,
  });

  const title = text(relX, y + 64, project.title, {
    size: TITLE_SIZE,
    fill: t.text,
    family: FONTS.display,
  });

  const summary = measured.summaryLines
    .map((line, i) =>
      text(relX, y + SUMMARY.first + i * SUMMARY.lh, line, {
        size: SUMMARY.size,
        fill: t.textSoft,
      }),
    )
    .join('');

  let chips = '';
  measured.chipLines.forEach((line, li) => {
    const chipY = y + measured.chipsTop + li * (CHIP.height + CHIP.lineGap);
    for (const item of line.items) {
      chips += chip({
        x: relX + item.x,
        y: chipY,
        label: item.name,
        t,
        height: CHIP.height,
        fontSize: CHIP.fontSize,
      }).svg;
    }
  });

  // Bottom-anchor the link block so rows align across cards of equal height.
  const linksLastRel = height - 22;
  const linksFirstRel = linksLastRel - (measured.linkLines.length - 1) * LINK.lh;
  let links = '';
  measured.linkLines.forEach((line, li) => {
    const base = y + linksFirstRel + li * LINK.lh;
    for (const item of line.items) {
      if (item.sepX !== null) {
        links += text(relX + item.sepX, base, '·', {
          size: LINK.size,
          fill: t.faint,
          anchor: 'middle',
        });
      }
      links += text(relX + item.x, base, item.text, {
        size: LINK.size,
        fill: t.accent,
        weight: 600,
        tracking: 0.15,
      });
    }
  });

  const body = [
    rect(x, y, GRID.w, height, {
      rx: 12,
      fill: t.surface,
      stroke: t.borderSoft,
      'stroke-width': 1,
    }),
    sigil.join(''),
    caseLabel,
    title,
    summary,
    chips,
    links,
  ].join('');

  return revealGroup({
    delay: 0.15 + index * 0.13,
    fade: 0.4,
    total: T,
    rise: 6,
    children: body,
  });
}

function renderAlsoBuilt({ t, items, y }) {
  const parts = [
    rect(STRIP.x, y, STRIP.w, STRIP.h, {
      rx: 10,
      fill: t.surface,
      stroke: t.borderSoft,
      'stroke-width': 1,
    }),
    text(STRIP.labelX, y + 27, 'ALSO', {
      size: 8.6,
      fill: t.accent,
      weight: 700,
      tracking: 1.3,
    }),
    text(STRIP.labelX, y + 41, 'BUILT', {
      size: 8.6,
      fill: t.accent,
      weight: 700,
      tracking: 1.3,
    }),
  ];

  items.forEach((item, i) => {
    const cx = STRIP.itemX + i * (STRIP.colW + STRIP.colGap);
    parts.push(
      text(cx, y + 23, item.name, {
        size: 10.4,
        fill: t.text,
        weight: 600,
        tracking: 0.15,
      }),
      text(cx, y + 37, item.detail, {
        size: 8.9,
        fill: t.muted,
        weight: 500,
        tracking: 0.2,
      }),
      text(cx, y + 51, `↗ ${displayUrl(item.url)}`, {
        size: 8.6,
        fill: t.accent,
        weight: 500,
        tracking: 0.15,
      }),
    );
  });

  return revealGroup({
    delay: 0.8,
    fade: 0.4,
    total: T,
    rise: 4,
    children: parts.join(''),
  });
}

function render({ themeName, t }) {
  const meta = CARDS.find((c) => c.slug === 'projects');
  const projects = PROJECTS.featured.map((project) => ({ project, measured: measureProject(project) }));

  const [p0, p1, p2, p3] = projects;
  const row1H = Math.max(p0.measured.height, p1.measured.height);
  const row2H = Math.max(p2.measured.height, p3.measured.height);

  const row1Y = GRID.y0;
  const row2Y = row1Y + row1H + GRID.gapY;
  const stripY = row2Y + row2H + GRID.gapY;
  const height = stripY + STRIP.h + 22;

  const cards = projects
    .map(({ project, measured }, i) => {
      const col = i % 2;
      const rowY = i < 2 ? row1Y : row2Y;
      const rowH = i < 2 ? row1H : row2H;
      const x = GRID.x0 + col * (GRID.w + GRID.gapX);
      return renderProject({ t, project, index: i, x, y: rowY, height: rowH, measured });
    })
    .join('');

  const body = [
    cardChrome({ t, index: '07', label: 'FEATURED PROJECTS', right: PROJECTS.meta }),
    cards,
    renderAlsoBuilt({ t, items: PROJECTS.alsoBuilt, y: stripY }),
  ].join('');

  return renderCardDocument({
    slug: 'projects',
    width: W,
    height,
    themeName,
    title: `Featured projects — AI-Powered Virtual Mouse, Drasty, HR Analytics Dashboard, Magic Square, and also built ${themeName}`,
    desc: meta.alt,
    body,
  });
}

const PREVIEW = PROJECTS.featured.map(measureProject);
const estimate = (() => {
  const row1 = Math.max(PREVIEW[0].height, PREVIEW[1].height);
  const row2 = Math.max(PREVIEW[2].height, PREVIEW[3].height);
  return GRID.y0 + row1 + GRID.gapY + row2 + GRID.gapY + STRIP.h + 22;
})();

export const projectsCard = { slug: 'projects', width: W, height: estimate, render };
