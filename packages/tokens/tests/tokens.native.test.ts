import { describe, expect, it } from 'bun:test';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { generateNativeTokensSource } from '../src/build/build-native.ts';
import {
  applyRelativeOklch,
  formatNativeColor,
  mixColors,
  parseCssColor,
} from '../src/build/color.ts';
import { getTokensForTheme, nativeTokens } from '../src/generated/tokens.native.ts';
import { HUE_NAMES } from '../src/source/palette.ts';

const packageRoot = resolve(import.meta.dirname, '..');
const tokensNativePath = resolve(packageRoot, 'src/generated/tokens.native.ts');

const HEX_OR_RGBA = /^(#[0-9a-f]{6}|rgba\(\d{1,3}, \d{1,3}, \d{1,3}, (?:0|1|0?\.\d+)\))$/i;
const FORBIDDEN_CSS_SYNTAX = /(oklch\(|color-mix\(|var\(|calc\(|rem\b|\bpx\b|from\s+var)/i;

function collectLeaves(value: unknown, path = ''): Array<[string, unknown]> {
  if (Array.isArray(value)) {
    return value.flatMap((item, idx) => collectLeaves(item, `${path}[${idx}]`));
  }
  if (value !== null && typeof value === 'object') {
    return Object.entries(value).flatMap(([k, v]) => collectLeaves(v, path ? `${path}.${k}` : k));
  }
  return [[path, value]];
}

describe('tokens.native.ts', () => {
  it('stays in sync with @base-ds/tokens source (not stale)', () => {
    const actual = readFileSync(tokensNativePath, 'utf8');
    expect(actual).toBe(generateNativeTokensSource());
  });

  it('contains no raw CSS functions, custom properties, or CSS units', () => {
    for (const [path, leaf] of collectLeaves(nativeTokens)) {
      if (typeof leaf === 'string') {
        expect(leaf, `Forbidden CSS syntax at ${path}: ${leaf}`).not.toMatch(FORBIDDEN_CSS_SYNTAX);
      }
    }
  });

  it('resolves every color in dark and light themes to #rrggbb or rgba()', () => {
    for (const theme of ['dark', 'light'] as const) {
      const themed = nativeTokens[theme];
      for (const [path, leaf] of collectLeaves(themed, theme)) {
        expect(typeof leaf, `Expected string color at ${path}`).toBe('string');
        expect(String(leaf), `Invalid native color at ${path}: ${leaf}`).toMatch(HEX_OR_RGBA);
      }
    }
  });

  it('matches CSS Color 4 color-mix and relative oklch reference values', () => {
    // Asymmetric chromatic mix and shorter polar hue arc (verified against Chromium color-mix).
    const asym = mixColors(
      'oklch',
      parseCssColor('oklch(0.65 0.25 30deg)'),
      25,
      parseCssColor('oklch(0.55 0.2 260deg)')
    );
    expect(asym.l).toBeCloseTo(0.575, 4);
    expect(asym.c).toBeCloseTo(0.2125, 4);
    expect(asym.h).toBeCloseTo(292.5, 4);
    expect(formatNativeColor(asym)).toBe('#8154e8');

    const wrapped = mixColors(
      'oklch',
      parseCssColor('oklch(0.7 0.2 350deg)'),
      30,
      parseCssColor('oklch(0.7 0.2 20deg)')
    );
    expect(wrapped.l).toBeCloseTo(0.7, 4);
    expect(wrapped.c).toBeCloseTo(0.2, 4);
    expect(wrapped.h).toBeCloseTo(11, 4);

    // Relative oklch transform (lightness override & alpha scaling).
    const rel = applyRelativeOklch(parseCssColor('oklch(0.75 0.2 86.047deg)'), {
      l: 0.9,
      alpha: 0.7,
    });
    expect(rel.l).toBe(0.9);
    expect(rel.alpha).toBe(0.7);

    // Resolved dark & light mixes: hover, -bg tint, glass alpha, sRGB surface step, chrome, chart cap.
    expect(nativeTokens.dark.colors.hover).toBe('rgba(255, 255, 255, 0.03)');
    expect(nativeTokens.dark.colors.redBg).toBe('rgba(255, 123, 115, 0.15)');
    expect(nativeTokens.dark.colors.menuGlass).toBe('rgba(29, 29, 29, 0.88)');
    expect(nativeTokens.dark.colors.accentContrastMuted).toBe('rgba(13, 13, 13, 0.7)');
    expect(nativeTokens.dark.colors.chrome).toBe('#161616');
    expect(nativeTokens.dark.colors.commentInk).toBe('#ffd64f');
    expect(nativeTokens.dark.chart.lime).toBe('#80c614');

    expect(nativeTokens.light.colors.hover).toBe('rgba(13, 13, 13, 0.03)');
    expect(nativeTokens.light.colors.redBg).toBe('rgba(251, 44, 54, 0.15)');
    expect(nativeTokens.light.colors.menuGlass).toBe('rgba(254, 254, 254, 0.88)');
    expect(nativeTokens.light.colors.tooltipFailure).toBe('#ffe3df');
    expect(nativeTokens.light.colors.surface1).toBe('#fbfbfb');
    expect(nativeTokens.light.colors.chrome).toBe('#f9f9f9');
    expect(nativeTokens.light.colors.accentContrastMuted).toBe('rgba(255, 255, 255, 0.7)');
    expect(nativeTokens.light.chart.lime).toBe('#5a9b00');
  });

  it('exposes identical token shapes for dark and light themes', () => {
    expect(Object.keys(nativeTokens.dark.colors).sort()).toEqual(
      Object.keys(nativeTokens.light.colors).sort()
    );
    expect(nativeTokens.dark.surfaces).toHaveLength(5);
    expect(nativeTokens.light.surfaces).toHaveLength(5);
    expect(nativeTokens.dark.surfaces[0]).not.toEqual(nativeTokens.light.surfaces[0]);

    for (const hue of HUE_NAMES) {
      expect(nativeTokens.dark.hues[hue]).toBeDefined();
      expect(nativeTokens.light.hues[hue]).toBeDefined();
    }
  });

  it('emits unitless numeric scales and cubic-bezier 4-tuples for motion', () => {
    const numericGroups = [
      nativeTokens.spacing,
      nativeTokens.radius,
      nativeTokens.borderWidth,
      nativeTokens.typography.size,
      nativeTokens.sidebar,
      nativeTokens.mobileChrome,
      nativeTokens.zIndex,
      nativeTokens.motion.duration,
    ];
    for (const group of numericGroups) {
      for (const [path, leaf] of collectLeaves(group)) {
        expect(typeof leaf, `Expected finite number at ${path}`).toBe('number');
        expect(Number.isFinite(leaf), `Non-finite number at ${path}`).toBe(true);
      }
    }

    for (const [name, tuple] of Object.entries(nativeTokens.motion.easing)) {
      expect(tuple, `Easing ${name} must be a 4-tuple`).toHaveLength(4);
      expect(tuple[0]).toBeGreaterThanOrEqual(0);
      expect(tuple[0]).toBeLessThanOrEqual(1);
      expect(tuple[2]).toBeGreaterThanOrEqual(0);
      expect(tuple[2]).toBeLessThanOrEqual(1);
    }
  });

  it('returns merged theme tokens from getTokensForTheme()', () => {
    const dark = getTokensForTheme('dark');
    const light = getTokensForTheme('light');
    expect(dark.theme).toBe('dark');
    expect(light.theme).toBe('light');
    expect(dark.typography.size.base).toEqual({ fontSize: 15, lineHeight: 24 });
    expect(light.colors.ink).toBe(light.colors.content0);
  });
});
