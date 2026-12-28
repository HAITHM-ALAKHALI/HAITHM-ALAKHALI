/**
 * card.js — assembles one complete theme-specific card document.
 */

import { THEMES } from './tokens.js';
import { cardFrame, svgDocument } from './svg.js';

/**
 * @param {object} options
 * @param {string} options.slug
 * @param {number} options.width
 * @param {number} options.height
 * @param {'dark'|'light'} options.themeName
 * @param {string} options.title
 * @param {string} options.desc
 * @param {string} [options.extraDefs]
 * @param {string} options.body
 */
export function renderCardDocument({ slug, width, height, themeName, title, desc, extraDefs = '', body }) {
  const t = THEMES[themeName];
  if (!t) throw new Error(`Unknown theme "${themeName}" for card ${slug}`);
  const frame = cardFrame({ t, width, height, extraDefs, body });
  return svgDocument({ width, height, title, desc, defs: frame.defs, body: frame.body });
}
