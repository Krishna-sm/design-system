import { describe, expect, it } from 'bun:test';
import { getTokensForTheme, nativeTokens } from '../src/generated/tokens.native.ts';
import { HUE_NAMES } from '../src/source/palette.ts';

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
