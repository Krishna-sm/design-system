import './rn-mock.tsx';
import type { NativeIconProps } from '../src/components/Icons.tsx';
import { describe, expect, it } from 'bun:test';
import { renderToStaticMarkup } from 'react-dom/server';
import { HUE_NAMES } from '@base-ds/tokens';
import { getTokensForTheme } from '@base-ds/tokens/native';

const { ThemeProvider } = await import('@base-ds/tokens/react-native');
const { Text, TEXT_VARIANTS, TEXT_WEIGHTS, resolveTextStyle } =
  await import('../src/components/Text.tsx');
const { DEFAULT_ICON_SIZE, Icon, Icons, resolveIconColor } =
  await import('../src/components/Icons.tsx');
const { Icons: WebIcons } = await import('../../web/src/components/Icons.tsx');
const { Button, ButtonIcon } = await import('../src/components/Button.tsx');
const { SEMANTIC_TEXT_TONES, resolveToneColor } = await import('../src/lib/tones.ts');

describe('Text', () => {
  it('resolves every variant to the expected typography scale, family, and default weight', () => {
    const dark = getTokensForTheme('dark');
    expect(resolveTextStyle(dark, { variant: 'title' })).toEqual({
      fontSize: 24,
      lineHeight: 32,
      fontFamily: 'System',
      fontWeight: '600',
      color: dark.colors.ink,
    });
    expect(resolveTextStyle(dark, { variant: 'heading' })).toEqual({
      fontSize: 18,
      lineHeight: 28,
      fontFamily: 'System',
      fontWeight: '600',
      color: dark.colors.ink,
    });
    expect(resolveTextStyle(dark, { variant: 'body' })).toEqual({
      fontSize: 15,
      lineHeight: 24,
      fontFamily: 'System',
      fontWeight: '400',
      color: dark.colors.ink,
    });
    expect(resolveTextStyle(dark, { variant: 'label' })).toEqual({
      fontSize: 14,
      lineHeight: 20,
      fontFamily: 'System',
      fontWeight: '500',
      color: dark.colors.ink,
    });
    expect(resolveTextStyle(dark, { variant: 'caption' })).toEqual({
      fontSize: 12,
      lineHeight: 16,
      fontFamily: 'System',
      fontWeight: '400',
      color: dark.colors.ink,
    });
    expect(resolveTextStyle(dark, { variant: 'mono' })).toEqual({
      fontSize: 12,
      lineHeight: 16,
      fontFamily: 'Menlo',
      fontWeight: '400',
      color: dark.colors.ink,
    });

    for (const variant of TEXT_VARIANTS) {
      for (const weight of TEXT_WEIGHTS) {
        const style = resolveTextStyle(dark, { variant, weight });
        expect(style.fontWeight).toBeDefined();
      }
    }
  });

  it('resolves every semantic and hue tone across dark and light themes', () => {
    for (const themeName of ['dark', 'light'] as const) {
      const tokens = getTokensForTheme(themeName);
      for (const tone of SEMANTIC_TEXT_TONES) {
        expect(resolveToneColor(tokens, tone)).toMatch(/^(#|rgba\()/i);
      }
      for (const hue of HUE_NAMES) {
        expect(resolveToneColor(tokens, hue)).toBe(tokens.hues[hue].ink);
      }
    }
  });

  it('renders with theme tokens and allows style overrides for part components', () => {
    const light = getTokensForTheme('light');
    const html = renderToStaticMarkup(
      <ThemeProvider theme="light">
        <Text variant="label" tone="ink-muted" numberOfLines={2} style={{ color: '#123456' }}>
          Updated 2m ago
        </Text>
      </ThemeProvider>
    );

    expect(html).toContain('data-rn-text=""');
    expect(html).toContain('data-number-of-lines="2"');
    expect(html).toContain(light.colors.inkMuted);
    expect(html).toContain('#123456');
    expect(html).toContain('Updated 2m ago');
  });
});

describe('Icon', () => {
  it('uses numeric default size 16 and resolves explicit color over tone', () => {
    expect(DEFAULT_ICON_SIZE).toBe(16);

    const dark = getTokensForTheme('dark');
    expect(resolveIconColor(dark)).toBe(dark.colors.ink);
    expect(resolveIconColor(dark, { tone: 'failure' })).toBe(dark.colors.failureInk);
    expect(resolveIconColor(dark, { tone: 'failure', color: '#abcdef' })).toBe('#abcdef');
  });

  it('forwards resolved props to the Lucide icon component', () => {
    function MockIcon({ size, color, strokeWidth, accessibilityLabel }: NativeIconProps) {
      return (
        <svg
          data-size={String(size)}
          data-color={String(color)}
          data-stroke-width={String(strokeWidth)}
          data-label={accessibilityLabel}
        />
      );
    }

    const dark = getTokensForTheme('dark');
    const html = renderToStaticMarkup(
      <ThemeProvider theme="dark">
        <Icon as={MockIcon} size={14} tone="accent" strokeWidth={2.5} accessibilityLabel="Trash" />
      </ThemeProvider>
    );

    expect(html).toContain('data-size="14"');
    expect(html).toContain(`data-color="${dark.colors.accent}"`);
    expect(html).toContain('data-stroke-width="2.5"');
    expect(html).toContain('data-label="Trash"');
  });

  it('renders Icons.* directly and inside slot components with numeric sizes', () => {
    const html = renderToStaticMarkup(
      <ThemeProvider theme="dark">
        <Icons.Mail size={20} tone="ink-subtle" />
        <Button size="sm">
          <ButtonIcon as={Icons.Plus} />
        </Button>
      </ThemeProvider>
    );

    expect(html).toContain('width="20"');
    expect(html).toContain('height="20"');
    expect(html).toContain('width="12"');
    expect(html).toContain('height="12"');
  });

  it('exposes and renders every approved icon on native and web Icons with default sizing', () => {
    expect(Object.isFrozen(Icons)).toBe(true);
    expect(Object.isFrozen(WebIcons)).toBe(true);

    const nativeNames = Object.keys(Icons) as (keyof typeof Icons)[];
    const webNames = Object.keys(WebIcons) as (keyof typeof WebIcons)[];
    expect(nativeNames.length).toBeGreaterThan(0);
    expect(nativeNames.sort()).toEqual(webNames.sort());

    for (const name of nativeNames) {
      const NativeGlyph = Icons[name];
      const WebGlyph = WebIcons[name];
      expect(NativeGlyph.displayName).toBe(`Icons.${name}`);
      expect(WebGlyph.displayName).toBe(`Icons.${name}`);

      const nativeHtml = renderToStaticMarkup(
        <ThemeProvider theme="dark">
          <NativeGlyph />
        </ThemeProvider>
      );
      expect(nativeHtml).toContain('width="16"');
      expect(nativeHtml).toContain('height="16"');

      const webHtml = renderToStaticMarkup(<WebGlyph />);
      expect(webHtml).toContain('<svg');
    }
  });
});
