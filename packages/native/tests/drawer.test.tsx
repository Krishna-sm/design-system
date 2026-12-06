import { beforeEach, describe, expect, it } from 'bun:test';
import { renderToStaticMarkup } from 'react-dom/server';
import { getTokensForTheme } from '@base-ds/tokens/native';
import { resetRnMockHandlers, rnMockState } from './rn-mock.tsx';

const { ThemeProvider } = await import('@base-ds/tokens/react-native');
const { Button, ButtonText } = await import('../src/components/Button.tsx');
const { CONFIRM_VARIANTS } = await import('../src/components/ConfirmDialog.tsx');
const { ConfirmDrawer, confirmDrawer } = await import('../src/components/ConfirmDrawer.tsx');
const { Icons } = await import('../src/components/Icons.tsx');
const { ImperativeDialogHost } = await import('../src/components/ImperativeDialog.tsx');
const {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerItem,
  DrawerItemIcon,
  DrawerItemText,
  DrawerLabel,
  DrawerSection,
  DrawerTitle,
  DrawerTrigger,
} = await import('../src/components/MobileDrawer.tsx');
const { Text } = await import('../src/components/Text.tsx');

beforeEach(() => {
  resetRnMockHandlers();
});

describe('MobileDrawer', () => {
  it('bridges ThemeProvider and DrawerProvider into full-screen Modal BottomSheetModal across themes', () => {
    for (const themeName of ['dark', 'light'] as const) {
      const tokens = getTokensForTheme(themeName);
      const html = renderToStaticMarkup(
        <ThemeProvider theme={themeName}>
          <Drawer open onOpenChange={() => {}}>
            <DrawerTrigger>
              <Button variant="outlined">
                <ButtonText>Open sheet</ButtonText>
              </Button>
            </DrawerTrigger>
            <DrawerContent>
              <DrawerTitle>Lead actions</DrawerTitle>
              <DrawerDescription>Choose an action below.</DrawerDescription>
              <DrawerBody>
                <DrawerLabel>Actions</DrawerLabel>
                <DrawerSection>
                  <DrawerItem>
                    <DrawerItemIcon as={Icons.Pencil} />
                    <DrawerItemText>Rename</DrawerItemText>
                  </DrawerItem>
                  <DrawerItem variant="danger">
                    <DrawerItemIcon as={Icons.Trash} />
                    <DrawerItemText>Delete</DrawerItemText>
                  </DrawerItem>
                </DrawerSection>
              </DrawerBody>
              <DrawerFooter>
                <DrawerClose>
                  <Button variant="ghost">
                    <ButtonText>Cancel</ButtonText>
                  </Button>
                </DrawerClose>
              </DrawerFooter>
            </DrawerContent>
          </Drawer>
        </ThemeProvider>
      );

      expect(html).toContain('data-bottom-sheet-modal=""');
      expect(html).toContain('data-bottom-sheet-backdrop=""');
      expect(html).toContain('data-press-behavior="close"');
      expect(html).toContain('data-pan-down-to-close="true"');
      expect(html).toContain('data-expo-blur=""');
      expect(html).toContain(`data-tint="${themeName}"`);
      expect(html).toContain(`&quot;backgroundColor&quot;:&quot;${tokens.colors.menuGlass}&quot;`);
      expect(html).toContain('data-bottom-sheet-view=""');
      expect(html).toContain('Lead actions');
      expect(html).toContain('Choose an action below.');
      expect(html).toContain(tokens.colors.failure);
    }
  });

  it('uses BottomSheetScrollView when scroll is true with snapPoints and disables dismissal when locked', () => {
    const openCalls: boolean[] = [];
    const html = renderToStaticMarkup(
      <ThemeProvider theme="dark">
        <Drawer
          open
          onOpenChange={(next) => openCalls.push(next)}
          closeOnOutsidePress={false}
          closeOnBackGesture={false}
        >
          <DrawerContent snapPoints={['50%', '85%']}>
            <DrawerTitle>Scrollable</DrawerTitle>
            <DrawerBody scroll>
              <Text>Item 1</Text>
            </DrawerBody>
            <DrawerFooter>
              <DrawerClose />
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
      </ThemeProvider>
    );

    expect(html).toContain('data-bottom-sheet-scroll=""');
    expect(html).toContain('data-press-behavior="none"');
    expect(html).toContain('data-pan-down-to-close="false"');

    const closeBtn = rnMockState.pressHandlers.find((h) => h.label === 'Close drawer');
    closeBtn?.onPress?.({});
    rnMockState.lastSheetOnDismiss?.();
    expect(openCalls).toEqual([false, false]);
  });

  it('triggers open on DrawerTrigger press and throws when Drawer or DrawerItem parts render outside root', () => {
    const calls: boolean[] = [];
    renderToStaticMarkup(
      <ThemeProvider theme="dark">
        <Drawer open={false} onOpenChange={(next) => calls.push(next)}>
          <DrawerTrigger>
            <Button variant="outlined">
              <ButtonText>Open</ButtonText>
            </Button>
          </DrawerTrigger>
        </Drawer>
      </ThemeProvider>
    );

    rnMockState.pressHandlers[0]?.onPress?.({});
    expect(calls).toEqual([true]);

    expect(() => renderToStaticMarkup(<DrawerTitle>Orphan</DrawerTitle>)).toThrow(
      '<Drawer> part must be rendered inside <Drawer>.'
    );
    expect(() => renderToStaticMarkup(<DrawerDescription>Orphan</DrawerDescription>)).toThrow(
      '<Drawer> part must be rendered inside <Drawer>.'
    );
    expect(() => renderToStaticMarkup(<DrawerBody>Orphan</DrawerBody>)).toThrow(
      '<Drawer> part must be rendered inside <Drawer>.'
    );
    expect(() => renderToStaticMarkup(<DrawerFooter />)).toThrow(
      '<Drawer> part must be rendered inside <Drawer>.'
    );
    expect(() => renderToStaticMarkup(<DrawerClose />)).toThrow(
      '<Drawer> part must be rendered inside <Drawer>.'
    );
    expect(() => renderToStaticMarkup(<DrawerItemText>Orphan</DrawerItemText>)).toThrow(
      '<DrawerItem> part must be rendered inside <DrawerItem>.'
    );
    expect(() => renderToStaticMarkup(<DrawerItemIcon as={Icons.Trash} />)).toThrow(
      '<DrawerItem> part must be rendered inside <DrawerItem>.'
    );
  });
});

