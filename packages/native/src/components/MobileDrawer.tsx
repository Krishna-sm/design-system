import {
  BottomSheetBackdrop,
  type BottomSheetBackdropProps,
  type BottomSheetBackgroundProps,
  BottomSheetModal,
  BottomSheetScrollView,
  BottomSheetView,
} from '@gorhom/bottom-sheet';
import { type ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import {
  Keyboard,
  Pressable,
  type PressableProps,
  type StyleProp,
  StyleSheet,
  useWindowDimensions,
  View,
  type ViewProps,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ThemeProvider, useTokens } from '@base-ds/tokens/react-native';
import { clonePressChild, GlassSurface } from '../lib/overlay.tsx';
import { createStyledContext } from '../lib/styled-context.tsx';
import { Button, ButtonIcon, type ButtonSize, type ButtonVariant } from './Button.tsx';
import { Icon, type IconProps, Icons } from './Icons.tsx';
import { Layer } from './Layer.tsx';
import { Text, type TextProps } from './Text.tsx';

const SHEET_TOP_RADIUS = 36;

export const DRAWER_ITEM_VARIANTS = ['default', 'danger'] as const;
export type DrawerItemVariant = (typeof DRAWER_ITEM_VARIANTS)[number];

export type DrawerStyleContext = {
  open: boolean;
  setOpen: (open: boolean) => void;
  closeOnOutsidePress: boolean;
  closeOnBackGesture: boolean;
};

const [DrawerProvider, useDrawerStyle] = createStyledContext<DrawerStyleContext>('Drawer');

export type DrawerItemStyleContext = {
  variant: DrawerItemVariant;
  disabled: boolean;
  pressed: boolean;
};

const [DrawerItemProvider, useDrawerItemStyle] =
  createStyledContext<DrawerItemStyleContext>('DrawerItem');

export type DrawerProps = {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Dismiss when tapping the backdrop outside the sheet. Defaults to `true`. */
  closeOnOutsidePress?: boolean;
  /** Dismiss via pan-down swipe gesture. Defaults to `true`. */
  closeOnBackGesture?: boolean;
  children?: ReactNode;
};

/**
 * Bottom-sheet drawer backed by `@gorhom/bottom-sheet` (`BottomSheetModal`)
 * with an `expo-blur` glass surface. Requires `BottomSheetModalProvider` at the
 * app root.
 */
export function Drawer({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  closeOnOutsidePress = true,
  closeOnBackGesture = true,
  children,
}: DrawerProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const isControlled = openProp !== undefined;
  const open = isControlled ? openProp : uncontrolledOpen;

  const setOpen = useCallback(
    (nextOpen: boolean) => {
      if (!isControlled) setUncontrolledOpen(nextOpen);
      onOpenChange?.(nextOpen);
    },
    [isControlled, onOpenChange]
  );

  return (
    <DrawerProvider
      value={{
        open,
        setOpen,
        closeOnOutsidePress,
        closeOnBackGesture,
      }}
    >
      {children}
    </DrawerProvider>
  );
}

export type DrawerTriggerRenderState = {
  open: boolean;
  onPress: () => void;
};

export type DrawerTriggerProps = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  children?: ReactNode | ((state: DrawerTriggerRenderState) => ReactNode);
};

/** Opens the enclosing `Drawer`. Composes `onPress` onto a DS button child or wraps content in `Button`. */
export function DrawerTrigger({
  variant = 'outlined',
  size = 'md',
  disabled = false,
  children,
}: DrawerTriggerProps) {
  const { open, setOpen } = useDrawerStyle();

  const handleOpen = () => {
    if (disabled) return;
    Keyboard.dismiss();
    setOpen(true);
  };

  if (typeof children === 'function') {
    return <>{children({ open, onPress: handleOpen })}</>;
  }

  const composed = clonePressChild(children, handleOpen, disabled);
  if (composed) return composed;

  return (
    <Button
      variant={variant}
      size={size}
      disabled={disabled}
      accessibilityState={{ expanded: open, disabled }}
      onPress={handleOpen}
    >
      {children}
    </Button>
  );
}

