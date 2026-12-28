#!/usr/bin/env node
/**
 * validate.js — deterministic checks for generated cards, data snapshots and
 * repository hygiene. Exits non-zero on any failure.
 *
 * Checks:
 *   - every registered card exists for both themes, within size budget
 *   - SVG is well-formed XML with width/height/viewBox, <title>, <desc>
 *   - no scripts, external references, images, event handlers or embedded data
 *   - dark/light pairs share geometry
 *   - SMIL animations follow the final-state-as-base contract:
 *       begin="0s", fill="freeze", valid keyTimes counts and ordering
 *   - data snapshots are internally consistent (no fabricated numbers)
 *   - language distribution fills exactly 100 squares
 *   - retained portrait artifact integrity (44x52, 12 colors; not rendered)
 *   - Card 01 is typography-first: no portrait or pixel-grid visualization
 *   - no token-like secrets in scripts, data, docs, config or generated assets
 */

import {
  existsSync,
  readFileSync,
  readdirSync,
  statSync,
} from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { CARD_MODULES } from './cards/index.js';
import { computeLanguageDistribution } from './lib/languages.js';
import { LANGUAGE_GROUPS, CARDS, IDENTITY, LINKS } from './config/profile.js';
import { contentHash, TEMPLATE_REL } from './lib/readme.js';
import { esc } from './lib/svg.js';

const ROOT = resolve(import.meta.dirname, '..');
let checks = 0;
const failures = [];

function check(condition, message) {
  checks += 1;
  if (!condition) failures.push(message);
  return condition;
}

function readJson(rel) {
  const path = resolve(ROOT, rel);
  if (!existsSync(path)) {
    check(false, `${rel} is missing`);
    return null;
  }
  try {
    return JSON.parse(readFileSync(path, 'utf8'));
  } catch (err) {
    check(false, `${rel} is not valid JSON: ${err.message}`);
    return null;
  }
}

/* ── XML well-formedness (lightweight, sufficient for generated SVG) ── */

