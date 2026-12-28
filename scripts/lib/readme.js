/**
 * readme.js — composes README.md from docs/README.template.md and the
 * generated card assets.
 *
 * Design contract:
 *   - Manual content lives in docs/README.template.md and
 *     scripts/config/profile.js (single source of truth). README.md is a
 *     generated artifact: the generator never edits it outside placeholders.
 *   - Every card renders as a GitHub-compatible <picture> block:
 *       dark  → <source media="(prefers-color-scheme: dark)">
 *       light → default <img> fallback
 *   - Each image URL carries a content hash (?v=XXXXXXXX). GitHub's image
 *     proxy therefore refreshes only when the asset actually changes, and an
 *     unchanged day leaves README.md byte-identical (no empty commits).
 */

import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { CARDS, LINKS } from '../config/profile.js';
import { esc } from './svg.js';

export const TEMPLATE_REL = 'docs/README.template.md';
export const README_REL = 'README.md';

export function contentHash(text) {
  return createHash('sha256').update(text).digest('hex').slice(0, 8);
}

function pictureBlock({ slug, alt, darkHash, lightHash }) {
  return [
    '<picture>',
    `  <source media="(prefers-color-scheme: dark)" srcset="assets/dark/${slug}.svg?v=${darkHash}" />`,
    `  <img src="assets/light/${slug}.svg?v=${lightHash}" alt="${esc(alt)}" width="860" />`,
    '</picture>',
  ].join('\n');
}

function linkRow() {
  const anchors = LINKS.map((link) => {
    const label =
      link.id === 'github'
        ? 'GitHub ↗'
        : link.id === 'linkedin'
          ? 'LinkedIn ↗'
          : link.id === 'portfolio'
            ? 'Portfolio ↗'
            : link.id === 'orcid'
              ? 'ORCID ↗'
              : link.id === 'kaggle'
                ? 'Kaggle ↗'
                : 'Email ↗';
    return `<a href="${link.url}">${label}</a>`;
  });
  return `<p align="center">\n  ${anchors.join(' &nbsp;·&nbsp;\n  ')}\n</p>`;
}

/**
 * Build the full README from the template + asset files.
 * @param {string} root repository root
 * @returns {{ content: string, versions: Record<string, {dark: string, light: string}> }}
 */
export function composeReadme(root) {
  const templatePath = resolve(root, TEMPLATE_REL);
  if (!existsSync(templatePath)) {
    throw new Error(`Missing README template: ${TEMPLATE_REL}`);
  }
  let text = readFileSync(templatePath, 'utf8');

  const versions = {};

  for (const card of CARDS) {
    const darkPath = resolve(root, `assets/dark/${card.slug}.svg`);
    const lightPath = resolve(root, `assets/light/${card.slug}.svg`);
    if (!existsSync(darkPath) || !existsSync(lightPath)) {
      throw new Error(`Missing theme asset for card "${card.slug}" (${darkPath} / ${lightPath})`);
    }
    const darkHash = contentHash(readFileSync(darkPath, 'utf8'));
    const lightHash = contentHash(readFileSync(lightPath, 'utf8'));
    versions[card.slug] = { dark: darkHash, light: lightHash };

    const token = `{{CARD:${card.slug}}}`;
    const occurrences = text.split(token).length - 1;
    if (occurrences !== 1) {
      throw new Error(`Template must contain exactly one placeholder ${token} (found ${occurrences})`);
    }
    text = text.replace(
      token,
      pictureBlock({ slug: card.slug, alt: card.alt, darkHash, lightHash }),
    );
  }

  const linkToken = '{{LINKS_ROW}}';
  if (text.split(linkToken).length - 1 !== 1) {
    throw new Error(`Template must contain exactly one ${linkToken} placeholder`);
  }
  text = text.replace(linkToken, linkRow());

  if (!text.endsWith('\n')) text += '\n';
  return { content: text, versions };
}
