/**
 * Card 06 — Contribution activity 2025–2026.
 *
 * Real GitHub contribution calendar only (data/contributions.json):
 *   - four summary tiles: lifetime contributions, active days, longest streak,
 *     current streak (each clearly labelled; current streak 0 is shown honestly)
 *   - two full-year weekday heatmaps (most recent year first) using GitHub's
 *     own per-day levels; dates before the account existed are drawn as faded
 *     dots (no fabricated history)
 *   - legend + as-of source note.
 */

import { CARD } from '../lib/tokens.js';
import { cardChrome } from '../lib/chrome.js';
import { circle, fadeInAnim, group, rect, revealGroup, text } from '../lib/svg.js';
import { renderCardDocument } from '../lib/card.js';
import { CARDS } from '../config/profile.js';

const W = CARD.width;
const T = 2.8;
const DAY_MS = 86400000;

const TILES = { y: 60, h: 66, w: 193, gap: 10 };
const GRID = { x: 62, cell: 9, gap: 2, pitch: 11 };
const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

function isoUtc(iso) {
  return new Date(`${iso}T00:00:00Z`);
}

function fmtShort(iso) {
  const d = isoUtc(iso);
  return `${MONTHS[d.getUTCMonth()]} ${String(d.getUTCDate()).padStart(2, '0')}`;
}

