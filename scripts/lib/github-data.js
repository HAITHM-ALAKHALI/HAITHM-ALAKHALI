/**
 * github-data.js — authentic GitHub data retrieval, snapshots and fallbacks.
 *
 * Zero dependencies: Node's built-in fetch only.
 *
 * Datasets written to data/ (all public information only — no private repos,
 * no tokens, no secrets):
 *   data/github-stats.json    profile counts, stars, PRs, issues  (REST + Search API)
 *   data/languages.json       raw language bytes per public repo    (REST Languages API)
 *   data/contributions.json   public contribution calendar + streaks (GitHub calendar endpoint)
 *
 * Refresh policy:
 *   - Each dataset is refreshed independently.
 *   - On any network/API failure the previous committed snapshot is kept and
 *     reported as a fallback (a failed refresh never corrupts the profile).
 *   - If no snapshot exists AND no network is available, generation stops.
 *   - A dataset is only rewritten when its meaningful content changes; the
 *     timestamp (fetched_at) is kept otherwise, so unchanged days produce
 *     byte-identical assets and no empty commits.
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { GITHUB } from '../config/profile.js';

const ROOT = resolve(import.meta.dirname, '..', '..');
export const DATA_DIR = resolve(ROOT, 'data');

export const DATA_FILES = Object.freeze({
  stats: 'github-stats.json',
  languages: 'languages.json',
  contributions: 'contributions.json',
});

const USER_AGENT = 'HAITHM-ALAKHALI-profile-generator';
const REQUEST_TIMEOUT_MS = 20000;

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function tokenHeaders(token) {
  const headers = { 'User-Agent': USER_AGENT, Accept: 'application/vnd.github+json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
}

async function request(url, { token, as = 'json', attempts = 3, headers = {} } = {}) {
  let lastError;
  for (let attempt = 0; attempt < attempts; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
    try {
      const res = await fetch(url, {
        headers: { ...tokenHeaders(token), ...headers },
        signal: controller.signal,
        redirect: 'follow',
      });
      if (!res.ok) {
        const err = new Error(`HTTP ${res.status} ${res.statusText} for ${url}`);
        err.status = res.status;
        if (res.status === 404) throw err;
        throw err;
      }
      return as === 'text' ? await res.text() : await res.json();
    } catch (err) {
      lastError = err;
      if (attempt < attempts - 1) await sleep(450 * (attempt + 1));
    } finally {
      clearTimeout(timer);
    }
  }
  throw lastError;
}

function api(path) {
  return `${GITHUB.apiBase}${path}`;
}

/* ── Snapshot helpers ──────────────────────────────────────── */

export function snapshotPath(key) {
  return resolve(DATA_DIR, DATA_FILES[key]);
}

function readSnapshot(key) {
  const path = snapshotPath(key);
  if (!existsSync(path)) return null;
  try {
    return JSON.parse(readFileSync(path, 'utf8'));
  } catch {
    return null;
  }
}

function stableContent(value) {
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    const out = {};
    for (const key of Object.keys(value).sort()) {
      if (key === 'fetched_at') continue;
      out[key] = stableContent(value[key]);
    }
    return out;
  }
  if (Array.isArray(value)) return value.map(stableContent);
  return value;
}

/** Write snapshot only when meaningful content changed. Returns 'created' | 'updated' | 'unchanged'. */
function saveSnapshot(key, freshContent) {
  mkdirSync(DATA_DIR, { recursive: true });
  const path = snapshotPath(key);
  const existing = readSnapshot(key);
  if (existing) {
    const same = JSON.stringify(stableContent(existing)) === JSON.stringify(stableContent(freshContent));
    if (same) return 'unchanged';
    writeFileSync(
      path,
      `${JSON.stringify({ ...freshContent, fetched_at: new Date().toISOString() }, null, 2)}\n`,
      'utf8',
    );
    return 'updated';
  }
  writeFileSync(
    path,
    `${JSON.stringify({ ...freshContent, fetched_at: new Date().toISOString() }, null, 2)}\n`,
    'utf8',
  );
  return 'created';
}

/* ── Fetch: repositories + stats ───────────────────────────── */

