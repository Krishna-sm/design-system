import { describe, expect, it } from 'bun:test';
import { renderToStaticMarkup } from 'react-dom/server';
import { getTokensForTheme } from '@base-ds/tokens/native';
import { rnMockState } from './rn-mock.tsx';

const { ThemeProvider } = await import('@base-ds/tokens/react-native');
const { Button, BUTTON_VARIANTS, ButtonIcon, ButtonSpinner, ButtonText, resolveButtonColors } =
  await import('../src/components/Button.tsx');
const { ButtonGroup, ButtonGroupDivider } = await import('../src/components/ButtonGroup.tsx');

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
    rnMockState.pressed = false;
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
    rnMockState.pressed = true;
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
      rnMockState.pressed = false;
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

  it('inherits ButtonGroup variant and size, flattens inner borders/radii, and renders dividers', () => {
    const dark = getTokensForTheme('dark');
    const html = renderToStaticMarkup(
      <ThemeProvider theme="dark">
        <ButtonGroup variant="accent" size="sm" accessibilityLabel="Range">
          <Button>
            <ButtonText>Day</ButtonText>
          </Button>
          <ButtonGroupDivider />
          <Button variant="danger">
            <ButtonText>Clear</ButtonText>
          </Button>
        </ButtonGroup>
      </ThemeProvider>
    );

    expect(html).toContain('data-role="group"');
    expect(html).toContain('aria-label="Range"');
    expect(html).toContain(dark.colors.accentInk);
    expect(html).toContain(dark.colors.failureInk);
    expect(html).toContain('&quot;borderWidth&quot;:0');
    expect(html).toContain('&quot;borderRadius&quot;:0');
  });

  it('omits group border on cta variant and stretches buttons in vertical orientation', () => {
    const dark = getTokensForTheme('dark');
    const ctaHtml = renderToStaticMarkup(
      <ThemeProvider theme="dark">
        <ButtonGroup variant="cta">
          <Button>
            <ButtonText>Save</ButtonText>
          </Button>
          <ButtonGroupDivider />
          <Button>
            <ButtonText>Later</ButtonText>
          </Button>
        </ButtonGroup>
      </ThemeProvider>
    );
    expect(ctaHtml).toContain('&quot;borderWidth&quot;:0');

    const verticalHtml = renderToStaticMarkup(
      <ThemeProvider theme="dark">
        <ButtonGroup variant="outlined" orientation="vertical">
          <Button>
            <ButtonText>Top</ButtonText>
          </Button>
          <ButtonGroupDivider />
          <Button>
            <ButtonText>Bottom</ButtonText>
          </Button>
        </ButtonGroup>
      </ThemeProvider>
    );
    expect(verticalHtml).toContain('&quot;flexDirection&quot;:&quot;column&quot;');
    expect(verticalHtml).toContain('&quot;alignSelf&quot;:&quot;stretch&quot;');
    expect(verticalHtml).toContain(`&quot;height&quot;:${dark.borderWidth.hairline}`);
  });

  it('throws when ButtonGroupDivider renders outside ButtonGroup', () => {
    expect(() => renderToStaticMarkup(<ButtonGroupDivider />)).toThrow(
      '<ButtonGroup> part must be rendered inside <ButtonGroup>.'
    );
  });
});
