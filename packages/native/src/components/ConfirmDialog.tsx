import type { StyleProp, ViewStyle } from 'react-native';
import { Activity, type ReactNode, useState } from 'react';
import { Button, ButtonSpinner, ButtonText, type ButtonVariant } from './Button.tsx';
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  type DialogPosition,
  DialogTitle,
} from './Dialog.tsx';
import {
  type ManagedDialogProps,
  type OpenDialogOptions,
  openDialog,
  type PropsSource,
} from './ImperativeDialog.tsx';

export const CONFIRM_VARIANTS = ['default', 'danger', 'success'] as const;
export type ConfirmVariant = (typeof CONFIRM_VARIANTS)[number];

const BUTTON_VARIANT: Record<ConfirmVariant, ButtonVariant> = {
  default: 'accent',
  danger: 'danger',
  success: 'cta',
};

/** Presentation options for `ConfirmDialog` and imperative `confirm()` calls. */
export type ConfirmDialogDisplayProps = {
  title: string;
  /** Supporting message rendered inside `DialogDescription`. */
  description?: string;
  /** Optional custom body rendered inside `DialogBody`. */
  children?: ReactNode;
  /** Confirm button emphasis (`default` uses `accent`, `danger` uses `danger`, `success` uses `cta`). */
  variant?: ConfirmVariant;
  confirmLabel?: string;
  cancelLabel?: string;
  position?: DialogPosition;
  style?: StyleProp<ViewStyle>;
};

export type ConfirmDialogProps = ManagedDialogProps &
  ConfirmDialogDisplayProps & {
    onConfirm: () => void;
    /** Disables actions, displays a spinner, and blocks scrim/back dismissal while true. */
    pending?: boolean;
  };

/**
 * Confirmation dialog built on `Dialog` and `Button`. Supports controlled
 * usage (`ConfirmDialog`) and promise-based usage (`confirm()`).
 */
export function ConfirmDialog({
  open,
  onOpenChange,
  onConfirm,
  pending = false,
  title,
  description,
  children,
  variant = 'default',
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  position,
  style,
}: ConfirmDialogProps) {
  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!pending) onOpenChange(nextOpen);
      }}
      position={position}
      closeOnOutsidePress={!pending}
      closeOnBackGesture={!pending}
    >
      <DialogContent style={style}>
        <DialogTitle>{title}</DialogTitle>
        <Activity mode={description !== undefined ? 'visible' : 'hidden'}>
          <DialogDescription>{description}</DialogDescription>
        </Activity>
        <Activity mode={children !== undefined ? 'visible' : 'hidden'}>
          <DialogBody>{children}</DialogBody>
        </Activity>
        <DialogFooter>
          <Button
            variant="ghost"
            disabled={pending}
            onPress={() => {
              if (!pending) onOpenChange(false);
            }}
          >
            <ButtonText>{cancelLabel}</ButtonText>
          </Button>
          <Button
            variant={BUTTON_VARIANT[variant]}
            loading={pending}
            onPress={() => {
              if (!pending) onConfirm();
            }}
          >
            <Activity mode={pending ? 'visible' : 'hidden'}>
              <ButtonSpinner />
            </Activity>
            <ButtonText>{confirmLabel}</ButtonText>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

type ManagedConfirmProps = ManagedDialogProps &
  ConfirmDialogDisplayProps & {
    onChoice: (confirmed: boolean) => void;
  };

function ManagedConfirm({
  onChoice,
  open: managedOpen,
  onOpenChange,
  ...display
}: ManagedConfirmProps) {
  const [open, setOpen] = useState(true);

  const close = (choice: boolean) => {
    if (!open) return;
    setOpen(false);
    onChoice(choice);
    onOpenChange(false);
  };

  return (
    <ConfirmDialog
      {...display}
      open={managedOpen && open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) close(false);
      }}
      onConfirm={() => close(true)}
    />
  );
}

/**
 * Opens a confirmation `Dialog` through `<ImperativeDialogHost />` and resolves
 * `true` when confirmed or `false` when cancelled or dismissed.
 */
export async function confirm(
  props: PropsSource<ConfirmDialogDisplayProps>,
  options?: OpenDialogOptions
): Promise<boolean> {
  let confirmed = false;
  const display = typeof props === 'function' ? props : () => props;
  const handle = openDialog(
    ManagedConfirm,
    () => ({
      ...display(),
      onChoice: (choice: boolean) => {
        confirmed = choice;
      },
    }),
    options
  );
  await handle.closed;
  return confirmed;
}

/** Alias for `confirm` matching `@base-ds/web`'s export name. */
export const confirmDialog = confirm;