async function fetchRepositoryList(token) {
  const all = [];
  for (let page = 1; page <= 5; page++) {
    const batch = await request(
      api(`/users/${GITHUB.login}/repos?per_page=100&type=owner&sort=pushed&page=${page}`),
      { token },
    );
    if (!Array.isArray(batch)) throw new Error('Unexpected repositories response');
    all.push(...batch);
    if (batch.length < 100) break;
  }
  return all;
}

function compactRepos(repos) {
  return repos.map((repo) => ({
    name: repo.name,
    fork: Boolean(repo.fork),
    archived: Boolean(repo.archived),
    stars: Number(repo.stargazers_count ?? 0),
    forks: Number(repo.forks_count ?? 0),
    language: repo.language ?? null,
    pushed_at: repo.pushed_at ?? null,
  }));
}

async function fetchSearchTotal(query, token) {
  const data = await request(
    api(`/search/issues?q=${encodeURIComponent(query)}&per_page=1`),
    { token },
  );
  if (typeof data?.total_count !== 'number') throw new Error('Unexpected search response');
  return data.total_count;
}

async function fetchStats({ token }) {
  const profile = await request(api(`/users/${GITHUB.login}`), { token });
  const repos = await fetchRepositoryList(token);
  const queryBase = `author:${GITHUB.login}`;
  const [pullRequests, issues] = await Promise.all([
    fetchSearchTotal(`${queryBase} type:pr`, token),
    fetchSearchTotal(`${queryBase} type:issue`, token),
  ]);

  const content = {
    login: GITHUB.login,
    profile: {
      public_repos: profile.public_repos,
      public_gists: profile.public_gists,
      followers: profile.followers,
      following: profile.following,
      created_at: profile.created_at,
    },
    repositories: {
      public_count: repos.length,
      stars_received: repos.reduce((sum, r) => sum + Number(r.stargazers_count ?? 0), 0),
      forks_received: repos.reduce((sum, r) => sum + Number(r.forks_count ?? 0), 0),
      list: compactRepos(repos),
    },
    pull_requests: {
      authored_total: pullRequests,
      source: 'GitHub Search API',
      query: `${queryBase} type:pr`,
    },
    issues: {
      authored_total: issues,
      source: 'GitHub Search API',
      query: `${queryBase} type:issue`,
    },
  };
  return { content, repos };
}

/* ── Fetch: languages ──────────────────────────────────────── */

async function fetchLanguages({ token, repos }) {
  const repoList = repos ?? (await fetchRepositoryList(token));
  const perRepo = {};
  const totals = {};
  const withData = [];
  const withoutData = [];

  for (const repo of repoList) {
    const langs = await request(api(`/repos/${GITHUB.login}/${repo.name}/languages`), { token });
    const entries = Object.entries(langs ?? {}).filter(([, bytes]) => Number(bytes) > 0);
    if (entries.length === 0) {
      withoutData.push(repo.name);
      continue;
    }
    withData.push(repo.name);
    perRepo[repo.name] = Object.fromEntries(
      entries.sort((a, b) => b[1] - a[1]).map(([name, bytes]) => [name, Number(bytes)]),
    );
    for (const [name, bytes] of entries) {
      totals[name] = (totals[name] ?? 0) + Number(bytes);
    }
  }

  const sortedTotals = Object.fromEntries(
    Object.entries(totals).sort((a, b) => b[1] - a[1]),
  );

  return {
    login: GITHUB.login,
    public_repositories: repoList.length,
    repos_with_language_data: withData.sort(),
    repos_without_language_data: withoutData.sort(),
    per_repo: perRepo,
    totals: sortedTotals,
    total_bytes: Object.values(sortedTotals).reduce((a, b) => a + b, 0),
  };
}

/* ── Fetch: contributions calendar ─────────────────────────── */

