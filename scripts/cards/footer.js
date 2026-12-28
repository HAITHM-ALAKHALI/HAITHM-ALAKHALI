/**
 * Card 10 — Terminal footer.
 *
 * A simulated `git push origin main`: the prompt appears, 28 contribution
 * squares fill left-to-right writing objects, then the line resolves to
 * "Everything up-to-date." with a subtle blinking block cursor.
 *
 * Static fallback: all squares lit, output line and cursor visible.
 */

import { CARD } from '../lib/tokens.js';
import { esc, fadeInAnim, rect, revealGroup, text } from '../lib/svg.js';
import { renderCardDocument } from '../lib/card.js';
import { CARDS, FOOTER } from '../config/profile.js';

const W = CARD.width;
const H = 104;
const T = 2.6;

const SQUARES = 28;
const SQ = { x: 28, y: 55, size: 8, pitch: 12 };

function render({ themeName, t }) {
  const meta = CARDS.find((c) => c.slug === 'footer');

  const prompt = revealGroup({
    delay: 0.1,
    fade: 0.3,
    total: T,
    rise: 2,
    children: text(
      28,
      34,
      `<tspan fill="${t.accent}" font-weight="700">$</tspan><tspan fill="${t.text}"> ${esc(FOOTER.prompt)}</tspan>`,
      { size: 12.2, raw: true },
    ),
  });

  // Progress squares: static empty slots underneath, lit squares fill in
  // sequence (each group's final state is visible for static fallback).
  let slots = '';
  let lit = '';
  for (let i = 0; i < SQUARES; i++) {
    const x = SQ.x + i * SQ.pitch;
    slots += rect(x, SQ.y, SQ.size, SQ.size, { rx: 1.8, fill: t.squareEmpty });
    lit += `<g>${fadeInAnim({ delay: 0.45 + i * 0.055, fade: 0.16, total: T })}${rect(x, SQ.y, SQ.size, SQ.size, { rx: 1.8, fill: t.contrib[4] })}</g>`;
  }
  const slotsBackdrop = `<g>${slots}</g>`;

  const progressLabel = revealGroup({
    delay: 1.95,
    fade: 0.3,
    total: T,
    children: text(374, 63, `writing objects: 100% (${SQUARES}/${SQUARES}), done.`, {
      size: 10.2,
      fill: t.muted,
      weight: 500,
    }),
  });

  const output = revealGroup({
    delay: 2.05,
    fade: 0.35,
    total: T,
    rise: 2,
    children: text(28, 90, FOOTER.output, {
      size: 12.2,
      fill: t.credit,
      weight: 600,
    }),
  });

  const outputWidth = Math.ceil(FOOTER.output.length * 12.2 * 0.605);
  const cursorX = 28 + outputWidth + 8;
  const cursor = `<g opacity="1">${fadeInAnim({ delay: 2.2, fade: 0.2, total: T })}<rect x="${cursorX}" y="79" width="7" height="13" rx="1.2" fill="${t.accent}"><animate attributeName="opacity" values="1;1;0;0;1" keyTimes="0;0.45;0.5;0.95;1" dur="2.4s" repeatCount="indefinite" begin="0s" fill="freeze"/></rect></g>`;

  const metaText = revealGroup({
    delay: 2.2,
    fade: 0.35,
    total: T,
    children: text(CARD.width - CARD.pad, 90, FOOTER.meta, {
      size: 9.2,
      fill: t.faint,
      weight: 600,
      tracking: 1.2,
      anchor: 'end',
    }),
  });

  const body = [prompt, slotsBackdrop, lit, progressLabel, output, cursor, metaText].join('');

  return renderCardDocument({
    slug: 'footer',
    width: W,
    height: H,
    themeName,
    title: `Terminal footer — git push origin main, everything up-to-date (${themeName})`,
    desc: meta.alt,
    body,
  });
}

export const footerCard = { slug: 'footer', width: W, height: H, render };
