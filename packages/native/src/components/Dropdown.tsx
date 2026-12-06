import { type ReactNode, useCallback, useState } from 'react';
import {
  Pressable,
  type PressableProps,
  type StyleProp,
  StyleSheet,
  View,
  type ViewProps,
  type ViewStyle,
} from 'react-native';
import { useTokens } from '@base-ds/tokens/react-native';
import {
  AnchoredModal,
  type AnchorRect,
  type Placement,
  PLACEMENTS,
  TriggerSlot,
} from '../lib/anchored-overlay.tsx';
import { GlassSurface } from '../lib/overlay.tsx';
import { createStyledContext } from '../lib/styled-context.tsx';
import { Button, type ButtonSize, type ButtonVariant } from './Button.tsx';
import { Icon, type IconProps } from './Icons.tsx';
import { Separator, type SeparatorProps } from './Separator.tsx';
import { Text, type TextProps } from './Text.tsx';

export { PLACEMENTS, type Placement };

export const DROPDOWN_ITEM_VARIANTS = ['default', 'danger'] as const;
export type DropdownItemVariant = (typeof DROPDOWN_ITEM_VARIANTS)[number];

export type DropdownStyleContext = {
  open: boolean;
  setOpen: (open: boolean) => void;
  placement: Placement;
  gutter: number;
  shift: number;
  anchorRect: AnchorRect | null;
  setAnchorRect: (rect: AnchorRect) => void;
};

const [DropdownProvider, useDropdownStyle] = createStyledContext<DropdownStyleContext>('Dropdown');

export type DropdownItemStyleContext = {
  variant: DropdownItemVariant;
  disabled: boolean;
  pressed: boolean;
};

const [DropdownItemProvider, useDropdownItemStyle] =
  createStyledContext<DropdownItemStyleContext>('DropdownItem');

export type DropdownProps = {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  placement?: Placement;
  gutter?: number;
  shift?: number;
  children?: ReactNode;
};

/**
 * Anchored action menu rendered on an `expo-blur` glass pane (`GlassSurface`)
 * with `menu-open` Reanimated entry and outside-tap / back-gesture dismissal.
 */
export function Dropdown({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  placement = 'bottom-start',
  gutter = 4,
  shift = 0,
  children,
}: DropdownProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const [anchorRect, setAnchorRect] = useState<AnchorRect | null>(null);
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
    <DropdownProvider
      value={{
        open,
        setOpen,
        placement,
        gutter,
        shift,
        anchorRect,
        setAnchorRect,
      }}
    >
      {children}
    </DropdownProvider>
  );
}

export type DropdownTriggerProps = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  children?: ReactNode;
};

/**
 * Anchors and toggles the `Dropdown`. Composes press handling onto a DS button
 * child without nesting `Pressable`s, or wraps content in `Button`.
 */
export function DropdownTrigger({
  variant = 'outlined',
  size = 'sm',
  disabled = false,
  children,
}: DropdownTriggerProps) {
  const { open, setOpen, setAnchorRect } = useDropdownStyle();

  return (
    <TriggerSlot
      disabled={disabled}
      onMeasure={setAnchorRect}
      onActivate={() => setOpen(!open)}
      fallback={(trigger) => (
        <Button
          variant={variant}
          size={size}
          disabled={disabled}
          accessibilityState={{ expanded: open, disabled }}
          onPress={trigger}
        >
          {children}
        </Button>
      )}
    >
      {children}
    </TriggerSlot>
  );
}

export type DropdownContentProps = Omit<ViewProps, 'children' | 'style'> & {
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
};

/** Floating glass menu container positioned against `DropdownTrigger`. */
export function DropdownContent({ style, children, ...props }: DropdownContentProps) {
  const { open, setOpen, placement, gutter, shift, anchorRect } = useDropdownStyle();
  const tokens = useTokens();

  return (
    <AnchoredModal
      open={open}
      onOpenChange={setOpen}
      anchorRect={anchorRect}
      placement={placement}
      gutter={gutter}
      shift={shift}
    >
      <GlassSurface depth={2} borderRadius={tokens.radius.xl} style={[styles.surface, style]}>
        <View
          accessibilityRole="menu"
          {...props}
          style={[
            styles.content,
            {
              padding: tokens.spacing['1.5'],
              gap: tokens.spacing['0.5'],
            },
          ]}
        >
          {children}
        </View>
      </GlassSurface>
    </AnchoredModal>
  );
}

