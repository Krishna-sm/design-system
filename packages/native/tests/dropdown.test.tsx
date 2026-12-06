import { beforeEach, describe, expect, it } from 'bun:test';
import { renderToStaticMarkup } from 'react-dom/server';
import { getTokensForTheme } from '@base-ds/tokens/native';
import { resetRnMockHandlers, rnMockState } from './rn-mock.tsx';

const { ThemeProvider } = await import('@base-ds/tokens/react-native');
const { computeAnchoredPosition } = await import('../src/lib/anchored-overlay.tsx');
const { Button, ButtonIcon } = await import('../src/components/Button.tsx');
const {
  Dropdown,
  DropdownContent,
  DropdownItem,
  DropdownItemIcon,
  DropdownItemText,
  DropdownSeparator,
  DropdownTrigger,
} = await import('../src/components/Dropdown.tsx');
const { Icons } = await import('../src/components/Icons.tsx');

beforeEach(() => {
  resetRnMockHandlers();
});

describe('computeAnchoredPosition', () => {
  const window = { width: 390, height: 844 };
  const insets = { top: 47, right: 0, bottom: 34, left: 0 };

  it('places bottom-start below anchor and flips to top when overflowing bottom', () => {
    const below = computeAnchoredPosition({
      anchor: { x: 20, y: 100, width: 36, height: 36 },
      content: { width: 184, height: 140 },
      window,
      insets,
      placement: 'bottom-start',
      gutter: 4,
    });
    expect(below).toEqual({ top: 140, left: 20 });

    const flipped = computeAnchoredPosition({
      anchor: { x: 20, y: 740, width: 36, height: 36 },
      content: { width: 184, height: 140 },
      window,
      insets,
      placement: 'bottom-start',
      gutter: 4,
    });
    expect(flipped).toEqual({ top: 596, left: 20 });
  });

  it('clamps cross-axis coordinates inside safe-area collision padding', () => {
    const clamped = computeAnchoredPosition({
      anchor: { x: 340, y: 120, width: 36, height: 36 },
      content: { width: 200, height: 120 },
      window,
      insets,
      placement: 'bottom-start',
    });
    expect(clamped.left).toBe(182);
  });
});

describe('Dropdown', () => {
  it('renders glass menu surface and tints danger and disabled items across themes', () => {
    for (const themeName of ['dark', 'light'] as const) {
      const tokens = getTokensForTheme(themeName);
      const html = renderToStaticMarkup(
        <ThemeProvider theme={themeName}>
          <Dropdown open onOpenChange={() => {}}>
            <DropdownTrigger>
              <Button size="icon-sm">
                <ButtonIcon as={Icons.Ellipsis} />
              </Button>
            </DropdownTrigger>
            <DropdownContent>
              <DropdownItem>
                <DropdownItemIcon as={Icons.Pencil} />
                <DropdownItemText>Edit</DropdownItemText>
              </DropdownItem>
              <DropdownItem disabled>
                <DropdownItemIcon as={Icons.Ban} />
                <DropdownItemText>Archive</DropdownItemText>
              </DropdownItem>
              <DropdownSeparator />
              <DropdownItem variant="danger">
                <DropdownItemIcon as={Icons.Trash} />
                <DropdownItemText>Delete</DropdownItemText>
              </DropdownItem>
            </DropdownContent>
          </Dropdown>
        </ThemeProvider>
      );

      expect(html).toContain('data-rn-modal=""');
      expect(html).toContain('data-role="menu"');
      expect(html).toContain('data-role="menuitem"');
      expect(html).toContain('data-expo-blur=""');
      expect(html).toContain(`data-tint="${themeName}"`);
      expect(html).toContain(`&quot;backgroundColor&quot;:&quot;${tokens.colors.menuGlass}&quot;`);
      expect(html).toContain(tokens.colors.ink);
      expect(html).toContain(tokens.colors.failureInk);
      expect(html).toContain(tokens.colors.inkDisabled);
    }
  });

  it('omits modal when closed, opens from trigger, and dismisses via item, scrim, or back gesture', () => {
    const closedHtml = renderToStaticMarkup(
      <ThemeProvider theme="dark">
        <Dropdown open={false}>
          <DropdownTrigger>
            <Button size="icon-sm">
              <ButtonIcon as={Icons.Ellipsis} />
            </Button>
          </DropdownTrigger>
          <DropdownContent>
            <DropdownItem>
              <DropdownItemText>Edit</DropdownItemText>
            </DropdownItem>
          </DropdownContent>
        </Dropdown>
      </ThemeProvider>
    );
    expect(closedHtml).not.toContain('data-rn-modal=""');

    resetRnMockHandlers();
    const triggerCalls: boolean[] = [];
    renderToStaticMarkup(
      <ThemeProvider theme="dark">
        <Dropdown open={false} onOpenChange={(next) => triggerCalls.push(next)}>
          <DropdownTrigger>
            <Button size="icon-sm">
              <ButtonIcon as={Icons.Ellipsis} />
            </Button>
          </DropdownTrigger>
        </Dropdown>
      </ThemeProvider>
    );
    rnMockState.pressHandlers[0]?.onPress?.({});
    expect(triggerCalls).toEqual([true]);

    resetRnMockHandlers();
    const openCalls: boolean[] = [];
    let selected = 0;
    renderToStaticMarkup(
      <ThemeProvider theme="dark">
        <Dropdown open onOpenChange={(next) => openCalls.push(next)}>
          <DropdownTrigger>
            <Button size="icon-sm">
              <ButtonIcon as={Icons.Ellipsis} />
            </Button>
          </DropdownTrigger>
          <DropdownContent>
            <DropdownItem onSelect={() => (selected += 1)}>
              <DropdownItemText>Edit</DropdownItemText>
            </DropdownItem>
          </DropdownContent>
        </Dropdown>
      </ThemeProvider>
    );

    // [0] = trigger Button, [1] = outside-tap scrim, [2] = DropdownItem
    rnMockState.pressHandlers[1]?.onPress?.({});
    rnMockState.pressHandlers[2]?.onPress?.({});
    rnMockState.lastModalOnRequestClose?.();
    expect(selected).toBe(1);
    expect(openCalls).toEqual([false, false, false]);
  });

  it('throws when Dropdown or DropdownItem parts render outside their roots', () => {
    expect(() =>
      renderToStaticMarkup(
        <DropdownTrigger>
          <Button size="icon-sm" />
        </DropdownTrigger>
      )
    ).toThrow('<Dropdown> part must be rendered inside <Dropdown>.');
    expect(() => renderToStaticMarkup(<DropdownContent />)).toThrow(
      '<Dropdown> part must be rendered inside <Dropdown>.'
    );
    expect(() => renderToStaticMarkup(<DropdownItem />)).toThrow(
      '<Dropdown> part must be rendered inside <Dropdown>.'
    );
    expect(() => renderToStaticMarkup(<DropdownSeparator />)).toThrow(
      '<Dropdown> part must be rendered inside <Dropdown>.'
    );
    expect(() => renderToStaticMarkup(<DropdownItemIcon as={Icons.Trash} />)).toThrow(
      '<DropdownItem> part must be rendered inside <DropdownItem>.'
    );
    expect(() => renderToStaticMarkup(<DropdownItemText>Orphan</DropdownItemText>)).toThrow(
      '<DropdownItem> part must be rendered inside <DropdownItem>.'
    );
  });
});
