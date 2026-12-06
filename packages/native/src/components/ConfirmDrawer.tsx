import { Activity, type ReactNode } from 'react';
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';
import { useTokens } from '@base-ds/tokens/react-native';
import { Button, ButtonSpinner, ButtonText } from './Button.tsx';
import { CONFIRM_BUTTON_VARIANT, type ConfirmVariant } from './ConfirmDialog.tsx';
import {
  type ManagedDialogProps,
  type OpenDialogOptions,
  openConfirm,
  type PropsSource,
} from './ImperativeDialog.tsx';
import {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerTitle,
} from './MobileDrawer.tsx';

export type ConfirmDrawerDisplayProps = {
  title: string;
  /** Supporting message rendered inside `DrawerDescription`. */
  description?: string;
  /** Optional custom content rendered inside `DrawerBody`. */
  children?: ReactNode;
  /** Confirm button emphasis (`default` uses `accent`, `danger` uses `danger`, `success` uses `cta`). */
  variant?: ConfirmVariant;
  confirmLabel?: string;
  cancelLabel?: string;
  snapPoints?: (string | number)[];
  style?: StyleProp<ViewStyle>;
};

export type ConfirmDrawerProps = ManagedDialogProps &
  ConfirmDrawerDisplayProps & {
    onConfirm: () => void;
    /** Disables actions, displays a spinner, and locks backdrop/swipe dismissal while true. */
    pending?: boolean;
  };

/**
 * Confirmation bottom sheet built on `Drawer` and `Button`. Supports controlled
 * usage (`ConfirmDrawer`) and promise-based usage (`confirmDrawer()`).
 */
export function ConfirmDrawer({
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
  snapPoints,
  style,
}: ConfirmDrawerProps) {
  const tokens = useTokens();

  return (
    <Drawer
      open={open}
      onOpenChange={(nextOpen) => {
        if (!pending) onOpenChange(nextOpen);
      }}
      closeOnOutsidePress={!pending}
      closeOnBackGesture={!pending}
    >
      <DrawerContent snapPoints={snapPoints} style={style}>
        <View style={[styles.headerRow, { gap: tokens.spacing['3'] }]}>
          <DrawerTitle style={styles.title}>{title}</DrawerTitle>
          <DrawerClose disabled={pending} accessibilityLabel="Close confirmation" />
        </View>
        <Activity mode={description !== undefined ? 'visible' : 'hidden'}>
          <DrawerDescription>{description}</DrawerDescription>
        </Activity>
        <Activity mode={children !== undefined ? 'visible' : 'hidden'}>
          <DrawerBody>{children}</DrawerBody>
        </Activity>
        <DrawerFooter style={styles.footer}>
          <Button
            variant="outlined"
            disabled={pending}
            style={[styles.actionButton, { borderRadius: tokens.radius.full }]}
            onPress={() => onOpenChange(false)}
          >
            <ButtonText>{cancelLabel}</ButtonText>
          </Button>
          <Button
            variant={CONFIRM_BUTTON_VARIANT[variant]}
            loading={pending}
            style={[styles.actionButton, { borderRadius: tokens.radius.full }]}
            onPress={onConfirm}
          >
            <Activity mode={pending ? 'visible' : 'hidden'}>
              <ButtonSpinner />
            </Activity>
            <ButtonText>{confirmLabel}</ButtonText>
          </Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}

/**
 * Opens a confirmation `Drawer` through `<ImperativeDialogHost />` and resolves
 * `true` when confirmed or `false` when cancelled or dismissed.
 */
export function confirmDrawer(
  props: PropsSource<ConfirmDrawerDisplayProps>,
  options?: OpenDialogOptions
): Promise<boolean> {
  return openConfirm(ConfirmDrawer, props, options);
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    flex: 1,
    minWidth: 0,
  },
  footer: {
    flexWrap: 'nowrap',
  },
  actionButton: {
    flex: 1,
    minWidth: 0,
  },
});
