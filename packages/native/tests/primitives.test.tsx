import type { NativeIconProps } from '../src/components/Icons.tsx';
import { describe, expect, it } from 'bun:test';
import { renderToStaticMarkup } from 'react-dom/server';
import { getTokensForTheme } from '@base-ds/tokens/native';
import { rnMockState } from './rn-mock.tsx';

const { ThemeProvider } = await import('@base-ds/tokens/react-native');
const { PillButton, PillButtonIcon, PillButtonText, PILL_BUTTON_TONES, resolvePillButtonColors } =
  await import('../src/components/PillButton.tsx');
const { Badge, BadgeIcon, BadgeText, BADGE_SIZES } = await import('../src/components/Badge.tsx');
const { TagDot, resolveTagDotFills } = await import('../src/components/TagDot.tsx');
const {
  Avatar,
  AvatarFallbackIcon,
  AvatarFallbackText,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
  resolveAvatarImagePresentation,
} = await import('../src/components/Avatar.tsx');
const { Callout, CalloutIcon, CalloutText, CALLOUT_TONES, resolveCalloutColors } =
  await import('../src/components/Callout.tsx');
const { Toolbar, ToolbarButton, ToolbarDivider, ToolbarGroup, ToolbarSpacer, ToolbarText } =
  await import('../src/components/Toolbar.tsx');
const { ButtonText } = await import('../src/components/Button.tsx');
const { Progress, resolveProgressSteps } = await import('../src/components/Progress.tsx');
const { Hotkey, hotkeyKeys, hotkeyText } = await import('../src/components/Hotkey.tsx');

function MockIcon({ size, color }: NativeIconProps) {
  return <svg data-icon="" data-size={String(size)} data-color={String(color)} />;
}

describe('PillButton', () => {
  it('renders cta and subtle tones in both themes and throws on orphan parts', () => {
    for (const themeName of ['dark', 'light'] as const) {
      const tokens = getTokensForTheme(themeName);
      for (const tone of PILL_BUTTON_TONES) {
        const expected = resolvePillButtonColors(tokens, { tone }).foregroundColor;
        const html = renderToStaticMarkup(
          <ThemeProvider theme={themeName}>
            <PillButton tone={tone}>
              <PillButtonIcon as={MockIcon} />
              <PillButtonText>{tone}</PillButtonText>
            </PillButton>
          </ThemeProvider>
        );
        expect(html).toContain(`data-color="${expected}"`);
        expect(html).toContain(`&quot;color&quot;:&quot;${expected}&quot;`);
      }
    }

    expect(() => renderToStaticMarkup(<PillButtonText>Orphan</PillButtonText>)).toThrow(
      '<PillButton> part must be rendered inside <PillButton>.'
    );
    expect(() => renderToStaticMarkup(<PillButtonIcon as={MockIcon} />)).toThrow(
      '<PillButton> part must be rendered inside <PillButton>.'
    );
  });

  it('updates subtle foreground/background and cta opacity when pressed', () => {
    const dark = getTokensForTheme('dark');
    rnMockState.pressed = true;
    try {
      const subtleHtml = renderToStaticMarkup(
        <ThemeProvider theme="dark">
          <PillButton tone="subtle">
            <PillButtonText>More</PillButtonText>
          </PillButton>
        </ThemeProvider>
      );
      expect(subtleHtml).toContain(dark.colors.active);
      expect(subtleHtml).toContain(`&quot;color&quot;:&quot;${dark.colors.ink}&quot;`);

      const ctaHtml = renderToStaticMarkup(
        <ThemeProvider theme="dark">
          <PillButton tone="cta">
            <PillButtonText>Create</PillButtonText>
          </PillButton>
        </ThemeProvider>
      );
      expect(ctaHtml).toContain('&quot;opacity&quot;:0.85');
    } finally {
      rnMockState.pressed = false;
    }
  });
});

describe('Badge', () => {
  it('supports variant, size, and hue tint across themes and throws on orphan parts', () => {
    const dark = getTokensForTheme('dark');
    for (const size of BADGE_SIZES) {
      const html = renderToStaticMarkup(
        <ThemeProvider theme="dark">
          <Badge hue="green" size={size}>
            <BadgeIcon as={MockIcon} />
            <BadgeText>Won</BadgeText>
          </Badge>
        </ThemeProvider>
      );
      expect(html).toContain(dark.hues.green.bg);
      expect(html).toContain(dark.hues.green.ink);
    }

    const outlinedHtml = renderToStaticMarkup(
      <ThemeProvider theme="light">
        <Badge variant="outlined">
          <BadgeText>Draft</BadgeText>
        </Badge>
      </ThemeProvider>
    );
    const light = getTokensForTheme('light');
    expect(outlinedHtml).toContain(light.colors.edgeMuted);

    expect(() => renderToStaticMarkup(<BadgeText>Orphan</BadgeText>)).toThrow(
      '<Badge> part must be rendered inside <Badge>.'
    );
    expect(() => renderToStaticMarkup(<BadgeIcon as={MockIcon} />)).toThrow(
      '<Badge> part must be rendered inside <Badge>.'
    );
  });
});