describe('ConfirmDrawer & confirmDrawer()', () => {
  it('renders variants in both themes and locks dismissal while pending', () => {
    for (const themeName of ['dark', 'light'] as const) {
      const tokens = getTokensForTheme(themeName);
      const expectedBg = {
        default: tokens.colors.accentBg,
        danger: tokens.colors.failureBg,
        success: tokens.colors.accent,
      };

      for (const variant of CONFIRM_VARIANTS) {
        const html = renderToStaticMarkup(
          <ThemeProvider theme={themeName}>
            <ConfirmDrawer
              open
              onOpenChange={() => {}}
              onConfirm={() => {}}
              variant={variant}
              title="Delete lead?"
              description="This cannot be undone."
              confirmLabel="Delete"
              cancelLabel="Keep"
            />
          </ThemeProvider>
        );

        expect(html).toContain('Delete lead?');
        expect(html).toContain('This cannot be undone.');
        expect(html).not.toContain('data-spinner=""');
        expect(html).toContain(`&quot;backgroundColor&quot;:&quot;${expectedBg[variant]}&quot;`);
      }
    }

    resetRnMockHandlers();
    let openCalls = 0;
    let confirmCalls = 0;
    const pendingHtml = renderToStaticMarkup(
      <ThemeProvider theme="dark">
        <ConfirmDrawer
          open
          pending
          onOpenChange={() => {
            openCalls += 1;
          }}
          onConfirm={() => {
            confirmCalls += 1;
          }}
          title="Publishing..."
        >
          <Text>Custom body</Text>
        </ConfirmDrawer>
      </ThemeProvider>
    );

    expect(pendingHtml).toContain('Custom body');
    expect(pendingHtml).toContain('data-spinner=""');
    expect(pendingHtml).toContain('data-press-behavior="none"');
    expect(pendingHtml).toContain('data-pan-down-to-close="false"');

    for (const handler of rnMockState.pressHandlers) {
      handler.onPress?.({});
    }
    rnMockState.lastSheetOnDismiss?.();
    expect(openCalls).toBe(0);
    expect(confirmCalls).toBe(0);
  });

  it('resolves confirmDrawer() to true on confirm and false on cancel', async () => {
    const confirmed = confirmDrawer({
      title: 'Archive lead?',
      description: 'Moves lead out of inbox.',
      variant: 'default',
    });

    const openHtml = renderToStaticMarkup(
      <ThemeProvider theme="dark">
        <ImperativeDialogHost />
      </ThemeProvider>
    );
    expect(openHtml).toContain('Archive lead?');

    // [0] = DrawerClose X, [1] = Cancel, [2] = Confirm
    rnMockState.pressHandlers[2]?.onPress?.({});
    expect(await confirmed).toBe(true);

    resetRnMockHandlers();
    const cancelled = confirmDrawer({ title: 'Delete lead?', variant: 'danger' });
    renderToStaticMarkup(
      <ThemeProvider theme="light">
        <ImperativeDialogHost />
      </ThemeProvider>
    );
    rnMockState.pressHandlers[1]?.onPress?.({});
    expect(await cancelled).toBe(false);
  });
});
