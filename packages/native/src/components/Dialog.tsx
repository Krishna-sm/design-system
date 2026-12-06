import { type ReactNode, useCallback } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  type PressableProps,
  type StyleProp,
  StyleSheet,
  View,
  type ViewProps,
  type ViewStyle,
} from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTokens } from '@base-ds/tokens/react-native';
import {
  clonePressChild,
  GlassSurface,
  OverlayScrim,
  useDialogOpenStyle,
} from '../lib/overlay.tsx';
import { createStyledContext } from '../lib/styled-context.tsx';
import { Button, ButtonIcon } from './Button.tsx';
import { Icons } from './Icons.tsx';
import { Scroll } from './Scroll.tsx';
import { Text, type TextProps } from './Text.tsx';

export const DIALOG_POSITIONS = ['center', 'top'] as const;
export type DialogPosition = (typeof DIALOG_POSITIONS)[number];

export type DialogStyleContext = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  position: DialogPosition;
  fullscreen: boolean;
  closeOnOutsidePress: boolean;
  closeOnBackGesture: boolean;
};

const [DialogProvider, useDialogStyle] = createStyledContext<DialogStyleContext>('Dialog');

export type DialogProps = {
  open: boolean;
  onOpenChange?: (open: boolean) => void;
  position?: DialogPosition;
  /** Edge-to-edge takeover: fills the screen without glass blur or centering gutter. */
  fullscreen?: boolean;
  /** Dismiss when tapping the dimmed scrim outside the dialog. Defaults to `true`. */
  closeOnOutsidePress?: boolean;
  /** Dismiss on hardware back button or iOS modal back gesture. Defaults to `true`. */
  closeOnBackGesture?: boolean;
  children?: ReactNode;
};

/**
 * Modal dialog root. Floating dialogs render a glass pane (`expo-blur`) over an
 * accent-tinted scrim; `fullscreen` drops the blur and fills the viewport.
 */
export function Dialog({
  open,
  onOpenChange,
  position = 'center',
  fullscreen = false,
  closeOnOutsidePress = true,
  closeOnBackGesture = true,
  children,
}: DialogProps) {
  const handleOpenChange = useCallback(
    (nextOpen: boolean) => {
      onOpenChange?.(nextOpen);
    },
    [onOpenChange]
  );

  return (
    <DialogProvider
      value={{
        open,
        onOpenChange: handleOpenChange,
        position,
        fullscreen,
        closeOnOutsidePress,
        closeOnBackGesture,
      }}
    >
      {children}
    </DialogProvider>
  );
}

export type DialogContentProps = Omit<ViewProps, 'children' | 'style'> & {
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
};

/**
 * The modal presentation layer (`Modal` + `OverlayScrim` + animated `GlassSurface`).
 */
