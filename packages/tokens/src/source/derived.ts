import { HUE_NAMES } from './palette.ts';
import { type ColorExpr, cssVar, literal, mix, relative } from './themes.ts';

export type DerivedColorEntry = {
  /** CSS variable suffix after `--color-` */
  cssName: string;
  /** Recipe in terms of theme roles or earlier derived `--color-*` tokens */
  expr: ColorExpr;
  /** Optional inline comment for web CSS parity */
  comment?: string;
};

const TRANSPARENT = literal('transparent');

function hueTriadEntries(name: string, bgPct: number, hoverPct = 20): DerivedColorEntry[] {
  const base = cssVar(`color-${name}`);
  return [
    { cssName: `${name}-bg`, expr: mix('oklch', base, bgPct, TRANSPARENT) },
    { cssName: `${name}-ink`, expr: base },
    { cssName: `${name}-hover`, expr: mix('oklch', base, hoverPct, TRANSPARENT) },
  ];
}

/**
 * Theme-role `--color-*` pass-throughs exposed in Tailwind `@theme static`.
 */
export const THEME_COLOR_UTILITIES: readonly DerivedColorEntry[] = [
  { cssName: 'surface-0', expr: cssVar('surface-0') },
  { cssName: 'surface-1', expr: cssVar('surface-1') },
  { cssName: 'surface-2', expr: cssVar('surface-2') },
  { cssName: 'surface-3', expr: cssVar('surface-3') },
  { cssName: 'surface-4', expr: cssVar('surface-4') },
  { cssName: 'content-0', expr: cssVar('content-0') },
  { cssName: 'content-1', expr: cssVar('content-1') },
  { cssName: 'content-2', expr: cssVar('content-2') },
  { cssName: 'content-3', expr: cssVar('content-3') },
  { cssName: 'content-4', expr: cssVar('content-4') },
  { cssName: 'edge', expr: cssVar('edge') },
  { cssName: 'edge-muted', expr: cssVar('edge-muted') },
  { cssName: 'accent', expr: cssVar('accent') },
  { cssName: 'accent-contrast', expr: cssVar('accent-contrast') },
  {
    cssName: 'accent-contrast-muted',
    expr: relative(cssVar('accent-contrast'), { l: 'l', alpha: 0.7 }),
  },
  ...HUE_NAMES.map((hue) => ({ cssName: hue, expr: cssVar(hue) })),
];

/**
 * Semantic roles shared by both themes (`tokens.css` `@theme static`).
 */
export const SEMANTIC_COLOR_TOKENS: readonly DerivedColorEntry[] = [
  { cssName: 'surface', expr: cssVar('layer-surface') },
  { cssName: 'inset', expr: cssVar('layer-inset') },
  { cssName: 'ink', expr: cssVar('color-content-0') },
  { cssName: 'ink-muted', expr: cssVar('color-content-1') },
  { cssName: 'ink-subtle', expr: cssVar('color-content-2') },
  { cssName: 'ink-disabled', expr: cssVar('color-content-3') },
  { cssName: 'ink-placeholder', expr: cssVar('color-content-4') },
  { cssName: 'link', expr: cssVar('color-accent') },
  { cssName: 'link-hover', expr: cssVar('color-accent') },
  { cssName: 'link-visited', expr: cssVar('color-accent') },
  { cssName: 'page', expr: cssVar('color-surface-0') },
  { cssName: 'panel', expr: cssVar('color-surface-1') },
  { cssName: 'dialog', expr: cssVar('dialog') },
  { cssName: 'menu', expr: cssVar('menu') },
  {
    cssName: 'menu-glass',
    expr: mix('oklch', cssVar('color-menu'), 88, TRANSPARENT),
    comment:
      'Touch surfaces keep their translucent fill; desktop overrides it below\n     while retaining the shared glass rim and shadow.',
  },
  { cssName: 'tooltip', expr: cssVar('color-surface-2') },
  {
    cssName: 'tooltip-failure',
    expr: mix('oklch', cssVar('color-failure'), 15, cssVar('color-tooltip')),
    comment:
      'A danger callout: the failure hue as a 15% tint over the tooltip surface,\n     solid so it covers what it floats over.',
  },
  { cssName: 'toast', expr: cssVar('color-surface-2') },
  { cssName: 'input', expr: TRANSPARENT },
  { cssName: 'input-focus', expr: cssVar('color-surface-1') },
  { cssName: 'message', expr: cssVar('color-surface-1') },
  { cssName: 'composer', expr: cssVar('composer') },
  { cssName: 'composer-ink', expr: cssVar('color-ink') },
  { cssName: 'composer-placeholder', expr: cssVar('color-ink-placeholder') },
  { cssName: 'composer-action', expr: cssVar('color-ink') },
  { cssName: 'composer-action-ink', expr: cssVar('color-panel') },
  {
    cssName: 'code-buffer',
    expr: mix('srgb', cssVar('color-surface-0'), 60, cssVar('color-surface-1')),
  },
  { cssName: 'hover', expr: mix('oklch', cssVar('color-content-0'), 3, TRANSPARENT) },
  { cssName: 'active', expr: mix('oklch', cssVar('color-content-0'), 6, TRANSPARENT) },
  { cssName: 'selected', expr: mix('oklch', cssVar('color-accent'), 8, TRANSPARENT) },
  { cssName: 'success', expr: cssVar('color-green') },
  { cssName: 'warning', expr: cssVar('warning') },
  { cssName: 'failure', expr: cssVar('color-red') },
  { cssName: 'chrome', expr: cssVar('chrome') },
];

