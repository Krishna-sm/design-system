import type { ComponentProps, ReactNode } from 'react';
import { describe, expect, it, mock } from 'bun:test';
import { renderToStaticMarkup } from 'react-dom/server';
import { getTokensForTheme } from '@base-ds/tokens/native';

let mockPressed = false;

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
  Pressable: ({
    children,
    style,
    disabled,
    accessibilityRole,
    accessibilityState,
  }: {
    children?: ReactNode | ((state: { pressed: boolean }) => ReactNode);
    style?: unknown;
    disabled?: boolean;
    accessibilityRole?: string;
    accessibilityState?: { disabled?: boolean; busy?: boolean };
  }) => {
    const state = { pressed: mockPressed };
    const resolvedStyle = typeof style === 'function' ? style(state) : style;
    const resolvedChildren = typeof children === 'function' ? children(state) : children;
    return (
      <button
        type="button"
        disabled={disabled}
        data-role={accessibilityRole}
        data-disabled={String(Boolean(accessibilityState?.disabled))}
        data-busy={String(Boolean(accessibilityState?.busy))}
        data-style={JSON.stringify(resolvedStyle)}
      >
        {resolvedChildren}
      </button>
    );
  },
  ActivityIndicator: ({ size, color }: { size?: string | number; color?: string }) => (
    <span data-spinner="" data-size={String(size)} data-color={color} />
  ),
  StyleSheet: {
    create: <T extends Record<string, unknown>>(styles: T) => styles,
  },
  useColorScheme: () => 'dark',
}));

const { ThemeProvider } = await import('@base-ds/tokens/react-native');
const { Button, BUTTON_VARIANTS, ButtonIcon, ButtonSpinner, ButtonText, resolveButtonColors } =
  await import('../src/components/Button.tsx');

function MockPhosphor({
  size,
  color,
  weight,
}: {
  size?: string | number;
  color?: string;
  weight?: string;
}) {
  return <svg data-icon="" data-size={String(size)} data-color={color} data-weight={weight} />;
}

describe('Button', () => {
  it('gives ButtonText, ButtonIcon, and ButtonSpinner the expected color in every variant across both themes', () => {
    mockPressed = false;
    for (const themeName of ['dark', 'light'] as const) {
      const tokens = getTokensForTheme(themeName);
      const expectedForegroundByVariant = {
        ghost: tokens.colors.inkMuted,
        outlined: tokens.colors.inkMuted,
        accent: tokens.colors.accentInk,
        danger: tokens.colors.failureInk,
        cta: tokens.colors.accentContrast,
      } as const;

      for (const variant of BUTTON_VARIANTS) {
        const expectedColor = expectedForegroundByVariant[variant];
        const html = renderToStaticMarkup(
          <ThemeProvider theme={themeName}>
            <Button variant={variant}>
              <ButtonIcon as={MockPhosphor} />
              <ButtonSpinner />
              <ButtonText>{variant}</ButtonText>
            </Button>
          </ThemeProvider>
        );

        expect(html).toContain(`data-color="${expectedColor}"`);
        expect(html).toContain(`&quot;color&quot;:&quot;${expectedColor}&quot;`);
        expect(resolveButtonColors(tokens, { variant }).foregroundColor).toBe(expectedColor);
      }
    }
  });

  it('updates ButtonText and ButtonIcon colors when pressed for ghost and outlined variants', () => {
    const dark = getTokensForTheme('dark');
    mockPressed = true;
    try {
      for (const variant of ['ghost', 'outlined'] as const) {
        const html = renderToStaticMarkup(
          <ThemeProvider theme="dark">
            <Button variant={variant}>
              <ButtonIcon as={MockPhosphor} />
              <ButtonText>{variant}</ButtonText>
            </Button>
          </ThemeProvider>
        );

        expect(html).toContain(`data-color="${dark.colors.ink}"`);
        expect(html).toContain(`&quot;color&quot;:&quot;${dark.colors.ink}&quot;`);
      }
    } finally {
      mockPressed = false;
    }
  });

  it('maps button sizes to text typography and icon sizes', () => {
    const smHtml = renderToStaticMarkup(
      <ThemeProvider theme="dark">
        <Button size="sm">
          <ButtonIcon as={MockPhosphor} />
          <ButtonText>Small</ButtonText>
        </Button>
      </ThemeProvider>
    );
    expect(smHtml).toContain('data-size="12"');
    expect(smHtml).toContain('&quot;fontSize&quot;:12');

    const mdHtml = renderToStaticMarkup(
      <ThemeProvider theme="dark">
        <Button size="md">
          <ButtonIcon as={MockPhosphor} />
          <ButtonText>Medium</ButtonText>
        </Button>
      </ThemeProvider>
    );
    expect(mdHtml).toContain('data-size="14"');
    expect(mdHtml).toContain('&quot;fontSize&quot;:14');

    const iconMdHtml = renderToStaticMarkup(
      <ThemeProvider theme="dark">
        <Button size="icon-md" accessibilityLabel="Add">
          <ButtonIcon as={MockPhosphor} />
        </Button>
      </ThemeProvider>
    );
    expect(iconMdHtml).toContain('data-size="16"');
  });

  it('throws when ButtonText, ButtonIcon, or ButtonSpinner renders outside Button', () => {
    expect(() => renderToStaticMarkup(<ButtonText>Orphan</ButtonText>)).toThrow(
      '<Button> part must be rendered inside <Button>.'
    );
    expect(() => renderToStaticMarkup(<ButtonIcon as={MockPhosphor} />)).toThrow(
      '<Button> part must be rendered inside <Button>.'
    );
    expect(() => renderToStaticMarkup(<ButtonSpinner />)).toThrow(
      '<Button> part must be rendered inside <Button>.'
    );
  });

  it('sets disabled and busy accessibility state when disabled or loading', () => {
    const disabledHtml = renderToStaticMarkup(
      <ThemeProvider theme="dark">
        <Button variant="cta" disabled>
          <ButtonText>Continue</ButtonText>
        </Button>
      </ThemeProvider>
    );
    expect(disabledHtml).toContain('data-disabled="true"');
    expect(disabledHtml).toContain('data-busy="false"');

    const loadingHtml = renderToStaticMarkup(
      <ThemeProvider theme="dark">
        <Button variant="accent" loading>
          <ButtonSpinner />
          <ButtonText>Saving</ButtonText>
        </Button>
      </ThemeProvider>
    );
    expect(loadingHtml).toContain('data-disabled="true"');
    expect(loadingHtml).toContain('data-busy="true"');
  });
});