export function DialogContent({
  style,
  children,
  accessibilityLabel,
  ...props
}: DialogContentProps) {
  const { open, onOpenChange, position, fullscreen, closeOnOutsidePress, closeOnBackGesture } =
    useDialogStyle();
  const tokens = useTokens();
  const insets = useSafeAreaInsets();
  const openAnimatedStyle = useDialogOpenStyle(open, fullscreen);

  const dismiss = () => onOpenChange(false);

  if (!open) return null;

  const viewportStyle: ViewStyle = fullscreen
    ? styles.fullscreenViewport
    : {
        justifyContent: position === 'top' ? 'flex-start' : 'center',
        paddingHorizontal: tokens.spacing['4'],
        paddingTop:
          position === 'top'
            ? insets.top + tokens.spacing['8']
            : Math.max(insets.top, tokens.spacing['4']),
        paddingBottom: Math.max(insets.bottom, tokens.spacing['4']),
      };

  const cardPaddingStyle: ViewStyle = fullscreen
    ? {
        paddingTop: insets.top + tokens.spacing['4'],
        paddingBottom: Math.max(insets.bottom, tokens.spacing['4']),
        paddingHorizontal: tokens.spacing['4'],
        gap: tokens.spacing['3'],
      }
    : {
        padding: tokens.spacing['4'],
        gap: tokens.spacing['3'],
      };

  return (
    <Modal
      transparent
      visible={open}
      statusBarTranslucent
      animationType="none"
      onRequestClose={() => {
        if (closeOnBackGesture) dismiss();
      }}
    >
      <View style={styles.root}>
        <OverlayScrim open={open} disabled={!closeOnOutsidePress} onPress={dismiss} />
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          pointerEvents="box-none"
          style={[styles.viewport, viewportStyle]}
        >
          <Animated.View
            style={[fullscreen ? styles.fullscreenFrame : styles.floatingFrame, openAnimatedStyle]}
          >
            <GlassSurface
              glass={!fullscreen}
              stretch={fullscreen}
              depth={2}
              borderRadius={fullscreen ? 0 : tokens.radius.xl}
              shadow={!fullscreen}
              accessibilityViewIsModal
              accessibilityLabel={accessibilityLabel}
              role="dialog"
              {...props}
              style={[fullscreen ? styles.fullscreenSurface : styles.floatingSurface, style]}
            >
              <View
                style={[
                  styles.contentInner,
                  fullscreen && styles.fullscreenInner,
                  cardPaddingStyle,
                ]}
              >
                {children}
              </View>
            </GlassSurface>
          </Animated.View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

export type DialogTitleProps = TextProps;

/** Primary heading inside `DialogContent`. */
export function DialogTitle({
  variant = 'heading',
  weight = 'semibold',
  tone = 'ink',
  accessibilityRole = 'header',
  ...props
}: DialogTitleProps) {
  useDialogStyle();
  return (
    <Text
      variant={variant}
      weight={weight}
      tone={tone}
      accessibilityRole={accessibilityRole}
      {...props}
    />
  );
}

export type DialogDescriptionProps = TextProps;

/** Supporting copy below `DialogTitle`. */
export function DialogDescription({
  variant = 'label',
  weight = 'regular',
  tone = 'ink-muted',
  ...props
}: DialogDescriptionProps) {
  useDialogStyle();
  return <Text variant={variant} weight={weight} tone={tone} {...props} />;
}

export type DialogBodyProps = ViewProps & {
  /** Wrap contents in a `Scroll` view when the body can overflow tall screens. */
  scroll?: boolean;
  contentContainerStyle?: StyleProp<ViewStyle>;
  children?: ReactNode;
};

/** Main content area of a dialog, optionally scrollable. */
export function DialogBody({
  scroll = false,
  style,
  contentContainerStyle,
  children,
  ...props
}: DialogBodyProps) {
  const { fullscreen } = useDialogStyle();
  const tokens = useTokens();

  if (scroll) {
    return (
      <Scroll
        fit={!fullscreen}
        style={style}
        contentContainerStyle={[{ gap: tokens.spacing['3'] }, contentContainerStyle]}
      >
        {children}
      </Scroll>
    );
  }

  return (
    <View
      {...props}
      style={[
        fullscreen ? styles.fullscreenBody : styles.body,
        { gap: tokens.spacing['3'] },
        style,
      ]}
    >
      {children}
    </View>
  );
}

export type DialogFooterProps = ViewProps & {
  children?: ReactNode;
};

/** Right-aligned action row at the bottom of `DialogContent`. */
export function DialogFooter({ style, children, ...props }: DialogFooterProps) {
  useDialogStyle();
  const tokens = useTokens();

  return (
    <View
      {...props}
      style={[
        styles.footer,
        {
          gap: tokens.spacing['2'],
          paddingTop: tokens.spacing['1'],
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

export type DialogCloseProps = Omit<PressableProps, 'children'> & {
  children?: ReactNode;
};

/**
 * Dismisses the enclosing `Dialog`. Wraps a child button without nesting
 * `Pressable`s, or renders a default ghost close icon button when empty.
 */
export function DialogClose({
  children,
  onPress,
  accessibilityLabel = 'Close dialog',
  ...props
}: DialogCloseProps) {
  const { onOpenChange } = useDialogStyle();

  const handlePress: NonNullable<PressableProps['onPress']> = (event) => {
    onPress?.(event);
    onOpenChange(false);
  };

  if (children === undefined || children === null) {
    return (
      <Button
        variant="ghost"
        size="icon-sm"
        accessibilityLabel={accessibilityLabel}
        onPress={handlePress}
      >
        <ButtonIcon as={Icons.X} />
      </Button>
    );
  }

  const composed = clonePressChild(children, handlePress);
  if (composed) return composed;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={handlePress}
      {...props}
    >
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  viewport: {
    flex: 1,
    alignItems: 'center',
  },
  fullscreenViewport: {
    flex: 1,
    alignItems: 'stretch',
    justifyContent: 'flex-start',
  },
  floatingFrame: {
    width: '100%',
    maxWidth: 480,
    maxHeight: '90%',
  },
  fullscreenFrame: {
    flex: 1,
    width: '100%',
  },
  floatingSurface: {
    width: '100%',
    maxHeight: '100%',
  },
  fullscreenSurface: {
    flex: 1,
    width: '100%',
  },
  contentInner: {
    flexShrink: 1,
    minHeight: 0,
  },
  fullscreenInner: {
    flex: 1,
  },
  body: {
    flexShrink: 1,
    minHeight: 0,
  },
  fullscreenBody: {
    flex: 1,
    minHeight: 0,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    flexWrap: 'wrap',
  },
});
