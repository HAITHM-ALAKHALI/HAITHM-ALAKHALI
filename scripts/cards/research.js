/**
 * Card 08 — Research & publications.
 *
 * Publishes exactly what is verifiable: one research preprint (Preprints.org
 * v3, 05 Nov 2026) that is explicitly NOT peer-reviewed, its measured
 * evaluation numbers, and four public artifacts (preprint, dataset, archive,
 * code). Status language never implies acceptance or publication.
 */

import { CARD, FONTS } from '../lib/tokens.js';
import { cardChrome } from '../lib/chrome.js';
import { line, rect, revealGroup, text } from '../lib/svg.js';
import { displayUrl, estMonoWidth, wrapText } from '../lib/text.js';
import { renderCardDocument } from '../lib/card.js';
import { CARDS, RESEARCH } from '../config/profile.js';

const W = CARD.width;
const T = 2.6;

const PANEL = { x: 28, y: 58, w: 804, pad: 20 };
const INNER_X = PANEL.x + PANEL.pad;
const INNER_W = PANEL.w - PANEL.pad * 2;
const RIGHT = PANEL.x + PANEL.w - PANEL.pad;

function render({ themeName, t }) {
  const meta = CARDS.find((c) => c.slug === 'research');
  const R = RESEARCH;

  /* ── Preprint panel layout (relative cursor) ─────────────── */
  let y = PANEL.y + 16;

  // Status badge + venue
  const badgeText = R.status;
  const badgeW = Math.ceil(estMonoWidth(badgeText, 8.6, 1.1) + 24);
  const badgeTop = y;
  const badgeSvg = [
    rect(INNER_X, badgeTop, badgeW, 22, {
      rx: 11,
      fill: t.accentWash,
      stroke: t.accentDim,
      'stroke-width': 1,
    }),
    text(INNER_X + 12, badgeTop + 15, badgeText, {
      size: 8.6,
      fill: t.accent,
      weight: 700,
      tracking: 1.1,
    }),
    text(INNER_X + badgeW + 12, badgeTop + 15, R.venue, {
      size: 9.2,
      fill: t.muted,
      weight: 600,
      tracking: 0.9,
    }),
  ].join('');
  y = badgeTop + 22 + 14;

  // Title, subtitle, author
  const titleBase = y + 17;
  const titleSvg = text(INNER_X, titleBase, R.title, {
    size: 21,
    fill: t.text,
    family: FONTS.display,
  });
  y = titleBase + 8;

  const subtitleBase = y + 12;
  const subtitleSvg = text(INNER_X, subtitleBase, R.subtitle, {
    size: 13.4,
    fill: t.textSoft,
    family: FONTS.display,
    attrs: { 'font-style': 'italic' },
  });
  y = subtitleBase + 8;

  const authorBase = y + 10;
  const authorSvg = text(INNER_X, authorBase, `${R.author} · ${R.affiliation}`, {
    size: 9.8,
    fill: t.muted,
    weight: 500,
    tracking: 0.2,
  });
  y = authorBase + 22;

  // Research question (quote style with accent bar)
  const qMax = Math.floor((INNER_W - 14) / (13.2 * 0.5));
  const qLines = wrapText(R.question, qMax);
  const qFirst = y + 13;
  const qLast = qFirst + (qLines.length - 1) * 18.5;
  const questionSvg = [
    rect(INNER_X, y, 2, qLast - y + 4, { rx: 1, fill: t.accent }),
    ...qLines.map((ln, i) =>
      text(INNER_X + 12, qFirst + i * 18.5, ln, {
        size: 13.2,
        fill: t.textSoft,
        family: FONTS.display,
        attrs: { 'font-style': 'italic' },
      }),
    ),
  ].join('');
  y = qLast + 8;

  // Contribution paragraph
  const cMax = Math.floor(INNER_W / (11 * 0.61));
  const cLines = wrapText(R.contribution, cMax);
  const cFirst = y + 11;
  const cLast = cFirst + (cLines.length - 1) * 15.5;
  const contributionSvg = cLines
    .map((ln, i) =>
      text(INNER_X, cFirst + i * 15.5, ln, {
        size: 11,
        fill: t.textSoft,
      }),
    )
    .join('');
  y = cLast + 20;

  // Metrics strip
  const metricsTop = y;
  const colW = INNER_W / R.metrics.length;
  const metricsSvg = [
    line(INNER_X, metricsTop, RIGHT, metricsTop, { stroke: t.hairline, 'stroke-width': 1 }),
    ...R.metrics.flatMap((metric, i) => {
      const cx = INNER_X + i * colW;
      return [
        text(cx, metricsTop + 32, metric.value, {
          size: 19,
          fill: t.text,
          weight: 700,
        }),
        text(cx, metricsTop + 48, metric.label, {
          size: 8.2,
          fill: t.muted,
          weight: 600,
          tracking: 0.85,
        }),
      ];
    }),
  ].join('');
  y = metricsTop + 48 + 14;

  const noteBase = y + 9;
  const noteSvg = text(INNER_X, noteBase, R.note, {
    size: 8.6,
    fill: t.faint,
    weight: 500,
    tracking: 0.35,
  });

  const panelBottom = noteBase + 14;
  const panelSvg = [
    rect(PANEL.x, PANEL.y, PANEL.w, panelBottom - PANEL.y, {
      rx: 12,
      fill: t.surface,
      stroke: t.borderSoft,
      'stroke-width': 1,
    }),
  ].join('');

  /* ── Artifacts ledger ────────────────────────────────────── */
  const artTop = panelBottom + 14;
  const rowsTop = artTop + 30;
  const rowH = 41;
  const artBottom = rowsTop + R.artifacts.length * rowH + 10;

  const artHeader = [
    text(INNER_X - 4, artTop + 20, 'OPEN RESEARCH ARTIFACTS', {
      size: 8.6,
      fill: t.accent,
      weight: 700,
      tracking: 1.3,
    }),
    text(RIGHT + 4, artTop + 20, 'PREPRINT · DATASET · ARCHIVE · CODE — ALL PUBLIC', {
      size: 8.4,
      fill: t.faint,
      weight: 500,
      tracking: 0.6,
      anchor: 'end',
    }),
  ].join('');

  const artifactRows = R.artifacts
    .map((artifact, i) => {
      const rowTop = rowsTop + i * rowH;
      const body = [
        text(INNER_X - 4, rowTop + 15, artifact.tag, {
          size: 8.4,
          fill: t.accent,
          weight: 700,
          tracking: 1.1,
        }),
        text(INNER_X + 84, rowTop + 15, artifact.title, {
          size: 10.6,
          fill: t.text,
          weight: 600,
        }),
        text(RIGHT + 4, rowTop + 15, `↗ ${displayUrl(artifact.url)}`, {
          size: 9.2,
          fill: t.accent,
          weight: 500,
          tracking: 0.1,
          anchor: 'end',
        }),
        text(INNER_X + 84, rowTop + 30, artifact.detail, {
          size: 9.4,
          fill: t.muted,
        }),
        i < R.artifacts.length - 1
          ? line(INNER_X - 4, rowTop + 37, RIGHT + 4, rowTop + 37, {
              stroke: t.hairline,
              'stroke-width': 1,
            })
          : '',
      ].join('');
      return revealGroup({
        delay: 0.95 + i * 0.1,
        fade: 0.35,
        total: T,
        rise: 4,
        children: body,
      });
    })
    .join('');

  const artPanel = rect(PANEL.x, artTop, PANEL.w, artBottom - artTop, {
    rx: 12,
    fill: t.surface,
    stroke: t.borderSoft,
    'stroke-width': 1,
  });

  const H = Math.ceil(artBottom + 22);

  const body = [
    cardChrome({ t, index: '08', label: 'RESEARCH & PUBLICATIONS', right: 'PREPRINT · OPEN ARTIFACTS' }),
    revealGroup({ delay: 0.1, fade: 0.4, total: T, rise: 5, children: panelSvg + badgeSvg + titleSvg + subtitleSvg + authorSvg }),
    revealGroup({ delay: 0.4, fade: 0.4, total: T, rise: 4, children: questionSvg + contributionSvg }),
    revealGroup({ delay: 0.72, fade: 0.4, total: T, rise: 4, children: metricsSvg + noteSvg }),
    revealGroup({ delay: 0.85, fade: 0.4, total: T, rise: 4, children: artPanel + artHeader }),
    artifactRows,
  ].join('');

  return renderCardDocument({
    slug: 'research',
    width: W,
    height: H,
    themeName,
    title: `Research & publications — preprint on vision-based virtual mouse systems, not peer-reviewed (${themeName})`,
    desc: meta.alt,
    body,
  });
}

export const researchCard = { slug: 'research', width: W, height: 440, render };