export type DrawerContentProps = Omit<ViewProps, 'children' | 'style'> & {
  snapPoints?: (string | number)[];
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
};

/**
 * The bottom sheet surface (`BottomSheetModal` + `GlassSurface` + backdrop).
 * Renders inside a full-screen `Modal` container and bridges `ThemeProvider`
 * and `DrawerProvider` across the portal boundary.
 */
export function DrawerContent({ snapPoints, style, children, ...props }: DrawerContentProps) {
  const drawer = useDrawerStyle();
  const tokens = useTokens();
  const insets = useSafeAreaInsets();
  const { height: windowHeight } = useWindowDimensions();
  const sheetRef = useRef<BottomSheetModal>(null);
  const wasOpen = useRef(false);

  useEffect(() => {
    const modal = sheetRef.current;
    if (!modal) return;
    if (drawer.open) {
      wasOpen.current = true;
      modal.present();
    } else if (wasOpen.current) {
      wasOpen.current = false;
      modal.dismiss();
    }
  }, [drawer.open]);

  const renderBackdrop = useCallback(
    (backdropProps: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop
        {...backdropProps}
        appearsOnIndex={0}
        disappearsOnIndex={-1}
        pressBehavior={drawer.closeOnOutsidePress ? 'close' : 'none'}
      />
    ),
    [drawer.closeOnOutsidePress]
  );

  const renderBackground = useCallback(
    ({ pointerEvents, style: bgStyle }: BottomSheetBackgroundProps) => (
      <ThemeProvider theme={tokens.theme}>
        <GlassSurface
          fill
          depth={2}
          borderRadius={SHEET_TOP_RADIUS}
          bottomRadius={0}
          shadow={false}
          pointerEvents={pointerEvents}
          style={bgStyle}
        />
      </ThemeProvider>
    ),
    [tokens.theme]
  );

  const contentStyle: StyleProp<ViewStyle> = [
    snapPoints ? styles.snapContainer : styles.dynamicContainer,
    {
      paddingHorizontal: tokens.spacing['4'],
      paddingTop: tokens.spacing['1'],
      paddingBottom: Math.max(insets.bottom, tokens.spacing['4']),
      gap: tokens.spacing['3'],
    },
    style,
  ];

  const hasSnapPoints = snapPoints !== undefined;

  return (
    <BottomSheetModal
      ref={sheetRef}
      snapPoints={snapPoints}
      enableDynamicSizing={!hasSnapPoints}
      maxDynamicContentSize={Math.round(windowHeight * 0.85)}
      enablePanDownToClose={drawer.closeOnBackGesture}
      keyboardBehavior="interactive"
      keyboardBlurBehavior="restore"
      onDismiss={() => {
        wasOpen.current = false;
        if (drawer.open) drawer.setOpen(false);
      }}
      backdropComponent={renderBackdrop}
      backgroundComponent={renderBackground}
      handleIndicatorStyle={{
        backgroundColor: tokens.colors.edge,
        width: 36,
      }}
    >
      {/* Bridge ThemeProvider and DrawerProvider across BottomSheetModal's portal boundary. */}
      <ThemeProvider theme={tokens.theme}>
        <DrawerProvider value={drawer}>
          {hasSnapPoints ? (
            <View {...props} style={contentStyle}>
              {children}
            </View>
          ) : (
            <BottomSheetView {...props} style={contentStyle}>
              {children}
            </BottomSheetView>
          )}
        </DrawerProvider>
      </ThemeProvider>
    </BottomSheetModal>
  );
}

export type DrawerTitleProps = TextProps;