/**
 * Generated compatibility tokens: accent, 12 hues, and semantic status triads.
 */
export const COMPATIBILITY_COLOR_TOKENS: readonly DerivedColorEntry[] = [
  ...hueTriadEntries('accent', 8),
  ...HUE_NAMES.flatMap((hue) => hueTriadEntries(hue, 15)),
  ...hueTriadEntries('success', 15),
  ...hueTriadEntries('warning', 15),
  ...hueTriadEntries('failure', 15),
  { cssName: 'alert', expr: cssVar('color-warning') },
  { cssName: 'alert-bg', expr: cssVar('color-warning-bg') },
  { cssName: 'alert-ink', expr: cssVar('color-warning-ink') },
];

/**
 * Utility outputs (`tokens.css` lines 312-331).
 */
export const UTILITY_COLOR_TOKENS: readonly DerivedColorEntry[] = [
  {
    cssName: 'thread-rail',
    expr: mix('oklch', cssVar('color-surface'), 90, cssVar('color-ink')),
    comment:
      'Thread rail segments overlap to form continuous paths, so this must stay\n     opaque or their intersections render darker than the straight runs.',
  },
  { cssName: 'drop-shadow', expr: literal('oklch(0.15 0 0 / 0.04)') },
  {
    cssName: 'avatar-edge',
    expr: literal('oklch(0 0 0 / 0.4)'),
    comment:
      "Inset hairline that settles an avatar against the surface behind it. It\n     recedes toward the page tone rather than outlining against it, so a photo's\n     edge stops competing with the layout. Per-mode values are below; this\n     default covers first paint, before the mode attribute is written.",
  },
  { cssName: 'skeleton', expr: mix('oklch', cssVar('color-ink'), 10, TRANSPARENT) },
  { cssName: 'list-hover', expr: cssVar('color-hover') },
  { cssName: 'list-highlighted', expr: cssVar('color-hover') },
  { cssName: 'list-selected', expr: cssVar('color-selected') },
  {
    cssName: 'list-selected-highlighted',
    expr: mix('oklch', cssVar('color-accent'), 16, TRANSPARENT),
  },
];

export const LEGACY_ALIAS_COLOR_TOKENS: readonly DerivedColorEntry[] = [
  { cssName: 'ink-extra-muted', expr: cssVar('color-ink-subtle') },
  { cssName: 'button', expr: cssVar('color-surface') },
];

/**
 * Entity color aliases (`tokens.css` lines 332-354).
 */
export const ENTITY_COLOR_TOKENS: readonly DerivedColorEntry[] = [
  { cssName: 'comment', expr: cssVar('color-yellow') },
  { cssName: 'comment-bg', expr: relative(cssVar('color-comment'), { l: 'l', alpha: 0.15 }) },
  { cssName: 'comment-ink', expr: relative(cssVar('color-comment'), { l: 0.9 }) },
  { cssName: 'calendar', expr: cssVar('color-yellow') },
  { cssName: 'contact', expr: cssVar('color-yellow') },
  { cssName: 'canvas', expr: cssVar('color-amber') },
  { cssName: 'folder', expr: cssVar('color-blue') },
  { cssName: 'image', expr: cssVar('color-yellow') },
  { cssName: 'video', expr: cssVar('color-violet') },
  { cssName: 'write', expr: cssVar('color-blue') },
  { cssName: 'code', expr: cssVar('color-lime') },
  { cssName: 'chat', expr: cssVar('color-cyan') },
  { cssName: 'html', expr: cssVar('color-orange') },
  { cssName: 'note', expr: cssVar('color-violet') },
  { cssName: 'task', expr: cssVar('color-green') },
  { cssName: 'snippet', expr: cssVar('color-pink') },
  { cssName: 'pdf', expr: cssVar('color-red') },
  { cssName: 'rss', expr: cssVar('color-blue') },
  { cssName: 'default', expr: cssVar('color-content-1') },
  { cssName: 'email', expr: cssVar('color-default') },
];

export const CHART_SERIES_HUES = ['blue', 'orange', 'violet', 'lime', 'pink', 'cyan'] as const;
export type ChartSeriesHue = (typeof CHART_SERIES_HUES)[number];
