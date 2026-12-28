#!/usr/bin/env node
/**
 * generate.js — refresh authentic data (unless --offline) and render every
 * registered card in both themes into assets/dark and assets/light.
 *
 * Usage:
 *   node scripts/generate.js                 # refresh data + render all cards
 *   node scripts/generate.js --offline       # use committed snapshots only
 *   node scripts/generate.js --only=header,about
 *   node scripts/generate.js --quiet
 *
 * GITHUB_TOKEN (optional) raises GitHub API limits; never logged or stored.
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { loadAllData, refreshData } from './lib/github-data.js';
import { composeReadme } from './lib/readme.js';
import { loadPortrait } from './lib/portrait.js';
import { THEMES } from './lib/tokens.js';
import { CARD_MODULES } from './cards/index.js';

const ROOT = resolve(import.meta.dirname, '..');
const SIZE_WARN_BYTES = 120 * 1024;

function parseArgs(argv) {
  const out = { offline: false, only: null, quiet: false };
  for (const arg of argv) {
    if (arg === '--offline') out.offline = true;
    else if (arg === '--quiet') out.quiet = true;
    else if (arg.startsWith('--only=')) {
      out.only = arg
        .slice('--only='.length)
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
    } else {
      console.error(`Unknown argument: ${arg}`);
      process.exit(2);
    }
  }
  return out;
}

const args = parseArgs(process.argv.slice(2));
const log = args.quiet ? () => {} : (...parts) => console.log(...parts);
const token = process.env.GITHUB_TOKEN || undefined;

let refresh;
try {
  refresh = await refreshData({ token, offline: args.offline, log });
} catch (err) {
  console.error(`[data] ${err.message}`);
  process.exit(1);
}

const data = {
  ...loadAllData(),
  portrait: loadPortrait(),
};

const modules = CARD_MODULES.filter((m) => !args.only || args.only.includes(m.slug));
if (modules.length === 0) {
  console.error('No cards selected.');
  process.exit(2);
}

const unknown = args.only ? args.only.filter((s) => !CARD_MODULES.some((m) => m.slug === s)) : [];
if (unknown.length) {
  console.error(`Unknown card slug(s): ${unknown.join(', ')}`);
  process.exit(2);
}

log(`cards: ${modules.map((m) => m.slug).join(', ')}`);

const rows = [];
let totalBytes = 0;

for (const mod of modules) {
  for (const themeName of ['dark', 'light']) {
    const svg = mod.render({ themeName, t: THEMES[themeName], data });
    const rel = `assets/${themeName}/${mod.slug}.svg`;
    const out = resolve(ROOT, rel);
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, svg, 'utf8');
    const bytes = Buffer.byteLength(svg, 'utf8');
    totalBytes += bytes;
    rows.push({ rel, bytes });
    log(`  ${rel.padEnd(32)} ${String(bytes).padStart(7)} bytes`);
  }
}

log(`total: ${rows.length} files · ${(totalBytes / 1024).toFixed(1)} KB`);

// Compose README.md only for a full-card run. `--only` is for iterating on
// individual cards and never touches README.md (manual content stays in the
// template and scripts/config/profile.js).
if (!args.only) {
  const { content, versions } = composeReadme(ROOT);
  const readmePath = resolve(ROOT, 'README.md');
  const previous = existsSync(readmePath) ? readFileSync(readmePath, 'utf8') : null;
  if (previous !== content) {
    writeFileSync(readmePath, content, 'utf8');
    log(`README.md ${previous === null ? 'created' : 'updated'}`);
  } else {
    log('README.md unchanged');
  }
  log(
    `versions: ${Object.entries(versions)
      .map(([slug, v]) => `${slug}:${v.dark}`)
      .join(' ')}`,
  );
}

for (const row of rows) {
  if (row.bytes > SIZE_WARN_BYTES) {
    console.warn(`[size] ${row.rel} is ${Math.round(row.bytes / 1024)} KB (> ${SIZE_WARN_BYTES / 1024} KB)`);
  }
}

if (refresh) {
  const fallbacks = Object.entries(refresh.datasets).filter(([, v]) => v.status === 'fallback');
  if (fallbacks.length) {
    console.warn(`[data] fallback snapshot used for: ${fallbacks.map(([k]) => k).join(', ')}`);
  }
}
