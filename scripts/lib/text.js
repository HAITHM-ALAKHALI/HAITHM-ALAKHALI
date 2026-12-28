/**
 * text.js — deterministic text layout helpers for generated cards.
 */

/** Estimated monospace advance width (0.605em per glyph, conservative). */
export function estMonoWidth(text, fontSize, tracking = 0) {
  return String(text).length * fontSize * 0.605 + Math.max(0, String(text).length - 1) * tracking;
}

/** Greedy word wrap by character budget. Deterministic, no dependencies. */
export function wrapText(text, maxChars) {
  const words = String(text).split(/\s+/).filter(Boolean);
  const lines = [];
  let line = '';
  for (const word of words) {
    if (!line.length) {
      line = word;
    } else if (line.length + 1 + word.length <= maxChars) {
      line += ` ${word}`;
    } else {
      lines.push(line);
      line = word;
    }
  }
  if (line.length) lines.push(line);
  return lines;
}

/** Strip protocol, www. and trailing slash for a compact, authentic link label. */
export function displayUrl(url) {
  return String(url)
    .replace(/^https?:\/\//i, '')
    .replace(/^www\./i, '')
    .replace(/\/$/, '');
}