function xmlErrors(xml) {
  const errors = [];
  const stack = [];
  let i = 0;
  while (i < xml.length) {
    const lt = xml.indexOf('<', i);
    if (lt === -1) break;
    let j = lt + 1;
    let quote = null;
    while (j < xml.length) {
      const ch = xml[j];
      if (quote) {
        if (ch === quote) quote = null;
      } else if (ch === '"' || ch === "'") {
        quote = ch;
      } else if (ch === '>') {
        break;
      }
      j += 1;
    }
    if (j >= xml.length) {
      errors.push('unterminated tag');
      break;
    }
    const raw = xml.slice(lt + 1, j);
    if (raw.startsWith('?') || raw.startsWith('!')) {
      i = j + 1;
      continue;
    }
    if (raw.startsWith('/')) {
      const name = raw.slice(1).trim();
      const open = stack.pop();
      if (open !== name) errors.push(`closing </${name}> does not match <${open}>`);
    } else {
      const selfClosing = raw.trimEnd().endsWith('/');
      const name = raw.match(/^([A-Za-z_][\w:.-]*)/)?.[1];
      if (!name) errors.push(`invalid tag <${raw.slice(0, 24)}>`);
      else if (!selfClosing) stack.push(name);
    }
    i = j + 1;
  }
  if (stack.length) errors.push(`unclosed tags: ${stack.join(', ')}`);
  if (/&(?!(amp|lt|gt|quot|apos|#\d+|#x[0-9a-fA-F]+);)/.test(xml)) {
    errors.push('unescaped ampersand');
  }
  return errors;
}

function attr(tag, name) {
  const m = tag.match(new RegExp(`\\b${name}="([^"]*)"`));
  return m ? m[1] : null;
}

/* ── 1. Generated cards ────────────────────────────────────── */

const cardMeta = new Map(CARDS.map((c) => [c.slug, c]));
const geometry = new Map();

check(
  CARDS.length === CARD_MODULES.length && CARDS.every((c, i) => c.slug === CARD_MODULES[i].slug),
  'CARDS catalogue and CARD_MODULES registry must list the same slugs in order',
);

for (const mod of CARD_MODULES) {
  const meta = cardMeta.get(mod.slug);
  check(Boolean(meta), `config CARDS is missing entry for "${mod.slug}"`);

  for (const themeName of ['dark', 'light']) {
    const rel = `assets/${themeName}/${mod.slug}.svg`;
    const path = resolve(ROOT, rel);
    if (!check(existsSync(path), `${rel} is missing (run npm run generate)`)) continue;

    const svg = readFileSync(path, 'utf8');
    const bytes = Buffer.byteLength(svg, 'utf8');
    check(bytes > 500, `${rel} is suspiciously small (${bytes} bytes)`);
    check(bytes <= 220 * 1024, `${rel} exceeds 220 KB (${Math.round(bytes / 1024)} KB)`);

    const xerrs = xmlErrors(svg);
    check(xerrs.length === 0, `${rel} is not well-formed XML: ${xerrs.join('; ')}`);

    check(svg.startsWith('<svg xmlns="http://www.w3.org/2000/svg"'), `${rel} must start with an SVG root`);
    check(svg.trimEnd().endsWith('</svg>'), `${rel} must end with </svg>`);

    const rootTag = svg.slice(0, svg.indexOf('>') + 1);
    const width = Number(attr(rootTag, 'width'));
    const height = Number(attr(rootTag, 'height'));
    const viewBox = attr(rootTag, 'viewBox');
    check(Number.isFinite(width) && width > 0, `${rel} has invalid width`);
    check(Number.isFinite(height) && height > 0, `${rel} has invalid height`);
    check(viewBox === `0 0 ${width} ${height}`, `${rel} viewBox (${viewBox}) must match width/height`);
    check(attr(rootTag, 'role') === 'img', `${rel} root must declare role="img"`);
    check(/<title>[^<]+<\/title>/.test(svg), `${rel} is missing a non-empty <title>`);
    check(/<desc>[^<]+<\/desc>/.test(svg), `${rel} is missing a non-empty <desc>`);

    // Forbidden features for GitHub <img> rendering.
    check(!/<script\b/i.test(svg), `${rel} contains <script>`);
    check(!/<foreignObject\b/i.test(svg), `${rel} contains <foreignObject>`);
    check(!/<image\b/i.test(svg), `${rel} contains an embedded <image>`);
    check(!/<iframe\b/i.test(svg), `${rel} contains an <iframe>`);
    check(!/@import/i.test(svg), `${rel} contains @import`);
    check(!/url\(\s*['"]?https?:/i.test(svg), `${rel} references an external url()`);
    check(!/javascript:/i.test(svg), `${rel} contains a javascript: URL`);
    check(!/\son[a-z]+\s*=/i.test(svg), `${rel} contains an inline event handler`);
    check(!/<style\b/i.test(svg), `${rel} contains a <style> block`);
    for (const m of svg.matchAll(/\bhref="([^"]*)"/g)) {
      check(m[1].startsWith('#'), `${rel} has a non-internal href="${m[1]}"`);
    }

    // Animation contract checks.
    for (const m of svg.matchAll(/<animate(?:Transform)?\b[^>]*>/g)) {
      const tag = m[0];
      check(attr(tag, 'begin') === '0s', `${rel}: animation must begin at 0s`);
      check(attr(tag, 'fill') === 'freeze', `${rel}: animation must use fill="freeze"`);
      const values = attr(tag, 'values');
      const keyTimes = attr(tag, 'keyTimes');
      check(Boolean(values && keyTimes && attr(tag, 'dur')), `${rel}: animation missing values/keyTimes/dur`);
      if (values && keyTimes) {
        const vCount = values.split(';').length;
        const kCount = keyTimes.split(';').length;
        check(vCount === kCount, `${rel}: animation values/keyTimes length mismatch`);
        const times = keyTimes.split(';').map(Number);
        check(
          times.every((n) => Number.isFinite(n) && n >= 0 && n <= 1) &&
            times.every((n, idx) => idx === 0 || n >= times[idx - 1]),
          `${rel}: animation keyTimes must be in [0,1] and non-decreasing (${keyTimes})`,
        );
        check(times[0] === 0 && times[times.length - 1] === 1, `${rel}: keyTimes must start at 0 and end at 1`);
      }
    }

    geometry.set(`${mod.slug}:${themeName}`, { width, height, bytes });
  }

  const dark = geometry.get(`${mod.slug}:dark`);
  const light = geometry.get(`${mod.slug}:light`);
  if (dark && light) {
    check(
      dark.width === light.width && dark.height === light.height,
      `${mod.slug}: dark/light geometry differ (${dark.width}x${dark.height} vs ${light.width}x${light.height})`,
    );
  }
}

/* ── 1b. Card 01 identity contract (typography-first) ─────── */

for (const themeName of ['dark', 'light']) {
  const rel = `assets/${themeName}/header.svg`;
  if (!check(existsSync(resolve(ROOT, rel)), `${rel} is missing`)) continue;
  const svg = readFileSync(resolve(ROOT, rel), 'utf8');
  check(
    !/portraitSq|portraitEmpty|nameSq|PIXEL GRID|44×52|44x52|pixel[- ]art/i.test(svg),
    `${rel}: identity card must not contain the pixel-art portrait or pixel-grid visualization`,
  );
  check(
    svg.includes(esc(IDENTITY.eyebrow)) &&
      svg.includes(esc(IDENTITY.fullName)) &&
      svg.includes(esc(IDENTITY.meta)),
    `${rel}: identity card is missing eyebrow, full name or meta`,
  );
  check(
    IDENTITY.nameLines.length === 2 && IDENTITY.nameLines.every((nameLine) => svg.includes(esc(nameLine))),
    `${rel}: identity card is missing the large two-line name typography`,
  );
  check(
    Array.isArray(IDENTITY.positions) &&
      IDENTITY.positions.length === 4 &&
      IDENTITY.positions.every((position) => svg.includes(esc(position.toUpperCase()))),
    `${rel}: identity card is missing the four positioning roles`,
  );
  check(
    IDENTITY.statementLines.every((statementLine) => svg.includes(esc(statementLine))),
    `${rel}: identity card is missing the engineering philosophy statement`,
  );
}

/* ── 2. Data snapshots ─────────────────────────────────────── */

const stats = readJson('data/github-stats.json');
if (stats) {
  check(typeof stats.login === 'string' && stats.login.length > 0, 'stats: login missing');
  check(typeof stats.fetched_at === 'string', 'stats: fetched_at missing');
  const p = stats.profile ?? {};
  for (const key of ['public_repos', 'public_gists', 'followers', 'following']) {
    check(Number.isInteger(p[key]) && p[key] >= 0, `stats: profile.${key} must be a non-negative integer`);
  }
  check(typeof p.created_at === 'string' && /^\d{4}-\d{2}-\d{2}/.test(p.created_at), 'stats: created_at invalid');
  check(
    Number.isInteger(stats.repositories?.stars_received) && stats.repositories.stars_received >= 0,
    'stats: repositories.stars_received invalid',
  );
  check(
    stats.repositories?.public_count === p.public_repos,
    'stats: repositories.public_count should equal profile.public_repos',
  );
  for (const key of ['pull_requests', 'issues']) {
    const value = stats[key]?.authored_total;
    check(value === null || (Number.isInteger(value) && value >= 0), `stats: ${key}.authored_total invalid`);
  }
}

const languages = readJson('data/languages.json');
if (languages) {
  const totals = languages.totals ?? {};
  const sum = Object.values(totals).reduce((a, b) => a + b, 0);
  check(sum > 0, 'languages: totals are empty');
  check(sum === languages.total_bytes, 'languages: totals must sum to total_bytes');
  check(
    Array.isArray(languages.repos_with_language_data) && languages.repos_with_language_data.length > 0,
    'languages: repos_with_language_data empty',
  );
  const perRepoSum = Object.values(languages.per_repo ?? {})
    .flatMap((langs) => Object.values(langs))
    .reduce((a, b) => a + b, 0);
  check(perRepoSum === languages.total_bytes, 'languages: per_repo bytes must sum to total_bytes');
  const dist = computeLanguageDistribution(totals, LANGUAGE_GROUPS);
  const squares = dist.rows.reduce((a, r) => a + r.squares, 0);
  check(squares === 100, `languages: distribution must allocate 100 squares (got ${squares})`);
  const rawSum = dist.rows.reduce((a, r) => a + r.rawPct, 0);
  check(Math.abs(rawSum - 100) < 0.001, `languages: raw percentages must sum to 100 (got ${rawSum})`);
}

const contributions = readJson('data/contributions.json');
if (contributions) {
  const days = contributions.days ?? [];
  check(Array.isArray(days) && days.length > 0, 'contributions: days missing');
  const dates = days.map((d) => d[0]);
  const sorted = [...dates].sort();
  check(JSON.stringify(dates) === JSON.stringify(sorted), 'contributions: days must be chronological');
  check(new Set(dates).size === dates.length, 'contributions: duplicate day entries');
  const daySum = days.reduce((a, d) => a + d[1], 0);
  check(daySum === contributions.lifetime_total, 'contributions: lifetime_total must equal sum of days');
  for (const year of contributions.years ?? []) {
    const yearSum = days
      .filter((d) => d[0].startsWith(`${year.year}-`))
      .reduce((a, d) => a + d[1], 0);
    check(yearSum === year.total, `contributions: ${year.year} total mismatch (${year.total} vs ${yearSum})`);
  }
  const yearsSum = (contributions.years ?? []).reduce((a, y) => a + y.total, 0);
  check(yearsSum === contributions.lifetime_total, 'contributions: years must sum to lifetime_total');
  check(days.every((d) => d[2] >= 0 && d[2] <= 4), 'contributions: day level out of range 0..4');
  check(
    /^\d{4}-\d{2}-\d{2}$/.test(contributions.as_of ?? ''),
    'contributions: as_of must be an ISO date',
  );
  check(
    (contributions.longest_streak?.days ?? 0) >= (contributions.current_streak?.days ?? 0),
    'contributions: current streak cannot exceed longest streak',
  );
}

const portrait = readJson('data/portrait.json');
if (portrait) {
  check(portrait.cols === 44 && portrait.rows === 52, 'portrait: grid must be 44x52');
  check(Array.isArray(portrait.palette) && portrait.palette.length === 12, 'portrait: palette must have 12 colors');
  check(
    portrait.palette.every((hex) => /^#[0-9A-F]{6}$/.test(hex)),
    'portrait: palette entries must be uppercase hex',
  );
  check(Array.isArray(portrait.grid) && portrait.grid.length === 52, 'portrait: grid must have 52 rows');
  const valid = new Set('.0123456789abcdef');
  for (const [r, line] of (portrait.grid ?? []).entries()) {
    check(line.length === 44, `portrait: row ${r} must have 44 cells`);
    check([...line].every((ch) => valid.has(ch)), `portrait: row ${r} contains an invalid cell`);
    check(
      [...line].every((ch) => ch === '.' || parseInt(ch, 16) < portrait.palette.length),
      `portrait: row ${r} references a missing palette index`,
    );
  }
  const fg = [...(portrait.grid ?? []).join('')].filter((ch) => ch !== '.').length;
  check(fg === portrait.stats?.portraitCells, 'portrait: foreground count mismatch');
}

/* ── 2b. README structure, asset hashes, links ─────────────── */

const readmePath = resolve(ROOT, 'README.md');
if (check(existsSync(readmePath), 'README.md is missing')) {
  const readme = readFileSync(readmePath, 'utf8');

  check(existsSync(resolve(ROOT, TEMPLATE_REL)), `${TEMPLATE_REL} is missing`);
  check(!/\{\{CARD:|\{\{LINKS_ROW\}\}/.test(readme), 'README contains unresolved template placeholders');
  check(
    !/<script\b|<style\b|javascript:|<iframe\b|\son[a-z]+\s*=/i.test(readme),
    'README contains unsupported HTML or JavaScript',
  );

  const allowedTags = new Set(['p', 'picture', 'source', 'img', 'a']);
  for (const m of readme.matchAll(/<\/?([a-zA-Z][a-zA-Z0-9]*)\b/g)) {
    check(allowedTags.has(m[1]), `README contains disallowed tag <${m[1]}>`);
  }

  const expectedSlugs = CARDS.map((c) => c.slug);
  const pictureBlocks = [...readme.matchAll(/<picture>[\s\S]*?<\/picture>/g)].map((m) => m[0]);
  check(
    pictureBlocks.length === expectedSlugs.length,
    `README must contain exactly ${expectedSlugs.length} <picture> blocks (found ${pictureBlocks.length})`,
  );

  const seen = new Map();
  for (const block of pictureBlocks) {
    const dark = block.match(
      /<source media="\(prefers-color-scheme: dark\)" srcset="assets\/dark\/([a-z-]+)\.svg\?v=([0-9a-f]{8})" \/>/,
    );
    const light = block.match(
      /<img src="assets\/light\/([a-z-]+)\.svg\?v=([0-9a-f]{8})" alt="([^"]*)" width="860" \/>/,
    );
    if (!check(Boolean(dark && light), 'README has a malformed <picture> block')) continue;

    const slug = dark[1];
    check(slug === light[1], `README dark/light slug mismatch for "${slug}"`);
    check(expectedSlugs.includes(slug), `README references unknown card slug "${slug}"`);
    check(!seen.has(slug), `README duplicates card "${slug}"`);
    seen.set(slug, { darkHash: dark[2], lightHash: light[2], alt: light[3] });

    for (const [theme, rel, hash] of [
      ['dark', `assets/dark/${slug}.svg`, dark[2]],
      ['light', `assets/light/${slug}.svg`, light[2]],
    ]) {
      const p = resolve(ROOT, rel);
      if (check(existsSync(p), `README references missing asset ${rel}`)) {
        const actual = contentHash(readFileSync(p, 'utf8'));
        check(actual === hash, `${rel}: README version hash ${hash} does not match asset content ${actual}`);
      }
    }
    check(light[3].trim().length > 0, `README card "${slug}" has an empty alt attribute`);
  }

  const ordered = [...seen.keys()];
  check(
    JSON.stringify(ordered) === JSON.stringify(expectedSlugs),
    `README card order does not match CARDS order (${ordered.join(', ')})`,
  );

  const images = [...readme.matchAll(/<img\b[^>]*src="([^"]+)"/g)].map((m) => m[1]);
  check(
    images.length === expectedSlugs.length,
    `README must contain exactly ${expectedSlugs.length} images (found ${images.length})`,
  );
  for (const src of images) {
    check(src.startsWith('assets/light/'), `README contains a non-card or project image: ${src}`);
  }

  // HTML anchor link row: exactly six unique, verified destinations.
  const anchors = [...readme.matchAll(/<a href="([^"]+)">([^<]+)<\/a>/g)].map((m) => ({
    url: m[1],
    label: m[2],
  }));
  const expectedUrls = LINKS.map((l) => l.url);
  check(anchors.length === 6, `README must contain exactly 6 primary links (found ${anchors.length})`);
  check(
    new Set(anchors.map((a) => a.url)).size === anchors.length,
    'README contains duplicate link targets',
  );
  check(
    JSON.stringify(anchors.map((a) => a.url)) === JSON.stringify(expectedUrls),
    'README link row does not match verified LINKS config order',
  );
  check(
    (readme.match(/<p align="center">/g) ?? []).length === 1,
    'README must contain exactly one Markdown link row paragraph',
  );
  for (const anchor of anchors) {
    check(anchor.label.trim().length > 0, 'README link has an empty label');
    if (anchor.url.startsWith('mailto:')) {
      check(/^mailto:[^@\s]+@[^@\s]+\.[^@\s]+$/.test(anchor.url), `README mailto is invalid: ${anchor.url}`);
    } else {
      let valid = false;
      try {
        valid = new URL(anchor.url).protocol === 'https:';
      } catch {
        valid = false;
      }
      check(valid, `README link target is not a valid https URL: ${anchor.url}`);
    }
  }
}

/* ── 2c. GitHub Actions workflow ───────────────────────────── */

const workflowPath = resolve(ROOT, '.github/workflows/profile.yml');
if (check(existsSync(workflowPath), '.github/workflows/profile.yml is missing')) {
  const wf = readFileSync(workflowPath, 'utf8');

  check(!/\t/.test(wf), 'workflow must not use tab indentation');
  check(/^name:\s+\S/m.test(wf), 'workflow is missing a name');
  check(/^on:\s*$/m.test(wf), 'workflow is missing the on: block');
  check(/schedule:/.test(wf), 'workflow is missing a schedule block');
  check(
    /cron:\s*['"]?\d+\s+\d+\s+\*\s+\*\s+\*['"]?/.test(wf),
    'workflow must define a daily cron schedule (minute hour * * *)',
  );
  check(/workflow_dispatch:/.test(wf), 'workflow must support manual dispatch');
  check(/^\s*jobs:\s*$/m.test(wf), 'workflow is missing the jobs: block');
  check(/concurrency:\s*\n\s*group:\s*profile-assets/.test(wf), 'workflow should use the profile-assets concurrency group');

  const permsBlock = wf.match(/^permissions:\s*\n((?:\s{2,}.+\n?)*)/m)?.[1] ?? '';
  const permKeys = [...permsBlock.matchAll(/^\s+([a-z-]+):/gm)].map((m) => m[1]);
  check(
    permKeys.length === 1 && permKeys[0] === 'contents',
    `workflow must declare only the contents permission (found ${permKeys.join(', ') || 'none'})`,
  );
  check(/^\s+contents:\s+write\s*$/m.test(permsBlock), 'workflow contents permission must be write (for bot pushes)');

  const CHECKOUT_PIN = 'actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1'; // v7.0.1
  const SETUP_NODE_PIN = 'actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce'; // v7.2.0
  const uses = [...wf.matchAll(/^\s*uses:\s*(.+)$/gm)].map((m) => m[1].trim());
  for (const raw of uses) {
    const action = raw.split('#')[0].trim();
    check(
      action === CHECKOUT_PIN || action === SETUP_NODE_PIN,
      `workflow uses a third-party or unpinned action: ${raw}`,
    );
  }
  check(
    new RegExp(`${CHECKOUT_PIN.replace('/', '\\/')}\\s+#\\s+v7\\.0\\.1`).test(wf),
    'workflow must pin actions/checkout to v7.0.1 by commit SHA',
  );
  check(
    new RegExp(`${SETUP_NODE_PIN.replace('/', '\\/')}\\s+#\\s+v7\\.2\\.0`).test(wf),
    'workflow must pin actions/setup-node to v7.2.0 by commit SHA',
  );
  check(/node-version:\s*24/.test(wf), 'workflow must pin Node.js 24');
  check(/fetch-depth:\s*0/.test(wf), 'workflow must fetch full history for safe rebase retries');
  check(/^\s*timeout-minutes:\s*10\s*$/m.test(wf), 'workflow job must declare a 10-minute timeout');
  check(/run:\s*node scripts\/generate\.js/.test(wf), 'workflow must run scripts/generate.js');
  check(/run:\s*node scripts\/validate\.js/.test(wf), 'workflow must run scripts/validate.js before committing');
  check(/git add README\.md assets data/.test(wf), 'workflow must stage only generated README/assets/data');
  check(/git diff --cached --quiet/.test(wf), 'workflow must skip empty commits and skip push when unchanged');
  check(/git push origin HEAD:main/.test(wf), 'workflow must push generated commits explicitly to main');
  check(!/--force|git push\s+-f\b/.test(wf), 'workflow must never force-push');
  check(/git rebase origin\/main/.test(wf), 'workflow must rebase on origin/main before retrying a failed push');
  check(/github-actions\[bot\]/.test(wf), 'workflow commits must be authored as github-actions[bot]');

  const pkgPath = resolve(ROOT, 'package.json');
  if (check(existsSync(pkgPath), 'package.json is missing')) {
    const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'));
    const engine = String(pkg.engines?.node ?? '');
    check(
      /^>=\s*24(\.|\s|$)/.test(engine),
      `package.json engines.node must require Node.js >=24 (found "${engine}")`,
    );
  }

  const secretRefs = [...wf.matchAll(/secrets\.([A-Z0-9_]+)/g)].map((m) => m[1]);
  for (const ref of secretRefs) {
    check(ref === 'GITHUB_TOKEN', `workflow references an unexpected secret: ${ref}`);
  }
}

/* ── 3. Secrets scan ───────────────────────────────────────── */

const SECRET_PATTERNS = [
  /gh[pousr]_[A-Za-z0-9]{30,}/,
  /github_pat_[A-Za-z0-9_]{20,}/,
  /AKIA[0-9A-Z]{16}/,
  /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
];

// Exclusions are limited to dependencies (.git), installed packages
// (node_modules) and local-only previews (gitignored), which are not published.
function walk(dir, out = []) {
  if (!existsSync(dir)) return out;
  for (const entry of readdirSync(dir)) {
    if (entry === 'node_modules' || entry === '.git' || entry === 'previews') continue;
    const full = join(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) walk(full, out);
    else if (/\.(js|mjs|json|md|svg|yml|yaml|ps1|txt)$/.test(entry) || entry === '.gitignore') out.push(full);
  }
  return out;
}

const scanned = [
  ...walk(resolve(ROOT, 'scripts')),
  ...walk(resolve(ROOT, 'data')),
  ...walk(resolve(ROOT, 'assets')),
  ...walk(resolve(ROOT, '.github')),
  ...walk(resolve(ROOT, 'docs')),
  resolve(ROOT, 'README.md'),
  resolve(ROOT, 'package.json'),
  resolve(ROOT, '.gitignore'),
].filter((p) => existsSync(p));

for (const file of scanned) {
  const text = readFileSync(file, 'utf8');
  for (const pattern of SECRET_PATTERNS) {
    if (pattern.test(text)) {
      check(false, `possible secret in ${relative(ROOT, file)}`);
    }
  }
}

/* ── Summary ───────────────────────────────────────────────── */

const cardList = CARD_MODULES.map((m) => m.slug).join(', ');
if (failures.length) {
  console.error(`\nFAIL — ${failures.length} of ${checks} checks failed (cards: ${cardList})`);
  for (const f of failures) console.error(`  ✗ ${f}`);
  process.exit(1);
}

const sizes = [...geometry.entries()].map(([key, g]) => `${key}=${(g.bytes / 1024).toFixed(1)}KB`).join(' ');
console.log(`PASS — ${checks} checks · cards: ${cardList}`);
console.log(`sizes: ${sizes}`);
console.log(`files scanned for secrets: ${scanned.length}`);
