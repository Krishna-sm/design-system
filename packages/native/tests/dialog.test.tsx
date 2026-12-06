import { beforeEach, describe, expect, it } from 'bun:test';
import { renderToStaticMarkup } from 'react-dom/server';
import { getTokensForTheme } from '@base-ds/tokens/native';
import { resetRnMockHandlers, rnMockState } from './rn-mock.tsx';

const { ThemeProvider } = await import('@base-ds/tokens/react-native');
const { Button, ButtonText } = await import('../src/components/Button.tsx');
const {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} = await import('../src/components/Dialog.tsx');
const { Text } = await import('../src/components/Text.tsx');

beforeEach(() => {
  resetRnMockHandlers();
  rnMockState.reducedMotion = false;
});

describe('Dialog', () => {
  it('renders glass blur surface, scrim, role, and themed text across dark and light themes', () => {
    for (const themeName of ['dark', 'light'] as const) {
      const tokens = getTokensForTheme(themeName);
      const html = renderToStaticMarkup(
        <ThemeProvider theme={themeName}>
          <Dialog open onOpenChange={() => {}}>
            <DialogContent accessibilityLabel="Rename lead">
              <DialogTitle>Rename lead</DialogTitle>
              <DialogDescription>Visible to workspace members.</DialogDescription>
              <DialogBody>
                <Text>Body copy</Text>
              </DialogBody>
              <DialogFooter>
                <DialogClose>
                  <Button variant="ghost">
                    <ButtonText>Cancel</ButtonText>
                  </Button>
                </DialogClose>
                <Button variant="accent">
                  <ButtonText>Save</ButtonText>
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </ThemeProvider>
      );

      expect(html).toContain('data-rn-modal=""');
      expect(html).toContain('data-visible="true"');
      expect(html).toContain('data-role="dialog"');
      expect(html).toContain('data-modal-view="true"');
      expect(html).toContain(`data-tint="${themeName}"`);
      expect(html).toContain(`&quot;backgroundColor&quot;:&quot;${tokens.colors.menuGlass}&quot;`);
      expect(html).toContain('Rename lead');
      expect(html).toContain('Visible to workspace members.');
      expect(html).toContain('Body copy');
      expect(html).toContain('Cancel');
      expect(html).toContain('Save');
    }
  });

  it('omits modal output when closed and drops glass blur in fullscreen mode', () => {
    const dark = getTokensForTheme('dark');
    const closedHtml = renderToStaticMarkup(
      <ThemeProvider theme="dark">
        <Dialog open={false}>
          <DialogContent>
            <DialogTitle>Hidden</DialogTitle>
          </DialogContent>
        </Dialog>
      </ThemeProvider>
    );
    expect(closedHtml).toBe('');

    const fullscreenHtml = renderToStaticMarkup(
      <ThemeProvider theme="dark">
        <Dialog open fullscreen>
          <DialogContent>
            <DialogTitle>Fullscreen</DialogTitle>
            <DialogBody scroll>
              <Text>Scrollable body</Text>
            </DialogBody>
          </DialogContent>
        </Dialog>
      </ThemeProvider>
    );
    expect(fullscreenHtml).not.toContain('data-expo-blur=""');
    expect(fullscreenHtml).toContain(
      `&quot;backgroundColor&quot;:&quot;${dark.colors.dialog}&quot;`
    );
    expect(fullscreenHtml).toContain('data-rn-scroll=""');
  });

  it('dismisses on scrim press, DialogClose press, and back gesture unless disabled', () => {
    let calls: boolean[] = [];
    renderToStaticMarkup(
      <ThemeProvider theme="dark">
        <Dialog open onOpenChange={(next) => calls.push(next)}>
          <DialogContent>
            <DialogTitle>Confirm</DialogTitle>
            <DialogFooter>
              <DialogClose />
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </ThemeProvider>
    );

    // Scrim press handler is registered before DialogClose.
    const scrim = rnMockState.pressHandlers[0];
    const closeBtn = rnMockState.pressHandlers.find((h) => h.label === 'Close dialog');
    scrim?.onPress?.({});
    closeBtn?.onPress?.({});
    rnMockState.lastModalOnRequestClose?.();
    expect(calls).toEqual([false, false, false]);

    resetRnMockHandlers();
    calls = [];
    renderToStaticMarkup(
      <ThemeProvider theme="dark">
        <Dialog
          open
          onOpenChange={(next) => calls.push(next)}
          closeOnOutsidePress={false}
          closeOnBackGesture={false}
        >
          <DialogContent>
            <DialogTitle>Locked</DialogTitle>
          </DialogContent>
        </Dialog>
      </ThemeProvider>
    );

    const lockedScrim = rnMockState.pressHandlers[0];
    expect(lockedScrim?.onPress).toBeUndefined();
    rnMockState.lastModalOnRequestClose?.();
    expect(calls).toEqual([]);
  });

  it('throws when Dialog parts render outside Dialog', () => {
    expect(() =>
      renderToStaticMarkup(
        <ThemeProvider theme="dark">
          <DialogContent>
            <DialogTitle>Orphan</DialogTitle>
          </DialogContent>
        </ThemeProvider>
      )
    ).toThrow('<Dialog> part must be rendered inside <Dialog>.');
    expect(() => renderToStaticMarkup(<DialogTitle>Orphan</DialogTitle>)).toThrow(
      '<Dialog> part must be rendered inside <Dialog>.'
    );
    expect(() => renderToStaticMarkup(<DialogDescription>Orphan</DialogDescription>)).toThrow(
      '<Dialog> part must be rendered inside <Dialog>.'
    );
    expect(() => renderToStaticMarkup(<DialogBody>Orphan</DialogBody>)).toThrow(
      '<Dialog> part must be rendered inside <Dialog>.'
    );
    expect(() => renderToStaticMarkup(<DialogFooter />)).toThrow(
      '<Dialog> part must be rendered inside <Dialog>.'
    );
    expect(() => renderToStaticMarkup(<DialogClose />)).toThrow(
      '<Dialog> part must be rendered inside <Dialog>.'
    );
  });
});