/** Primary heading inside `DrawerContent`. */
export function DrawerTitle({
  variant = 'heading',
  weight = 'semibold',
  tone = 'ink',
  accessibilityRole = 'header',
  ...props
}: DrawerTitleProps) {
  useDrawerStyle();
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

export type DrawerDescriptionProps = TextProps;

/** Supporting copy below `DrawerTitle`. */
export function DrawerDescription({
  variant = 'label',
  weight = 'regular',
  tone = 'ink-muted',
  ...props
}: DrawerDescriptionProps) {
  useDrawerStyle();
  return <Text variant={variant} weight={weight} tone={tone} {...props} />;
}

export type DrawerBodyProps = ViewProps & {
  /** Use `BottomSheetScrollView` when contents can exceed a `snapPoints` sheet. */
  scroll?: boolean;
  contentContainerStyle?: StyleProp<ViewStyle>;
  children?: ReactNode;
};

/** Main content area inside `DrawerContent`. */
export function DrawerBody({
  scroll = false,
  style,
  contentContainerStyle,
  children,
  ...props
}: DrawerBodyProps) {
  useDrawerStyle();
  const tokens = useTokens();

  if (scroll) {
    return (
      <BottomSheetScrollView
        style={[styles.bodyScroll, style]}
        contentContainerStyle={[{ gap: tokens.spacing['3'] }, contentContainerStyle]}
      >
        {children}
      </BottomSheetScrollView>
    );
  }

  return (
    <View {...props} style={[styles.body, { gap: tokens.spacing['3'] }, style]}>
      {children}
    </View>
  );
}

export type DrawerSectionProps = ViewProps & {
  children?: ReactNode;
};

/** A subtly tinted, rounded group of `DrawerItem` rows. */
export function DrawerSection({ style, children, ...props }: DrawerSectionProps) {
  useDrawerStyle();
  const tokens = useTokens();

  return (
    <Layer depth={2}>
      <View
        {...props}
        style={[
          styles.section,
          {
            backgroundColor: tokens.colors.hover,
            padding: tokens.spacing['1'],
          },
          style,
        ]}
      >
        {children}
      </View>
    </Layer>
  );
}

export type DrawerLabelProps = TextProps;

/** Muted section heading placed above a `DrawerSection`. */
export function DrawerLabel({
  variant = 'caption',
  weight = 'medium',
  tone = 'ink-extra-muted',
  style,
  ...props
}: DrawerLabelProps) {
  useDrawerStyle();
  const tokens = useTokens();

  return (
    <Text
      variant={variant}
      weight={weight}
      tone={tone}
      {...props}
      style={[
        { paddingHorizontal: tokens.spacing['3'], paddingBottom: tokens.spacing['1'] },
        style,
      ]}
    />
  );
}

export type DrawerItemProps = Omit<PressableProps, 'children' | 'style'> & {
  variant?: DrawerItemVariant;
  disabled?: boolean;
  /** Dismiss the drawer when the item is pressed. Defaults to `true`. */
  closeOnSelect?: boolean;
  style?: StyleProp<ViewStyle> | ((state: { pressed: boolean }) => StyleProp<ViewStyle>);
  children?: ReactNode;
};

/** A left-aligned 44px touch action row inside `DrawerSection` or `DrawerBody`. */
export function DrawerItem({
  variant = 'default',
  disabled = false,
  closeOnSelect = true,
  onPress,
  accessibilityState,
  style,
  children,
  ...props
}: DrawerItemProps) {
  const { setOpen } = useDrawerStyle();
  const tokens = useTokens();

  return (
    <Pressable
      accessibilityRole="menuitem"
      accessibilityState={{ ...accessibilityState, disabled }}
      disabled={disabled}
      onPress={(event) => {
        onPress?.(event);
        if (closeOnSelect) setOpen(false);
      }}
      {...props}
      style={(pressState) => {
        const pressed = !disabled && pressState.pressed;
        const itemStyle: ViewStyle = {
          paddingHorizontal: tokens.spacing['3'],
          paddingVertical: tokens.spacing['2'],
          gap: tokens.spacing['3'],
          backgroundColor: pressed ? tokens.colors.active : 'transparent',
          opacity: disabled ? 0.4 : undefined,
        };
        const callerStyle = typeof style === 'function' ? style(pressState) : style;
        return [styles.item, itemStyle, callerStyle];
      }}
    >
      {(pressState) => (
        <DrawerItemProvider
          value={{
            variant,
            disabled,
            pressed: !disabled && pressState.pressed,
          }}
        >
          {children}
        </DrawerItemProvider>
      )}
    </Pressable>
  );
}

export type DrawerItemIconProps = Omit<IconProps, 'size'> & {
  size?: number;
};

/** Leading icon inside `DrawerItem`; tints automatically for `danger` and `disabled`. */
export function DrawerItemIcon({ size = 20, color, ...props }: DrawerItemIconProps) {
  const { variant, disabled } = useDrawerItemStyle();
  const tokens = useTokens();
  const resolvedColor =
    color ??
    (disabled
      ? tokens.colors.inkDisabled
      : variant === 'danger'
        ? tokens.colors.failure
        : tokens.colors.inkMuted);

  return <Icon size={size} color={resolvedColor} {...props} />;
}

export type DrawerItemTextProps = TextProps;

/** Label inside `DrawerItem`; tints automatically for `danger` and `disabled`. */
export function DrawerItemText({
  variant = 'label',
  weight = 'regular',
  tone: toneProp,
  style,
  ...props
}: DrawerItemTextProps) {
  const { variant: itemVariant, disabled } = useDrawerItemStyle();
  const tone =
    toneProp ?? (disabled ? 'ink-disabled' : itemVariant === 'danger' ? 'failure' : 'ink');

  return (
    <Text
      numberOfLines={1}
      {...props}
      variant={variant}
      weight={weight}
      tone={tone}
      style={[styles.itemText, style]}
    />
  );
}

export type DrawerFooterProps = ViewProps & {
  children?: ReactNode;
};

/** Action row anchored at the bottom of `DrawerContent`. */
export function DrawerFooter({ style, children, ...props }: DrawerFooterProps) {
  useDrawerStyle();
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

export type DrawerCloseProps = {
  disabled?: boolean;
  accessibilityLabel?: string;
  children?: ReactNode;
};

/** Dismisses the enclosing `Drawer`. Renders a ghost `X` `Button` when empty. */
export function DrawerClose({
  disabled = false,
  accessibilityLabel = 'Close drawer',
  children,
}: DrawerCloseProps) {
  const { setOpen } = useDrawerStyle();

  const handleClose = () => {
    if (!disabled) setOpen(false);
  };

  if (children === undefined) {
    return (
      <Button
        variant="ghost"
        size="icon-sm"
        disabled={disabled}
        accessibilityLabel={accessibilityLabel}
        onPress={handleClose}
      >
        <ButtonIcon as={Icons.X} />
      </Button>
    );
  }

  const composed = clonePressChild(children, handleClose, disabled);
  if (composed) return composed;

  return (
    <Button
      variant="ghost"
      size="md"
      disabled={disabled}
      accessibilityLabel={accessibilityLabel}
      onPress={handleClose}
    >
      {children}
    </Button>
  );
}

const styles = StyleSheet.create({
  dynamicContainer: {
    width: '100%',
  },
  snapContainer: {
    flex: 1,
    width: '100%',
    minHeight: 0,
  },
  body: {
    minHeight: 0,
  },
  bodyScroll: {
    flex: 1,
    minHeight: 0,
  },
  section: {
    borderRadius: 24,
    overflow: 'hidden',
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 44,
    borderRadius: 20,
    width: '100%',
  },
  itemText: {
    flex: 1,
    minWidth: 0,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    flexWrap: 'wrap',
  },
});