describe('TagDot', () => {
  it('resolves single fills and up to 4 weighted pie slices into SVG paths', () => {
    expect(resolveTagDotFills(undefined, undefined, '#999')).toEqual({
      mode: 'solid',
      color: '#999',
    });

    const pie = resolveTagDotFills(undefined, ['a', 'a', 'b', 'c', 'd', 'e'], '#999');
    expect(pie.mode).toBe('pie');
    if (pie.mode === 'pie') {
      expect(pie.slices).toHaveLength(4);
      expect(pie.slices[0]?.startAngle).toBe(0);
      expect(pie.slices[0]?.endAngle).toBeCloseTo((2 / 5) * 360);
      expect(pie.slices[3]?.endAngle).toBeCloseTo(360);
    }

    const html = renderToStaticMarkup(
      <ThemeProvider theme="dark">
        <TagDot fills={['#111', '#222']} />
      </ThemeProvider>
    );
    expect(html).toContain('data-svg=""');
    expect(html).toContain('fill="#111"');
    expect(html).toContain('fill="#222"');
  });
});

describe('Avatar & AvatarGroup', () => {
  it('renders image, verbatim fallback text, icon fallback, and group counts', () => {
    const dark = getTokensForTheme('dark');
    const html = renderToStaticMarkup(
      <ThemeProvider theme="dark">
        <AvatarGroup size="md">
          <Avatar size="md" shape="square" highlightEdge>
            <AvatarImage source={{ uri: 'https://example.com/a.png' }} />
            <AvatarFallbackText>AR</AvatarFallbackText>
          </Avatar>
          <Avatar size="md">
            <AvatarFallbackIcon as={MockIcon} />
          </Avatar>
          <AvatarGroupCount>+3</AvatarGroupCount>
        </AvatarGroup>
      </ThemeProvider>
    );

    expect(html).toContain('data-rn-image=""');
    expect(html).toContain('data-accessible="true"');
    expect(html).toContain('AR');
    expect(html).toContain('data-size="12"');
    expect(html).toContain('+3');
    expect(html).toContain(dark.colors.avatarEdge);

    expect(resolveAvatarImagePresentation(12, 'idle')).toEqual({
      accessible: true,
      style: { borderRadius: 12, opacity: 1 },
    });
    expect(resolveAvatarImagePresentation(12, 'error')).toEqual({
      accessible: false,
      style: { borderRadius: 12, opacity: 0 },
    });
    expect(resolveAvatarImagePresentation(12, 'loaded')).toEqual({
      accessible: true,
      style: { borderRadius: 12, opacity: 1 },
    });

    expect(() => renderToStaticMarkup(<AvatarFallbackText>AR</AvatarFallbackText>)).toThrow(
      '<Avatar> part must be rendered inside <Avatar>.'
    );
    expect(() => renderToStaticMarkup(<AvatarImage source={{ uri: 'x' }} />)).toThrow(
      '<Avatar> part must be rendered inside <Avatar>.'
    );
    expect(() => renderToStaticMarkup(<AvatarFallbackIcon as={MockIcon} />)).toThrow(
      '<Avatar> part must be rendered inside <Avatar>.'
    );
  });
});

describe('Callout', () => {
  it('applies tone colors to CalloutIcon and CalloutText across themes', () => {
    for (const themeName of ['dark', 'light'] as const) {
      const tokens = getTokensForTheme(themeName);
      for (const tone of CALLOUT_TONES) {
        const expected = resolveCalloutColors(tokens, tone).foregroundColor;
        const html = renderToStaticMarkup(
          <ThemeProvider theme={themeName}>
            <Callout tone={tone}>
              <CalloutIcon as={MockIcon} />
              <CalloutText>Notice</CalloutText>
            </Callout>
          </ThemeProvider>
        );
        expect(html).toContain(`data-color="${expected}"`);
        expect(html).toContain(`&quot;color&quot;:&quot;${expected}&quot;`);
      }
    }

    expect(() => renderToStaticMarkup(<CalloutText>Orphan</CalloutText>)).toThrow(
      '<Callout> part must be rendered inside <Callout>.'
    );
    expect(() => renderToStaticMarkup(<CalloutIcon as={MockIcon} />)).toThrow(
      '<Callout> part must be rendered inside <Callout>.'
    );
  });
});