/** Parse GitHub's public contribution calendar fragment for one year. */
export function parseCalendarHtml(html, year) {
  const tips = new Map();
  for (const m of html.matchAll(/<tool-tip[^>]*for="([^"]+)"[^>]*>([^<]*)<\/tool-tip>/g)) {
    tips.set(m[1], m[2]);
  }
  const days = [];
  for (const m of html.matchAll(/<td\b[^>]*data-date="[^"]+"[^>]*>/g)) {
    const tag = m[0];
    const id = tag.match(/\bid="([^"]+)"/)?.[1];
    const date = tag.match(/data-date="([^"]+)"/)?.[1];
    const level = Number(tag.match(/data-level="(\d+)"/)?.[1] ?? 0);
    if (!date || !date.startsWith(`${year}-`)) continue;
    const tip = (id && tips.get(id)) || '';
    const countMatch = tip.match(/(\d+)\s+contribution/);
    const count = countMatch ? Number(countMatch[1]) : 0;
    days.push({ date, count, level: Math.max(0, Math.min(4, level)) });
  }
  days.sort((a, b) => a.date.localeCompare(b.date));
  return days;
}

function addDays(dateStr, delta) {
  const d = new Date(`${dateStr}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + delta);
  return d.toISOString().slice(0, 10);
}

/** Yemen local date (UTC+3) — matches the profile's stated timezone. */
export function localDateString(now = new Date()) {
  return new Date(now.getTime() + 3 * 3600 * 1000).toISOString().slice(0, 10);
}

export function summarizeContributions(days, { asOf, accountCreated }) {
  const byDate = new Map(days.map((d) => [d.date, d]));
  const past = days.filter((d) => d.date <= asOf);
  const createdDate = typeof accountCreated === 'string' ? accountCreated.slice(0, 10) : null;

  const yearMap = new Map();
  for (const day of past) {
    const year = Number(day.date.slice(0, 4));
    let entry = yearMap.get(year);
    if (!entry) {
      entry = { year, total: 0, active_days: 0, best_day: null };
      yearMap.set(year, entry);
    }
    entry.total += day.count;
    if (day.count > 0) entry.active_days += 1;
    if (!entry.best_day || day.count > entry.best_day.count) {
      entry.best_day = { date: day.date, count: day.count };
    }
  }
  if (createdDate) {
    const createdYear = Number(createdDate.slice(0, 4));
    if (!yearMap.has(createdYear)) {
      yearMap.set(createdYear, { year: createdYear, total: 0, active_days: 0, best_day: null });
    }
  }
  const years = [...yearMap.values()].sort((a, b) => a.year - b.year);

  // Longest streak across every recorded day.
  let longest = { days: 0, start: null, end: null };
  let run = 0;
  let runStart = null;
  for (const day of past) {
    if (day.count > 0) {
      if (run === 0) runStart = day.date;
      run += 1;
      if (run > longest.days) longest = { days: run, start: runStart, end: day.date };
    } else {
      run = 0;
      runStart = null;
    }
  }

  // Current streak: counts back from today if today has contributions, else
  // from yesterday. A zero-streak is reported honestly (never hidden).
  let current = 0;
  let currentStart = null;
  let currentEnd = null;
  let cursor = (byDate.get(asOf)?.count ?? 0) > 0 ? asOf : addDays(asOf, -1);
  while ((byDate.get(cursor)?.count ?? 0) > 0) {
    if (currentEnd === null) currentEnd = cursor;
    currentStart = cursor;
    current += 1;
    cursor = addDays(cursor, -1);
  }

  let lastActiveOn = null;
  for (let i = past.length - 1; i >= 0; i--) {
    if (past[i].count > 0) {
      lastActiveOn = past[i].date;
      break;
    }
  }

  return {
    as_of: asOf,
    account_created: createdDate,
    years,
    lifetime_total: years.reduce((sum, y) => sum + y.total, 0),
    active_days: years.reduce((sum, y) => sum + y.active_days, 0),
    longest_streak: longest,
    current_streak: {
      days: current,
      start: currentStart,
      end: currentEnd,
      last_active_on: lastActiveOn,
    },
  };
}

async function fetchContributions({ token, accountCreated, asOf }) {
  const createdDate = accountCreated.slice(0, 10);
  const startYear = Number(createdDate.slice(0, 4));
  const endYear = Number(asOf.slice(0, 4));
  const days = [];

  for (let year = startYear; year <= endYear; year++) {
    const html = await request(GITHUB.calendarUrl(`${year}-01-01`, `${year}-12-31`), {
      token,
      as: 'text',
      headers: { Accept: 'text/html' },
    });
    const parsed = parseCalendarHtml(html, year).filter((d) => d.date >= createdDate);
    if (parsed.length === 0) throw new Error(`No contribution cells parsed for ${year}`);
    days.push(...parsed);
  }

  // De-duplicate and keep chronological order.
  const byDate = new Map(days.map((d) => [d.date, d]));
  const sortedDays = [...byDate.values()].sort((a, b) => a.date.localeCompare(b.date));
  const summary = summarizeContributions(sortedDays, { asOf, accountCreated: createdDate });

  return {
    login: GITHUB.login,
    ...summary,
    days: sortedDays.map((d) => [d.date, d.count, d.level]),
  };
}

/* ── Public loaders ────────────────────────────────────────── */

function requireSnapshot(key) {
  const snapshot = readSnapshot(key);
  if (!snapshot) {
    throw new Error(
      `Missing data snapshot ${DATA_FILES[key]}. Run without --offline once (needs network) to create it.`,
    );
  }
  return snapshot;
}

export function loadStats() {
  return requireSnapshot('stats');
}

export function loadLanguages() {
  return requireSnapshot('languages');
}

export function loadContributions() {
  return requireSnapshot('contributions');
}

export function loadAllData() {
  return {
    stats: loadStats(),
    languages: loadLanguages(),
    contributions: loadContributions(),
  };
}

/* ── Orchestrated refresh ──────────────────────────────────── */

/**
 * Refresh all datasets with per-dataset fallback to committed snapshots.
 * @param {{ token?: string, offline?: boolean, now?: Date, log?: Function }} options
 */
export async function refreshData({ token, offline = false, now = new Date(), log = () => {} } = {}) {
  const summary = { offline, datasets: {} };

  if (offline) {
    for (const key of Object.keys(DATA_FILES)) {
      const snapshot = readSnapshot(key);
      if (!snapshot) {
        throw new Error(`Offline mode requires ${DATA_FILES[key]} to already exist.`);
      }
      summary.datasets[key] = { status: 'snapshot' };
    }
    return summary;
  }

  const asOf = localDateString(now);
  let statsFetch = null;
  let repos = null;

  // 1) Stats
  try {
    statsFetch = await fetchStats({ token });
    repos = statsFetch.repos;
    const status = saveSnapshot('stats', statsFetch.content);
    summary.datasets.stats = { status };
    log(`data/github-stats.json  ${status}`);
  } catch (err) {
    if (!readSnapshot('stats')) throw new Error(`Cannot fetch GitHub stats and no snapshot exists: ${err.message}`);
    summary.datasets.stats = { status: 'fallback', error: err.message };
    log(`data/github-stats.json  fallback to snapshot (${err.message})`);
  }

  // 2) Languages
  try {
    const languages = await fetchLanguages({ token, repos });
    const status = saveSnapshot('languages', languages);
    summary.datasets.languages = { status };
    log(`data/languages.json     ${status}`);
  } catch (err) {
    if (!readSnapshot('languages')) throw new Error(`Cannot fetch languages and no snapshot exists: ${err.message}`);
    summary.datasets.languages = { status: 'fallback', error: err.message };
    log(`data/languages.json     fallback to snapshot (${err.message})`);
  }

  // 3) Contributions
  try {
    const existingStats = statsFetch?.content ?? readSnapshot('stats');
    const accountCreated = existingStats?.profile?.created_at ?? readSnapshot('contributions')?.account_created;
    if (!accountCreated) throw new Error('Account creation date is unknown');
    const contributions = await fetchContributions({ token, accountCreated, asOf });
    const status = saveSnapshot('contributions', contributions);
    summary.datasets.contributions = { status };
    log(`data/contributions.json ${status}`);
  } catch (err) {
    if (!readSnapshot('contributions')) {
      throw new Error(`Cannot fetch contributions and no snapshot exists: ${err.message}`);
    }
    summary.datasets.contributions = { status: 'fallback', error: err.message };
    log(`data/contributions.json fallback to snapshot (${err.message})`);
  }

  return summary;
}
