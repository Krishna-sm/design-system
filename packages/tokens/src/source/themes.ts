import type { HueName, PaletteToken } from './palette.ts';

/**
 * Color expression AST shared by the web CSS emitter and the native resolver.
 */
export type ColorExpr =
  | { kind: 'palette'; token: PaletteToken }
  | { kind: 'var'; name: string }
  | { kind: 'literal'; css: string }
  | { kind: 'mix'; space: 'oklch' | 'srgb'; a: ColorExpr; p: number; b: ColorExpr }
  | {
      kind: 'relative';
      from: ColorExpr;
      l?: 'l' | number | { minCap: number };
      alpha?: number;
    };

export const pal = (token: PaletteToken): ColorExpr => ({ kind: 'palette', token });
export const cssVar = (name: string): ColorExpr => ({ kind: 'var', name });
export const literal = (css: string): ColorExpr => ({ kind: 'literal', css });
export const mix = (space: 'oklch' | 'srgb', a: ColorExpr, p: number, b: ColorExpr): ColorExpr => ({
  kind: 'mix',
  space,
  a,
  p,
  b,
});
export const relative = (
  from: ColorExpr,
  opts: { l?: 'l' | number | { minCap: number }; alpha?: number }
): ColorExpr => ({ kind: 'relative', from, ...opts });

export type ThemeName = 'dark' | 'light';

export type ThemeRoleMap = {
  'surface-0': ColorExpr;
  'surface-1': ColorExpr;
  'surface-2': ColorExpr;
  'surface-3': ColorExpr;
  'surface-4': ColorExpr;
  'content-0': ColorExpr;
  'content-1': ColorExpr;
  'content-2': ColorExpr;
  'content-3': ColorExpr;
  'content-4': ColorExpr;
  edge: ColorExpr;
  'edge-muted': ColorExpr;
  accent: ColorExpr;
  'accent-contrast': ColorExpr;
  red: ColorExpr;
  orange: ColorExpr;
  amber: ColorExpr;
  yellow: ColorExpr;
  lime: ColorExpr;
  green: ColorExpr;
  teal: ColorExpr;
  cyan: ColorExpr;
  blue: ColorExpr;
  violet: ColorExpr;
  purple: ColorExpr;
  pink: ColorExpr;
  dialog: ColorExpr;
  menu: ColorExpr;
  composer: ColorExpr;
  warning: ColorExpr;
  chrome: ColorExpr;
};

export type ThemeRoleName = keyof ThemeRoleMap;

const hueBindings = (suffix: '750' | '500'): Record<HueName, ColorExpr> => ({
  red: pal(`red-${suffix}`),
  orange: pal(`orange-${suffix}`),
  amber: pal(`amber-${suffix}`),
  yellow: pal(`yellow-${suffix}`),
  lime: pal(`lime-${suffix}`),
  green: pal(`green-${suffix}`),
  teal: pal(`teal-${suffix}`),
  cyan: pal(`cyan-${suffix}`),
  blue: pal(`blue-${suffix}`),
  violet: pal(`violet-${suffix}`),
  purple: pal(`purple-${suffix}`),
  pink: pal(`pink-${suffix}`),
});

/**
 * Step 2 of 3: theme role assignments for dark and light.
 */
export const THEMES: Record<ThemeName, ThemeRoleMap> = {
  dark: {
    'surface-0': pal('gray-0'),
    'surface-1': pal('gray-180'),
    'surface-2': pal('gray-230'),
    'surface-3': pal('gray-250'),
    'surface-4': pal('gray-280'),
    'content-0': pal('gray-1000'),
    'content-1': pal('gray-830'),
    'content-2': pal('gray-750'),
    'content-3': pal('gray-630'),
    'content-4': pal('gray-630'),
    edge: pal('gray-280'),
    'edge-muted': pal('gray-250'),

    accent: pal('periwinkle-700'),
    'accent-contrast': pal('gray-160'),

    ...hueBindings('750'),

    dialog: cssVar('surface-2'),
    menu: cssVar('surface-2'),
    composer: cssVar('surface-2'),
    warning: cssVar('amber'),
    chrome: mix('oklch', cssVar('surface-0'), 80, cssVar('content-0')),
  },
  light: {
    'surface-0': pal('gray-964'),
    'surface-1': mix('srgb', cssVar('surface-0'), 30, cssVar('surface-4')),
    'surface-2': mix('srgb', cssVar('surface-0'), 15, cssVar('surface-4')),
    'surface-3': mix('srgb', cssVar('surface-0'), 7, cssVar('surface-4')),
    'surface-4': pal('gray-1000'),
    'content-0': pal('gray-160'),
    'content-1': pal('gray-400'),
    'content-2': pal('gray-450'),
    'content-3': pal('gray-550'),
    'content-4': pal('gray-530'),
    edge: pal('gray-910'),
    'edge-muted': pal('gray-920'),

    accent: pal('periwinkle-480'),
    'accent-contrast': pal('gray-1000'),

    ...hueBindings('500'),

    dialog: cssVar('surface-3'),
    menu: cssVar('surface-3'),
    composer: cssVar('surface-4'),
    warning: cssVar('yellow'),
    chrome: mix('oklch', cssVar('surface-3'), 98, cssVar('content-0')),
  },
};

export type GlassThemeTokens = {
  tint: ColorExpr;
  shadeColor: ColorExpr;
  shadowAlpha: number;
  highlightBase: number;
  shadeBase: number;
  rimStrongBase: number;
  rimSoftBase: number;
  rimShadeBase: number;
  islandRimStrong: number;
  islandRimSoft: number;
  islandRimFaint: number;
};

export type ThemeExtras = {
  avatarEdge: ColorExpr;
  threadRailSurfaceWeight: number;
  chartLightnessCap: number;
  glass: GlassThemeTokens;
};

export const THEME_EXTRAS: Record<ThemeName, ThemeExtras> = {
  dark: {
    avatarEdge: literal('oklch(0 0 0 / 0.4)'),
    threadRailSurfaceWeight: 70,
    chartLightnessCap: 1,
    glass: {
      tint: cssVar('color-content-1'),
      shadeColor: cssVar('color-surface-0'),
      shadowAlpha: 0.55,
      highlightBase: 6,
      shadeBase: 40,
      rimStrongBase: 13.5,
      rimSoftBase: 9,
      rimShadeBase: 0,
      islandRimStrong: 28,
      islandRimSoft: 12,
      islandRimFaint: 4,
    },
  },
  light: {
    avatarEdge: literal('oklch(1 0 0 / 0.4)'),
    threadRailSurfaceWeight: 90,
    chartLightnessCap: 0.62,
    glass: {
      tint: literal('white'),
      shadeColor: cssVar('color-content-0'),
      shadowAlpha: 0.28,
      highlightBase: 55,
      shadeBase: 8,
      rimStrongBase: 52.5,
      rimSoftBase: 30,
      rimShadeBase: 7,
      islandRimStrong: 75,
      islandRimSoft: 40,
      islandRimFaint: 16,
    },
  },
};
