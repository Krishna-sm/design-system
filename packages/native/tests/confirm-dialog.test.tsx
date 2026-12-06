import { beforeEach, describe, expect, it } from 'bun:test';
import { renderToStaticMarkup } from 'react-dom/server';
import { getTokensForTheme } from '@base-ds/tokens/native';
import { resetRnMockHandlers, rnMockState } from './rn-mock.tsx';

const { ThemeProvider } = await import('@base-ds/tokens/react-native');
const { CONFIRM_VARIANTS, ConfirmDialog, confirm } =
  await import('../src/components/ConfirmDialog.tsx');
const { Dialog, DialogContent, DialogTitle } = await import('../src/components/Dialog.tsx');
const { ImperativeDialogHost, openDialog } = await import('../src/components/ImperativeDialog.tsx');
const { Text } = await import('../src/components/Text.tsx');

beforeEach(() => {
  resetRnMockHandlers();
  rnMockState.reducedMotion = false;
});

describe('ConfirmDialog', () => {
  it('maps variants to Button colors across dark and light themes', () => {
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
            <ConfirmDialog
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

        expect(html).toContain('data-role="dialog"');
        expect(html).toContain('Delete lead?');
        expect(html).toContain('This cannot be undone.');
        expect(html).toContain('Delete');
        expect(html).toContain('Keep');
        expect(html).not.toContain('data-spinner=""');
        expect(html).toContain(`&quot;backgroundColor&quot;:&quot;${expectedBg[variant]}&quot;`);
      }
    }
  });

  it('renders rich body elements and locks dismissal while pending', () => {
    let openCalls = 0;
    let confirmCalls = 0;

    const html = renderToStaticMarkup(
      <ThemeProvider theme="dark">
        <ConfirmDialog
          open
          pending
          onOpenChange={() => {
            openCalls += 1;
          }}
          onConfirm={() => {
            confirmCalls += 1;
          }}
          title="Publish changes?"
        >
          <Text tone="ink-muted">Custom rich body</Text>
        </ConfirmDialog>
      </ThemeProvider>
    );

    expect(html).toContain('Custom rich body');
    expect(html).toContain('data-spinner=""');
    expect(html).toContain('data-busy="true"');
    expect(html).toContain('data-disabled="true"');

    for (const handler of rnMockState.pressHandlers) {
      handler.onPress?.({});
    }
    rnMockState.lastModalOnRequestClose?.();

    expect(openCalls).toBe(0);
    expect(confirmCalls).toBe(0);
  });
});

describe('ImperativeDialog & confirm()', () => {
  it('resolves confirm() to true when confirmed and clears ImperativeDialogHost', async () => {
    const promise = confirm({
      title: 'Delete lead?',
      description: 'Permanent action.',
      variant: 'danger',
      confirmLabel: 'Delete',
    });

    const openHtml = renderToStaticMarkup(
      <ThemeProvider theme="dark">
        <ImperativeDialogHost />
      </ThemeProvider>
    );
    expect(openHtml).toContain('Delete lead?');
    expect(openHtml).toContain('Permanent action.');

    // [0] = scrim, [1] = Cancel, [2] = Confirm
    const confirmButton = rnMockState.pressHandlers[2];
    confirmButton?.onPress?.({});

    expect(await promise).toBe(true);

    const closedHtml = renderToStaticMarkup(
      <ThemeProvider theme="dark">
        <ImperativeDialogHost />
      </ThemeProvider>
    );
    expect(closedHtml).toBe('');
  });

  it('resolves confirm() to false on cancel, scrim dismiss, or AbortSignal', async () => {
    const cancelled = confirm({ title: 'Discard draft?' });
    renderToStaticMarkup(
      <ThemeProvider theme="light">
        <ImperativeDialogHost />
      </ThemeProvider>
    );
    rnMockState.pressHandlers[1]?.onPress?.({});
    expect(await cancelled).toBe(false);

    resetRnMockHandlers();
    const scrimDismissed = confirm({ title: 'Dismiss via scrim?' });
    renderToStaticMarkup(
      <ThemeProvider theme="light">
        <ImperativeDialogHost />
      </ThemeProvider>
    );
    rnMockState.pressHandlers[0]?.onPress?.({});
    expect(await scrimDismissed).toBe(false);

    const controller = new AbortController();
    const aborted = confirm({ title: 'Aborted?' }, { signal: controller.signal });
    controller.abort();
    expect(await aborted).toBe(false);
  });

  it('closes programmatic openDialog handles with reason programmatic', async () => {
    function CustomManaged({
      open,
      onOpenChange,
      label,
    }: {
      open: boolean;
      onOpenChange: (next: boolean) => void;
      label: string;
    }) {
      return (
        <Dialog open={open} onOpenChange={onOpenChange}>
          <DialogContent>
            <DialogTitle>{label}</DialogTitle>
          </DialogContent>
        </Dialog>
      );
    }

    const handle = openDialog(CustomManaged, { label: 'Managed title' });
    expect(handle.isOpen()).toBe(true);

    const html = renderToStaticMarkup(
      <ThemeProvider theme="dark">
        <ImperativeDialogHost />
      </ThemeProvider>
    );
    expect(html).toContain('Managed title');

    expect(handle.close()).toBe(true);
    expect(handle.close()).toBe(false);
    expect(handle.isOpen()).toBe(false);
    expect(await handle.closed).toEqual({ id: handle.id, reason: 'programmatic' });
  });
});
