import './rn-mock.tsx';
import { describe, expect, it } from 'bun:test';
import { renderToStaticMarkup } from 'react-dom/server';
import { getTokensForTheme } from '@base-ds/tokens/native';

const { ThemeProvider } = await import('@base-ds/tokens/react-native');
const { Layer, clampDepth } = await import('../src/components/Layer.tsx');
const { Surface } = await import('../src/components/Surface.tsx');
const { Panel, PanelBody, PanelFooter, PanelHeader, PanelToolbar } =
  await import('../src/components/Panel.tsx');
const { Scroll } = await import('../src/components/Scroll.tsx');
const { Separator } = await import('../src/components/Separator.tsx');
const { getHashedPaletteColor, HUES } = await import('../src/lib/hue.ts');

describe('Layer & Surface', () => {
  it('clamps depths to 0..4 and steps nested surfaces relative to parent Layer', () => {
    expect(clampDepth(-2)).toBe(0);
    expect(clampDepth(8)).toBe(4);
    expect(clampDepth(2.4)).toBe(2);

    const dark = getTokensForTheme('dark');
    const html = renderToStaticMarkup(
      <ThemeProvider theme="dark">
        <Layer depth={1}>
          <Surface>
            <Surface offset={2} active>
              nested
            </Surface>
          </Surface>
        </Layer>
      </ThemeProvider>
    );

    expect(html).toContain(dark.surfaces[1]);
    expect(html).toContain(dark.surfaces[3]);
    expect(html).toContain(`&quot;borderWidth&quot;:${dark.borderWidth.ios}`);
  });
});

describe('Panel, Scroll & Separator', () => {
  it('renders panel slots and delegates PanelBody scroll to Scroll', () => {
    const dark = getTokensForTheme('dark');
    const html = renderToStaticMarkup(
      <ThemeProvider theme="dark">
        <Panel depth={2}>
          <PanelHeader>Header</PanelHeader>
          <PanelToolbar>Toolbar</PanelToolbar>
          <PanelBody scroll>Body</PanelBody>
          <PanelFooter>{false}</PanelFooter>
        </Panel>
      </ThemeProvider>
    );

    expect(html).toContain(dark.colors.panel);
    expect(html).toContain('Header');
    expect(html).toContain('Toolbar');
    expect(html).toContain('data-rn-scroll=""');
    expect(html).toContain('data-indicator="false"');
    expect(html).toContain('Body');
  });

  it('renders Scroll and Separator with expected orientation styles', () => {
    const light = getTokensForTheme('light');
    const html = renderToStaticMarkup(
      <ThemeProvider theme="light">
        <Scroll>
          <Separator orientation="horizontal" />
          <Separator orientation="vertical" decorative={false} />
        </Scroll>
      </ThemeProvider>
    );

    expect(html).toContain('data-rn-scroll=""');
    expect(html).toContain(`&quot;height&quot;:${light.borderWidth.hairline}`);
    expect(html).toContain(`&quot;width&quot;:${light.borderWidth.hairline}`);
    expect(html).toContain(light.colors.edgeMuted);
  });

  it('hashes strings deterministically into the shared 12 hues', () => {
    const hueA = getHashedPaletteColor('Asha Rao');
    const hueB = getHashedPaletteColor('Asha Rao');
    expect(hueA).toBe(hueB);
    expect(HUES).toContain(hueA);
  });
});