describe('Toolbar', () => {
  it('propagates default size/variant/orientation to children and rejects orphan parts', () => {
    const dark = getTokensForTheme('dark');
    const html = renderToStaticMarkup(
      <ThemeProvider theme="dark">
        <Toolbar size="sm" variant="accent">
          <ToolbarGroup>
            <ToolbarButton>
              <ButtonText>Edit</ButtonText>
            </ToolbarButton>
          </ToolbarGroup>
          <ToolbarDivider />
          <ToolbarText>2 selected</ToolbarText>
          <ToolbarSpacer />
        </Toolbar>
      </ThemeProvider>
    );

    expect(html).toContain(dark.colors.accentInk);
    expect(html).toContain('2 selected');

    expect(() => renderToStaticMarkup(<ToolbarText>Orphan</ToolbarText>)).toThrow(
      '<Toolbar> part must be rendered inside <Toolbar>.'
    );
    expect(() => renderToStaticMarkup(<ToolbarDivider />)).toThrow(
      '<Toolbar> part must be rendered inside <Toolbar>.'
    );
    expect(() => renderToStaticMarkup(<ToolbarSpacer />)).toThrow(
      '<Toolbar> part must be rendered inside <Toolbar>.'
    );
  });

  it('stacks controls and switches divider axis in vertical orientation', () => {
    const dark = getTokensForTheme('dark');
    const html = renderToStaticMarkup(
      <ThemeProvider theme="dark">
        <Toolbar orientation="vertical">
          <ToolbarGroup>
            <ToolbarButton>
              <ButtonText>One</ButtonText>
            </ToolbarButton>
          </ToolbarGroup>
          <ToolbarDivider />
          <ToolbarButton>
            <ButtonText>Two</ButtonText>
          </ToolbarButton>
        </Toolbar>
      </ThemeProvider>
    );

    expect(html).toContain('&quot;flexDirection&quot;:&quot;column&quot;');
    expect(html).toContain(`&quot;height&quot;:${dark.borderWidth.hairline}`);
  });
});

describe('Progress', () => {
  const steps = [
    { value: 'enquiry', label: 'Enquiry' },
    { value: 'qualification', label: 'Qualification' },
    { value: 'booking', label: 'Booking' },
  ];

  it('computes done/current/pending states and collapses non-current labels on compact width', () => {
    const { currentIndex, resolved } = resolveProgressSteps(steps, 'qualification');
    expect(currentIndex).toBe(1);
    expect(resolved.map((s) => s.state)).toEqual(['done', 'current', 'pending']);

    const compactHtml = renderToStaticMarkup(
      <ThemeProvider theme="dark">
        <Progress steps={steps} value="qualification" label="Lead stage" />
      </ThemeProvider>
    );
    expect(compactHtml).toContain('Qualification');
    expect(compactHtml).not.toContain('Enquiry');
    expect(compactHtml).not.toContain('Booking');
    expect(compactHtml).toContain('data-value-now="2"');

    const fullHtml = renderToStaticMarkup(
      <ThemeProvider theme="dark">
        <Progress steps={steps} value="qualification" showAllLabels />
      </ThemeProvider>
    );
    expect(fullHtml).toContain('Enquiry');
    expect(fullHtml).toContain('Qualification');
    expect(fullHtml).toContain('Booking');
  });
});

describe('Hotkey', () => {
  it('formats shortcuts and hides on touch unless showOnTouch is true', () => {
    rnMockState.platformOS = 'ios';
    expect(hotkeyKeys('mod+shift+k')).toEqual(['⌘', '⇧', 'K']);
    expect(hotkeyText('mod+k')).toBe('⌘K');

    const hiddenHtml = renderToStaticMarkup(
      <ThemeProvider theme="dark">
        <Hotkey shortcut="mod+k" />
      </ThemeProvider>
    );
    expect(hiddenHtml).toBe('');

    const visibleHtml = renderToStaticMarkup(
      <ThemeProvider theme="dark">
        <Hotkey shortcut="mod+k" showOnTouch />
      </ThemeProvider>
    );
    expect(visibleHtml).toContain('data-accessible="true"');
    expect(visibleHtml).toContain('aria-label="⌘K"');
    expect(visibleHtml).toContain('⌘');
    expect(visibleHtml).toContain('K');

    rnMockState.platformOS = 'android';
    try {
      expect(hotkeyKeys('mod+shift+k')).toEqual(['Ctrl', 'Shift', 'K']);
      expect(hotkeyText('mod+k')).toBe('Ctrl+K');
      expect(
        renderToStaticMarkup(
          <ThemeProvider theme="dark">
            <Hotkey shortcut="mod+k" />
          </ThemeProvider>
        )
      ).toBe('');
    } finally {
      rnMockState.platformOS = 'ios';
    }
  });
});