export type DropdownItemProps = Omit<PressableProps, 'children' | 'style'> & {
  variant?: DropdownItemVariant;
  disabled?: boolean;
  /** Runs when the item is chosen. */
  onSelect?: () => void;
  /** Close the menu when the item is pressed. Defaults to `true`. */
  closeOnSelect?: boolean;
  style?: StyleProp<ViewStyle> | ((state: { pressed: boolean }) => StyleProp<ViewStyle>);
  children?: ReactNode;
};

/**
 * Menu row inside `DropdownContent`. Provides `variant` (`default` | `danger`),
 * `disabled`, and `pressed` through `DropdownItem`'s styled context.
 */
export function DropdownItem({
  variant = 'default',
  disabled = false,
  onSelect,
  closeOnSelect = true,
  onPress,
  accessibilityState,
  style,
  children,
  ...props
}: DropdownItemProps) {
  const { setOpen } = useDropdownStyle();
  const tokens = useTokens();

  return (
    <Pressable
      accessibilityRole="menuitem"
      accessibilityState={{ ...accessibilityState, disabled }}
      disabled={disabled}
      onPress={(event) => {
        onPress?.(event);
        onSelect?.();
        if (closeOnSelect) setOpen(false);
      }}
      {...props}
      style={(pressState) => {
        const pressed = !disabled && pressState.pressed;
        const pressedBg = variant === 'danger' ? tokens.colors.failureBg : tokens.colors.active;
        const itemStyle: ViewStyle = {
          minHeight: tokens.sidebar.touchControlSize,
          paddingHorizontal: tokens.spacing['2'],
          paddingVertical: tokens.spacing['1.5'],
          borderRadius: tokens.radius.lg,
          gap: tokens.spacing['2'],
          backgroundColor: pressed ? pressedBg : 'transparent',
          opacity: disabled ? 0.5 : undefined,
        };
        const callerStyle = typeof style === 'function' ? style(pressState) : style;
        return [styles.item, itemStyle, callerStyle];
      }}
    >
      {(pressState) => (
        <DropdownItemProvider
          value={{
            variant,
            disabled,
            pressed: !disabled && pressState.pressed,
          }}
        >
          {children}
        </DropdownItemProvider>
      )}
    </Pressable>
  );
}

export type DropdownItemIconProps = Omit<IconProps, 'size'> & {
  size?: number;
};

/** Leading icon inside `DropdownItem`; tinted `failure-ink` when `variant="danger"`. */
export function DropdownItemIcon({ size = 14, color, ...props }: DropdownItemIconProps) {
  const { variant, disabled } = useDropdownItemStyle();
  const tokens = useTokens();
  const resolvedColor =
    color ??
    (disabled
      ? tokens.colors.inkDisabled
      : variant === 'danger'
        ? tokens.colors.failureInk
        : tokens.colors.inkMuted);

  return <Icon size={size} color={resolvedColor} {...props} />;
}

export type DropdownItemTextProps = TextProps;

/** Label inside `DropdownItem`; tinted `failure-ink` when `variant="danger"`. */
export function DropdownItemText({
  variant = 'label',
  weight = 'regular',
  tone: toneProp,
  style,
  ...props
}: DropdownItemTextProps) {
  const { variant: itemVariant, disabled } = useDropdownItemStyle();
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

export type DropdownSeparatorProps = SeparatorProps;

/** Hairline divider between groups of `DropdownItem`s. */
export function DropdownSeparator({ style, ...props }: DropdownSeparatorProps) {
  useDropdownStyle();
  const tokens = useTokens();
  return <Separator {...props} style={[{ marginVertical: tokens.spacing['1'] }, style]} />;
}

const styles = StyleSheet.create({
  surface: {
    minWidth: 184,
    maxWidth: 300,
  },
  content: {
    minWidth: 0,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  itemText: {
    flex: 1,
    minWidth: 0,
  },
});
