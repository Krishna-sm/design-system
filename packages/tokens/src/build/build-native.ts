import { mkdir, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import {
  CHART_SERIES_HUES,
  COMPATIBILITY_COLOR_TOKENS,
  ENTITY_COLOR_TOKENS,
  LEGACY_ALIAS_COLOR_TOKENS,
  SEMANTIC_COLOR_TOKENS,
  THEME_COLOR_UTILITIES,
  UTILITY_COLOR_TOKENS,
  type DerivedColorEntry,
} from '../source/derived.ts';
import { DURATIONS_MS, EASINGS } from '../source/motion.ts';
import { HUE_NAMES, PALETTE } from '../source/palette.ts';
import {
  BORDER_WIDTH,
  MOBILE_CHROME,
  NATIVE_FONT_FAMILIES,
  RADIUS,
  SHADOWS,
  SIDEBAR_GEOMETRY,
  SPACING,
  TYPE_SCALE,
  Z_INDEX,
} from '../source/scale.ts';
import { THEME_EXTRAS, THEMES, type ColorExpr, type ThemeName } from '../source/themes.ts';
import {
  applyRelativeOklch,
  formatNativeColor,
  mixColors,
  parseCssColor,
  type ColorValue,
} from './color.ts';

function toCamelCase(name: string): string {
  return name.replace(/-([a-z0-9])/g, (_, ch: string) => ch.toUpperCase());
}

function resolveThemeColors(themeName: ThemeName) {
  const theme = THEMES[themeName];
  const extras = THEME_EXTRAS[themeName];
  const resolvedVars = new Map<string, ColorValue>();

  const requireVar = (name: string): ColorValue => {
    const found = resolvedVars.get(name);
    if (!found) {
      throw new Error(`Unresolved token reference "--${name}" in theme "${themeName}"`);
    }
    return found;
  };

  const evalExpr = (expr: ColorExpr, surfaceOverride?: ColorValue): ColorValue => {
    switch (expr.kind) {
      case 'palette':
        return parseCssColor(PALETTE[expr.token]);
      case 'literal':
        return parseCssColor(expr.css);
      case 'var': {
        if (expr.name === 'layer-surface' || expr.name === 'color-surface') {
          return surfaceOverride ?? requireVar('surface-0');
        }
        if (expr.name === 'layer-inset') {
          return requireVar('surface-0');
        }
        return requireVar(expr.name);
      }
      case 'mix':
        return mixColors(
          expr.space,
          evalExpr(expr.a, surfaceOverride),
          expr.p,
          evalExpr(expr.b, surfaceOverride)
        );
      case 'relative':
        return applyRelativeOklch(evalExpr(expr.from, surfaceOverride), {
          l: expr.l,
          alpha: expr.alpha,
        });
    }
  };

  // Step 2: resolve base theme role map in declaration order (handling forward refs like surface-0 -> surface-1).
  const pending = Object.entries(theme);
  const maxPasses = pending.length + 1;
  for (let pass = 0; pass < maxPasses && resolvedVars.size < pending.length; pass++) {
    for (const [role, expr] of pending) {
      if (resolvedVars.has(role)) continue;
      try {
        resolvedVars.set(role, evalExpr(expr));
      } catch {
        // Retry once dependencies resolve
      }
    }
  }
  if (resolvedVars.size < pending.length) {
    const missing = pending.filter(([r]) => !resolvedVars.has(r)).map(([r]) => r);
    throw new Error(`Circular or missing theme roles in "${themeName}": ${missing.join(', ')}`);
  }

  // Step 3: resolve derived `@theme static` entries.
  const allDerived: DerivedColorEntry[] = [
    ...THEME_COLOR_UTILITIES,
    ...SEMANTIC_COLOR_TOKENS,
    ...COMPATIBILITY_COLOR_TOKENS,
    ...UTILITY_COLOR_TOKENS,
    ...LEGACY_ALIAS_COLOR_TOKENS,
    ...ENTITY_COLOR_TOKENS,
  ];

  const colorRecord: Record<string, string> = {};
  const derivedResolved = new Set<string>();
  for (
    let pass = 0;
    pass <= allDerived.length && derivedResolved.size < allDerived.length;
    pass++
  ) {
    for (const entry of allDerived) {
      if (derivedResolved.has(entry.cssName)) continue;
      try {
        let val: ColorValue;
        if (entry.cssName === 'avatar-edge') {
          val = evalExpr(extras.avatarEdge);
        } else if (entry.cssName === 'thread-rail') {
          const surface0 = requireVar('surface-0');
          const ink = resolvedVars.get('color-ink');
          if (!ink) continue;
          val = mixColors('oklch', surface0, extras.threadRailSurfaceWeight, ink);
        } else {
          val = evalExpr(entry.expr);
        }
        resolvedVars.set(`color-${entry.cssName}`, val);
        colorRecord[toCamelCase(entry.cssName)] = formatNativeColor(val);
        derivedResolved.add(entry.cssName);
      } catch {
        // Retry once forward-referenced derived tokens resolve
      }
    }
  }
  if (derivedResolved.size < allDerived.length) {
    const missing = allDerived.filter((e) => !derivedResolved.has(e.cssName)).map((e) => e.cssName);
    throw new Error(`Circular or missing derived tokens in "${themeName}": ${missing.join(', ')}`);
  }

  const surfaces = [0, 1, 2, 3, 4].map((d) => formatNativeColor(requireVar(`surface-${d}`))) as [
    string,
    string,
    string,
    string,
    string,
  ];

  const threadRailByDepth = [0, 1, 2, 3, 4].map((d) => {
    const surface = requireVar(`surface-${d}`);
    const ink = requireVar('color-ink');
    return formatNativeColor(mixColors('oklch', surface, extras.threadRailSurfaceWeight, ink));
  }) as [string, string, string, string, string];

  const requireColor = (key: string): string => {
    const value = colorRecord[key];
    if (!value) {
      throw new Error(`Missing derived color "${key}" in theme "${themeName}"`);
    }
    return value;
  };

  const hues = Object.fromEntries(
    HUE_NAMES.map((hue) => [
      hue,
      {
        base: requireColor(hue),
        bg: requireColor(`${hue}Bg`),
        ink: requireColor(`${hue}Ink`),
        hover: requireColor(`${hue}Hover`),
      },
    ])
  );

  const chart = Object.fromEntries(
    CHART_SERIES_HUES.map((hue) => {
      const base = requireVar(`color-${hue}`);
      const capped = applyRelativeOklch(base, { l: { minCap: extras.chartLightnessCap } });
      return [hue, formatNativeColor(capped)];
    })
  );

  return {
    colors: colorRecord,
    surfaces,
    threadRailByDepth,
    hues,
    chart,
  };
}

export function generateNativeTokensSource(): string {
  const dark = resolveThemeColors('dark');
  const light = resolveThemeColors('light');

  const scaleObject = {
    spacing: SPACING,
    radius: RADIUS,
    borderWidth: BORDER_WIDTH,
    typography: {
      fontFamily: NATIVE_FONT_FAMILIES,
      size: Object.fromEntries(
        Object.entries(TYPE_SCALE).map(([k, v]) => [
          k,
          { fontSize: v.fontSize, lineHeight: v.lineHeight },
        ])
      ),
    },
    sidebar: {
      gutter: SIDEBAR_GEOMETRY.gutter.px,
      itemInset: SIDEBAR_GEOMETRY.itemInset.px,
      iconSlot: SIDEBAR_GEOMETRY.iconSlot.px,
      iconSize: SIDEBAR_GEOMETRY.iconSize.px,
      controlSize: SIDEBAR_GEOMETRY.controlSize.px,
      touchControlSize: SIDEBAR_GEOMETRY.controlSize.touchPx,
      rowHeight: SIDEBAR_GEOMETRY.rowHeight.px,
      rowGap: SIDEBAR_GEOMETRY.rowGap.px,
      labelGap: SIDEBAR_GEOMETRY.labelGap.px,
      sectionGap: SIDEBAR_GEOMETRY.sectionGap.px,
      sectionContentGap: SIDEBAR_GEOMETRY.sectionContentGap.px,
      sidepanelLabelWidth: SIDEBAR_GEOMETRY.sidepanelLabelWidth.px,
    },
    mobileChrome: MOBILE_CHROME,
    zIndex: Z_INDEX,
    shadows: {
      menu: SHADOWS.menu.native,
    },
    motion: {
      duration: DURATIONS_MS,
      easing: Object.fromEntries(Object.entries(EASINGS).map(([k, v]) => [k, v.tuple])),
    },
  };

  const payload = {
    dark,
    light,
    ...scaleObject,
  };

  return [
    '/* Generated by @base-ds/tokens (`bun run tokens:build`) — do not hand-edit. */',
    '',
    `export const nativeTokens = ${JSON.stringify(payload, null, 2)} as const;`,
    '',
    'export type NativeTokens = typeof nativeTokens;',
    "export type ThemeName = 'dark' | 'light';",
    'export type ThemeColorTokens = NativeTokens[ThemeName];',
    'export type ResolvedThemeTokens = ThemeColorTokens & {',
    '  theme: ThemeName;',
    "  spacing: NativeTokens['spacing'];",
    "  radius: NativeTokens['radius'];",
    "  borderWidth: NativeTokens['borderWidth'];",
    "  typography: NativeTokens['typography'];",
    "  sidebar: NativeTokens['sidebar'];",
    "  mobileChrome: NativeTokens['mobileChrome'];",
    "  zIndex: NativeTokens['zIndex'];",
    "  shadows: NativeTokens['shadows'];",
    "  motion: NativeTokens['motion'];",
    '};',
    '',
    'export function getTokensForTheme(theme: ThemeName): ResolvedThemeTokens {',
    '  const themed = nativeTokens[theme];',
    '  return {',
    '    theme,',
    '    ...themed,',
    '    spacing: nativeTokens.spacing,',
    '    radius: nativeTokens.radius,',
    '    borderWidth: nativeTokens.borderWidth,',
    '    typography: nativeTokens.typography,',
    '    sidebar: nativeTokens.sidebar,',
    '    mobileChrome: nativeTokens.mobileChrome,',
    '    zIndex: nativeTokens.zIndex,',
    '    shadows: nativeTokens.shadows,',
    '    motion: nativeTokens.motion,',
    '  };',
    '}',
    '',
  ].join('\n');
}

export async function buildNativeTokens(outputPath: string): Promise<void> {
  await mkdir(dirname(outputPath), { recursive: true });
  await writeFile(outputPath, generateNativeTokensSource(), 'utf8');
}
