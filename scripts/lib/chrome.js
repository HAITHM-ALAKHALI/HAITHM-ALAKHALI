/**
 * chrome.js — shared card chrome (eyebrow row + optional divider) and
 * small reusable building blocks used across cards.
 */

import { CARD, TRACKING, TYPE } from './tokens.js';
import { el, esc, group, rect, text } from './svg.js';

export const CHROME = Object.freeze({
  eyebrowBaseline: 30,
  contentTop: 58,
});

/**
 * Top row shared by every card:
 *   [gold square] 02 / ABOUT — GIT LOG                      (right meta)
 */
export function cardChrome({ t, index, label, right }) {
  const x = CARD.pad;
  const parts = [
    rect(x, 23, 6, 6, { rx: 1.5, fill: t.accent }),
    text(
      x + 15,
      CHROME.eyebrowBaseline,
      `<tspan fill="${t.accent}" font-weight="700">${esc(index)}</tspan><tspan fill="${t.faint}"> / </tspan><tspan fill="${t.muted}">${esc(label)}</tspan>`,
      { size: TYPE.eyebrow, tracking: TRACKING.eyebrow, weight: 600, raw: true },
    ),
  ];
  if (right) {
    parts.push(
      text(CARD.width - x, CHROME.eyebrowBaseline, right, {
        size: TYPE.tiny,
        fill: t.faint,
        tracking: TRACKING.label,
        anchor: 'end',
        weight: 500,
      }),
    );
  }
  return parts.join('');
}

/** Section label used inside cards. */
export function microLabel(x, y, content, { fill, anchor = 'start', weight = 600 } = {}) {
  return text(x, y, content, {
    size: TYPE.label,
    fill,
    tracking: TRACKING.label,
    anchor,
    weight,
  });
}

/** A tiny contribution-square legend item (swatch + label). */
export function legendItem({ x, y, fill, label, labelFill, size = 8 }) {
  return group(
    {},
    [
      rect(x, y - size + 1, size, size, { rx: 1.5, fill }),
      text(x + size + 7, y, label, { size: TYPE.small, fill: labelFill, weight: 500 }),
    ].join(''),
  );
}

/** Rounded metric block used in stats / research cards. */
export function metricBlock({ t, x, y, width, height, label, children }) {
  return group(
    {},
    [
      rect(x, y, width, height, { rx: 10, fill: t.surface, stroke: t.borderSoft, 'stroke-width': 1 }),
      label
        ? text(x + 14, y + 20, label, {
            size: TYPE.tiny,
            fill: t.muted,
            tracking: TRACKING.label,
            weight: 600,
          })
        : '',
      children,
    ].join(''),
  );
}

/** Standard inner panel with subtle fill + border. */
export function panel({ t, x, y, width, height, rx = 10, fill, attrs = {}, children = '' }) {
  return group(
    {},
    [
      rect(x, y, width, height, {
        rx,
        fill: fill ?? t.surface,
        stroke: t.borderSoft,
        'stroke-width': 1,
        ...attrs,
      }),
      children,
    ].join(''),
  );
}

/** Small pill/chip with text; width is estimated from character count. */
export function chip({ x, y, label, t, height = 22, fontSize = 10.5, fill, textFill, stroke }) {
  const padX = 9;
  const width = Math.ceil(label.length * fontSize * 0.62 + padX * 2);
  const body = [
    rect(x, y, width, height, {
      rx: height / 2,
      fill: fill ?? t.surfaceRaised,
      stroke: stroke ?? t.borderSoft,
      'stroke-width': 1,
    }),
    text(x + width / 2, y + height / 2 + fontSize * 0.36, label, {
      size: fontSize,
      fill: textFill ?? t.textSoft,
      anchor: 'middle',
      weight: 500,
      tracking: 0.2,
    }),
  ].join('');
  return { width, svg: body };
}

export { el };
