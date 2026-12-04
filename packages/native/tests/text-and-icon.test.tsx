import type { ComponentProps } from 'react';
import { describe, expect, it, mock } from 'bun:test';
import { renderToStaticMarkup } from 'react-dom/server';
import { HUE_NAMES } from '@base-ds/tokens';
import { getTokensForTheme } from '@base-ds/tokens/native';

mock.module('react-native', () => ({
  Text: ({
    style,
    numberOfLines,
    ...props
  }: ComponentProps<'span'> & { style?: unknown; numberOfLines?: number }) => (
    <span
      data-rn-text=""
      data-number-of-lines={numberOfLines}
      data-style={JSON.stringify(style)}
      {...props}
    />
  ),
  useColorScheme: () => 'dark',
}));

const { ThemeProvider } = await import('@base-ds/tokens/react-native');
const { Text, TEXT_VARIANTS, TEXT_WEIGHTS, resolveTextStyle } =
  await import('../src/components/Text.tsx');
const { Icon, ICON_SIZES, resolveIconColor, resolveIconSize } =
  await import('../src/components/Icon.tsx');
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
  it('maps named and numeric sizes and resolves explicit color over tone', () => {
    expect(resolveIconSize('xs')).toBe(ICON_SIZES.xs);
    expect(resolveIconSize('sm')).toBe(ICON_SIZES.sm);
    expect(resolveIconSize('md')).toBe(ICON_SIZES.md);
    expect(resolveIconSize('lg')).toBe(ICON_SIZES.lg);
    expect(resolveIconSize(27)).toBe(27);

    const dark = getTokensForTheme('dark');
    expect(resolveIconColor(dark)).toBe(dark.colors.ink);
    expect(resolveIconColor(dark, { tone: 'failure' })).toBe(dark.colors.failureInk);
    expect(resolveIconColor(dark, { tone: 'failure', color: '#abcdef' })).toBe('#abcdef');
  });

  it('forwards resolved props to the Phosphor icon component', () => {
    function MockPhosphor({
      size,
      color,
      weight,
      title,
    }: {
      size?: string | number;
      color?: string;
      weight?: string;
      title?: string;
    }) {
      return (
        <svg data-size={String(size)} data-color={color} data-weight={weight} data-title={title} />
      );
    }

    const dark = getTokensForTheme('dark');
    const html = renderToStaticMarkup(
      <ThemeProvider theme="dark">
        <Icon as={MockPhosphor} size="sm" tone="accent" weight="bold" accessibilityLabel="Trash" />
      </ThemeProvider>
    );

    expect(html).toContain('data-size="14"');
    expect(html).toContain(`data-color="${dark.colors.accent}"`);
    expect(html).toContain('data-weight="bold"');
    expect(html).toContain('data-title="Trash"');
  });
});
