/**
 * Card 02 — About as a simulated git log.
 *
 * Five commits tell the biography chronologically. The gold trunk line is
 * drawn progressively (SMIL stroke-dashoffset) while commit rows rise in.
 * Static fallback: full log with solid trunk line.
 */

import { CARD, TRACKING } from '../lib/tokens.js';
import { cardChrome } from '../lib/chrome.js';
import {
  drawAnim,
  el,
  esc,
  line,
  rect,
  revealGroup,
  text,
} from '../lib/svg.js';
import { renderCardDocument } from '../lib/card.js';
import { ABOUT, CARDS } from '../config/profile.js';

const W = CARD.width;
const H = 332;
const T = 2.8;

const ROW_START = 64;
const ROW_PITCH = 54;
const GRAPH_X = 36;
const NODE_SIZE = 8;
const TEXT_X = 64;
const RIGHT_X = CARD.width - CARD.pad;

function renderCommit({ t, commit, i, total }) {
  const rowY = ROW_START + i * ROW_PITCH;
  const isHead = i === total - 1;
  const delay = 0.35 + i * 0.26;

  const node = rect(GRAPH_X - NODE_SIZE / 2, rowY + 4, NODE_SIZE, NODE_SIZE, {
    rx: 2,
    fill: isHead ? t.accent : t.surfaceRaised,
    stroke: isHead ? 'none' : t.accentDim,
    'stroke-width': isHead ? undefined : 1.4,
  });

  const message = text(
    TEXT_X,
    rowY + 12,
    `<tspan fill="${t.textSoft}" font-weight="500">${esc(commit.prefix)}</tspan><tspan fill="${t.text}" font-weight="600"> ${esc(commit.message)}</tspan>`,
    { size: 12.3, raw: true },
  );

  const detail = text(TEXT_X, rowY + 29, commit.detail, {
    size: 11.1,
    fill: t.muted,
  });

  const commitRef = text(
    RIGHT_X,
    rowY + 12,
    `<tspan fill="${t.accent}" font-weight="600">${esc(commit.hash)}</tspan><tspan fill="${t.faint}"> · </tspan><tspan fill="${t.muted}">${esc(commit.branch)}</tspan>`,
    { size: 9.4, anchor: 'end', tracking: 0.4, raw: true },
  );

  const hairline =
    i < total - 1
      ? line(TEXT_X, rowY + 43, RIGHT_X, rowY + 43, { stroke: t.hairline, 'stroke-width': 1 })
      : '';

  return revealGroup({
    delay,
    fade: 0.4,
    total: T,
    rise: 5,
    children: [node, message, detail, commitRef, hairline].join(''),
  });
}

function render({ themeName, t }) {
  const meta = CARDS.find((c) => c.slug === 'about');
  const commits = ABOUT.commits;
  const lastRowY = ROW_START + (commits.length - 1) * ROW_PITCH;

  const trunk = el(
    'line',
    {
      x1: GRAPH_X,
      y1: ROW_START + 8,
      x2: GRAPH_X,
      y2: lastRowY + 8,
      stroke: t.accentDim,
      'stroke-width': 1.5,
      pathLength: 1,
      'stroke-dasharray': 1,
    },
    drawAnim({ delay: 0.1, draw: 1.3, total: T }),
  );

  const rows = commits
    .map((commit, i) => renderCommit({ t, commit, i, total: commits.length }))
    .join('');

  const body = [
    cardChrome({ t, index: '02', label: 'ABOUT — GIT LOG', right: ABOUT.meta }),
    trunk,
    rows,
  ].join('');

  return renderCardDocument({
    slug: 'about',
    width: W,
    height: H,
    themeName,
    title: `About — git log biography of Haithm Al-Akhali (${themeName})`,
    desc: meta.alt,
    body,
  });
}

export const aboutCard = { slug: 'about', width: W, height: H, render };
