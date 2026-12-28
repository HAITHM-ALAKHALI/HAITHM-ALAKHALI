/**
 * languages.js — turn raw GitHub language byte counts into the 100-square
 * visualization used by Card 05.
 *
 * Rules (documented on the card itself):
 *   - Related entries are grouped first via config LANGUAGE_GROUPS
 *     (Blade → PHP, Jupyter Notebook → Python, C → C++).
 *   - Raw byte shares are converted to 100 squares with the largest-remainder
 *     (Hamilton) method so the displayed integer percentages always sum to 100.
 *   - Byte share measures code volume, never development time or proficiency.
 */

export function computeLanguageDistribution(totals = {}, groups = []) {
  const totalBytes = Object.values(totals).reduce((sum, bytes) => sum + bytes, 0);
  const known = new Set(groups.flatMap((g) => g.members));
  const otherBytes = Object.entries(totals)
    .filter(([name]) => !known.has(name))
    .reduce((sum, [, bytes]) => sum + bytes, 0);

  const rows = groups.map((group) => {
    const bytes = group.members.reduce((sum, name) => sum + (totals[name] ?? 0), 0);
    return {
      key: group.key,
      label: group.label,
      note: group.note ?? '',
      colorKey: group.colorKey ?? group.key,
      bytes,
      rawPct: totalBytes > 0 ? (bytes / totalBytes) * 100 : 0,
    };
  });

  if (otherBytes > 0) {
    rows.push({
      key: 'other',
      label: 'Other',
      note: 'unclassified entries',
      colorKey: 'other',
      bytes: otherBytes,
      rawPct: totalBytes > 0 ? (otherBytes / totalBytes) * 100 : 0,
    });
  }

  // Largest-remainder allocation of exactly 100 squares.
  const quotas = rows.map((row) => row.rawPct);
  const squares = quotas.map((q) => Math.floor(q));
  let remaining = 100 - squares.reduce((a, b) => a + b, 0);
  if (remaining > 0) {
    const order = rows
      .map((_, i) => i)
      .sort((a, b) => {
        const remA = quotas[a] - squares[a];
        const remB = quotas[b] - squares[b];
        if (Math.abs(remB - remA) > 1e-9) return remB - remA;
        if (Math.abs(quotas[b] - quotas[a]) > 1e-9) return quotas[b] - quotas[a];
        return rows[a].key.localeCompare(rows[b].key);
      });
    let cursor = 0;
    while (remaining > 0 && order.length > 0) {
      squares[order[cursor % order.length]] += 1;
      remaining -= 1;
      cursor += 1;
    }
  } else if (remaining < 0) {
    // Floating-point safety: remove from the smallest remainders that have squares.
    const order = rows
      .map((_, i) => i)
      .filter((i) => squares[i] > 0)
      .sort((a, b) => quotas[a] - squares[a] - (quotas[b] - squares[b]));
    let cursor = 0;
    while (remaining < 0 && order.length > 0) {
      squares[order[cursor % order.length]] -= 1;
      remaining += 1;
      cursor += 1;
    }
  }

  return {
    totalBytes,
    otherBytes,
    rows: rows.map((row, i) => ({
      ...row,
      squares: squares[i],
      normalizedPct: squares[i],
    })),
  };
}
