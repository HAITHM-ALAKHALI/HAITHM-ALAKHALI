/**
 * Design tokens — the single visual language for every generated card.
 *
 * Two themes are produced for every card:
 *   dark  → sits natively on GitHub's dark canvas (#0d1117)
 *   light → a warm "paper" complement that keeps the gold identity readable
 *
 * Color semantics (kept identical across cards and themes):
 *   gold accent        → identity / structure / highlights
 *   contribution ramp  → real GitHub contribution volume (green = authentic heatmap)
 *   language palette   → categorical code-byte distribution (not proficiency)
 */

export const CARD = Object.freeze({
  width: 860,
  pad: 28,
  radius: 14,
  borderWidth: 1,
});

export const SPACE = Object.freeze({
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28,
  section: 36,
});

export const FONTS = Object.freeze({
  // Resolved by the viewer's browser when the SVG is shown via <img>.
  mono: "ui-monospace, 'SFMono-Regular', 'Cascadia Mono', Consolas, 'Liberation Mono', Menlo, 'DejaVu Sans Mono', monospace",
  display: "Georgia, 'Iowan Old Style', 'Palatino Linotype', 'Times New Roman', serif",
});

export const TYPE = Object.freeze({
  eyebrow: 10.5,
  label: 10,
  body: 12.5,
  bodyLarge: 14,
  small: 11,
  tiny: 9.5,
  stat: 34,
  statSmall: 24,
  title: 21,
  display: 25,
});

export const TRACKING = Object.freeze({
  eyebrow: 1.6,
  label: 1.2,
  tight: 0.2,
});

/** Shared categorical palette for the 100-square language card. */
export const LANGUAGE_COLORS = Object.freeze({
  typescript: '#C9A94F',
  php: '#7FAED6',
  python: '#7FC8A0',
  cplusplus: '#D48EB2',
  css: '#A79BE0',
  javascript: '#E3A768',
  html: '#8B949E',
});

export const THEMES = Object.freeze({
  dark: {
    name: 'dark',
    canvas: '#0D1117',
    surface: '#121922',
    surfaceRaised: '#161E29',
    border: '#232C38',
    borderSoft: '#1A222D',
    text: '#E6EDF3',
    textSoft: '#B7C1CC',
    muted: '#8B949E',
    faint: '#5B6673',
    hairline: '#1F2731',
    accent: '#C4A858',
    accentBright: '#E3C878',
    accentDim: '#6E5F37',
    accentWash: '#1D1A12',
    squareEmpty: '#1A212B',
    squareFaint: '#232C38',
    credit: '#8ED4AA',
    warning: '#D8BE6E',
    // GitHub's official dark contribution levels (level 0..4).
    contrib: ['#161D26', '#0E4429', '#006D32', '#26A641', '#39D353'],
    // Backdrop inside the 44x52 portrait matrix.
    portraitEmpty: '#141B24',
  },
  light: {
    name: 'light',
    canvas: '#FAF8F2',
    surface: '#F2EDE1',
    surfaceRaised: '#F6F2E8',
    border: '#DCD3BF',
    borderSoft: '#E8E1D1',
    text: '#1A2028',
    textSoft: '#3D4652',
    muted: '#5D6773',
    faint: '#8A9199',
    hairline: '#E3DBCA',
    accent: '#8A6420',
    accentBright: '#A67F2B',
    accentDim: '#D6C79E',
    accentWash: '#EFE7D2',
    squareEmpty: '#E7E0D1',
    squareFaint: '#D9D0BD',
    credit: '#1F7A4D',
    warning: '#8A6420',
    // GitHub's official light contribution levels (level 0..4).
    contrib: ['#ECE6D8', '#9BE9A8', '#40C463', '#30A14E', '#216E39'],
    portraitEmpty: '#EDE7D9',
  },
});

export function themeNames() {
  return ['dark', 'light'];
}