function fmtLong(iso) {
  const d = isoUtc(iso);
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`;
}

function yearGrid(year) {
  const jan1 = Date.UTC(year, 0, 1);
  const dec31 = Date.UTC(year, 11, 31);
  const jan1Day = new Date(jan1).getUTCDay(); // 0 = Sunday
  const start = jan1 - jan1Day * DAY_MS;
  const totalDays = Math.round((dec31 - start) / DAY_MS) + 1;
  const cols = Math.ceil(totalDays / 7);
  return { start, cols };
}

function renderTiles({ t, contributions }) {
  const days = contributions.days ?? [];
  const asOf = contributions.as_of;
  const daysOnRecord = days.filter(([d]) => d <= asOf).length;
  const longest = contributions.longest_streak ?? { days: 0 };
  const current = contributions.current_streak ?? { days: 0, last_active_on: null };

  const longestSub =
    longest.days > 0 && longest.start && longest.end
      ? `${fmtShort(longest.start)} → ${fmtShort(longest.end)}, ${longest.end.slice(0, 4)}`
      : 'NO STREAK ON RECORD';
  const currentSub = current.last_active_on
    ? `LAST ACTIVE ${fmtLong(current.last_active_on)}`
    : 'NO ACTIVITY ON RECORD';

  const tiles = [
    {
      label: 'LIFETIME CONTRIBUTIONS',
      value: String(contributions.lifetime_total ?? 0),
      sub: `SINCE ${fmtLong(contributions.account_created)}`,
    },
    {
      label: 'ACTIVE DAYS',
      value: String(contributions.active_days ?? 0),
      sub: `${daysOnRecord} DAYS ON RECORD`,
    },
    { label: 'LONGEST STREAK', value: `${longest.days} DAYS`, sub: longestSub },
    { label: 'CURRENT STREAK', value: `${current.days} DAYS`, sub: currentSub },
  ];

  return tiles
    .map((tile, i) => {
      const x = CARD.pad + i * (TILES.w + TILES.gap);
      const y = TILES.y;
      const body = [
        rect(x, y, TILES.w, TILES.h, {
          rx: 10,
          fill: t.surface,
          stroke: t.borderSoft,
          'stroke-width': 1,
        }),
        text(x + 12, y + 18, tile.label, {
          size: 8.4,
          fill: t.muted,
          weight: 600,
          tracking: 1.0,
        }),
        text(x + 12, y + 42, tile.value, {
          size: 21,
          fill: t.text,
          weight: 700,
        }),
        text(x + 12, y + 57, tile.sub, {
          size: 8.1,
          fill: t.faint,
          weight: 500,
          tracking: 0.4,
        }),
      ].join('');
      return revealGroup({
        delay: 0.12 + i * 0.075,
        fade: 0.32,
        total: T,
        rise: 4,
        children: body,
      });
    })
    .join('');
}

function renderYear({ t, year, daysMap, topBase, bandBase }) {
  const { start, cols } = yearGrid(year.year);
  const gridTop = topBase + 30;
  const gridBottom = gridTop + 7 * GRID.pitch - GRID.gap;

  const yearTitle = year.year === (daysMap.firstYear ?? year.year) ? String(year.year) : String(year.year);
  const titleExtra =
    year.year === daysMap.accountYear ? ` · FROM ${fmtShort(daysMap.accountCreated)}` : '';
  const best = year.best_day && year.best_day.count > 0 ? year.best_day : null;
  const summary = [
    `${year.total} CONTRIBUTIONS`,
    `${year.active_days} ACTIVE DAYS`,
    best ? `BEST DAY ${best.count} (${fmtShort(best.date)})` : 'NO ACTIVITY',
  ].join(' · ');

  const labels = revealGroup({
    delay: Math.max(0.05, bandBase - 0.08),
    fade: 0.35,
    total: T,
    children: [
      text(CARD.pad, topBase, yearTitle, {
        size: 11.5,
        fill: t.accent,
        weight: 700,
        tracking: 1.0,
      }),
      titleExtra
        ? text(CARD.pad + 38, topBase, titleExtra, {
            size: 8.6,
            fill: t.muted,
            weight: 500,
            tracking: 0.8,
          })
        : '',
      text(CARD.width - CARD.pad, topBase, summary, {
        size: 9.0,
        fill: t.muted,
        weight: 500,
        tracking: 0.4,
        anchor: 'end',
      }),
    ].join(''),
  });

  // Month labels
  let monthLabels = '';
  for (let m = 0; m < 12; m++) {
    const col = Math.floor((Date.UTC(year.year, m, 1) - start) / DAY_MS / 7);
    const x = GRID.x + col * GRID.pitch;
    monthLabels += text(x, gridTop - 7, MONTHS[m], {
      size: 8.1,
      fill: t.faint,
      weight: 500,
      tracking: 0.4,
    });
  }

  // Weekday labels (Mon, Wed, Fri — rows 1, 3, 5)
  let weekdayLabels = '';
  for (const [row, label] of [
    [1, 'MON'],
    [3, 'WED'],
    [5, 'FRI'],
  ]) {
    weekdayLabels += text(GRID.x - 8, gridTop + row * GRID.pitch + 7.6, label, {
      size: 8.1,
      fill: t.faint,
      weight: 500,
      tracking: 0.4,
      anchor: 'end',
    });
  }

  // Cells bucketed into week bands of 5 columns, grouped by level per band.
  const bandCount = Math.ceil(cols / 5);
  const bands = Array.from({ length: bandCount }, () => ({
    byLevel: Array.from({ length: 5 }, () => []),
    dots: [],
  }));

  for (let m = 0; m < 12; m++) {
    const monthDays = new Date(Date.UTC(year.year, m + 1, 0)).getUTCDate();
    for (let day = 1; day <= monthDays; day++) {
      const dt = Date.UTC(year.year, m, day);
      const iso = new Date(dt).toISOString().slice(0, 10);
      const offset = Math.round((dt - start) / DAY_MS);
      const col = Math.floor(offset / 7);
      const row = offset % 7;
      const band = Math.floor(col / 5);
      const x = GRID.x + col * GRID.pitch;
      const y = gridTop + row * GRID.pitch;
      const entry = daysMap.map.get(iso);
      if (!entry) {
        bands[band].dots.push(circle(x + 4.5, y + 4.5, 1.3, { fill: t.faint, opacity: 0.8 }));
      } else {
        const level = Math.max(0, Math.min(4, Number(entry.level) || 0));
        bands[band].byLevel[level].push(`<use href="#daySq" x="${x}" y="${y}"/>`);
      }
    }
  }

  let cellsSvg = '';
  bands.forEach((band, bandIndex) => {
    const delay = bandBase + bandIndex * 0.055;
    let children = '';
    for (let level = 0; level < 5; level++) {
      const uses = band.byLevel[level];
      if (uses.length === 0) continue;
      children += group({ fill: t.contrib[level] }, uses.join(''));
    }
    if (band.dots.length) children += group({}, band.dots.join(''));
    cellsSvg += group({}, `${fadeInAnim({ delay, fade: 0.3, total: T })}${children}`);
  });

  return {
    svg: [labels, monthLabels, weekdayLabels, cellsSvg].join(''),
    gridBottom,
    cols,
  };
}

function render({ themeName, t, data }) {
  const meta = CARDS.find((c) => c.slug === 'activity');
  const contributions = data.contributions;

  const map = new Map((contributions.days ?? []).map(([date, count, level]) => [date, { count, level }]));
  const yearsDesc = [...(contributions.years ?? [])].reverse();
  const daysMap = {
    map,
    accountCreated: contributions.account_created,
    accountYear: Number(String(contributions.account_created).slice(0, 4)),
    firstYear: yearsDesc.length ? yearsDesc[yearsDesc.length - 1].year : null,
  };

  let cursor = TILES.y + TILES.h; // bottom of tiles
  const yearSvgs = [];

  yearsDesc.forEach((year, index) => {
    cursor += 22;
    const topBase = cursor;
    const bandBase = index === 0 ? 0.35 : 0.95 + (index - 1) * 0.5;
    const rendered = renderYear({ t, year, daysMap, topBase, bandBase });
    yearSvgs.push(rendered.svg);
    cursor = rendered.gridBottom;
  });

  const legendBase = cursor + 26;

  // Legend: less → more ramp, no-history dot, source note.
  let legendSquares = '';
  for (let level = 0; level < 5; level++) {
    legendSquares += rect(CARD.pad + 32 + level * 11, legendBase - 8, 9, 9, {
      rx: 2,
      fill: t.contrib[level],
    });
  }
  const legend = revealGroup({
    delay: 1.6,
    fade: 0.35,
    total: T,
    children: [
      text(CARD.pad, legendBase, 'LESS', {
        size: 8.2,
        fill: t.faint,
        weight: 600,
        tracking: 0.8,
      }),
      legendSquares,
      text(CARD.pad + 90, legendBase, 'MORE', {
        size: 8.2,
        fill: t.faint,
        weight: 600,
        tracking: 0.8,
      }),
      circle(CARD.pad + 140, legendBase - 3.5, 1.5, { fill: t.faint }),
      text(CARD.pad + 148, legendBase, `NO HISTORY BEFORE ACCOUNT CREATION (${fmtLong(contributions.account_created)})`, {
        size: 8.1,
        fill: t.faint,
        weight: 500,
        tracking: 0.3,
      }),
    ].join(''),
  });

  const sourceNote = text(CARD.width - CARD.pad, legendBase, `SOURCE: GITHUB CONTRIBUTION CALENDAR · AS OF ${contributions.as_of}`, {
    size: 8.1,
    fill: t.faint,
    weight: 500,
    tracking: 0.3,
    anchor: 'end',
  });

  const H = legendBase + 18;

  const body = [
    cardChrome({
      t,
      index: '06',
      label: 'CONTRIBUTION ACTIVITY',
      right: `2025–2026 · AS OF ${contributions.as_of}`,
    }),
    renderTiles({ t, contributions }),
    ...yearSvgs,
    legend,
    revealGroup({ delay: 1.75, fade: 0.35, total: T, children: sourceNote }),
  ].join('');

  return renderCardDocument({
    slug: 'activity',
    width: W,
    height: H,
    themeName,
    title: `Contribution activity 2025–2026 — ${contributions.lifetime_total} public contributions as of ${contributions.as_of} (${themeName})`,
    desc: meta.alt,
    extraDefs: `<rect id="daySq" width="${GRID.cell}" height="${GRID.cell}" rx="2"/>`,
    body,
  });
}

export const activityCard = { slug: 'activity', width: W, height: 440, render };
