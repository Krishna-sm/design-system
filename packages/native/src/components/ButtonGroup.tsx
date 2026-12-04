import type { ButtonSize, ButtonVariant } from './Button.tsx';
import { createContext, type ReactNode, useContext } from 'react';
import { type StyleProp, StyleSheet, View, type ViewProps, type ViewStyle } from 'react-native';
import { type ResolvedThemeTokens, useTokens } from '@base-ds/tokens/react-native';

export const BUTTON_GROUP_ORIENTATIONS = ['horizontal', 'vertical'] as const;
export type ButtonGroupOrientation = (typeof BUTTON_GROUP_ORIENTATIONS)[number];

export type ButtonGroupContextValue = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  orientation: ButtonGroupOrientation;
};

const ButtonGroupContext = createContext<ButtonGroupContextValue | null>(null);

/** Returns the enclosing `ButtonGroup` context, or `null` outside a group. */
export function useButtonGroupContext(): ButtonGroupContextValue | null {
  return useContext(ButtonGroupContext);
}

type ColorKey = keyof ResolvedThemeTokens['colors'];

const GROUP_BORDER_KEY: Partial<Record<ButtonVariant, ColorKey>> = {
  danger: 'failure',
  outlined: 'edgeMuted',
  accent: 'accent',
};

const DIVIDER_COLOR_KEY: Partial<Record<ButtonVariant, ColorKey>> = {
  danger: 'failure',
  accent: 'accent',
  cta: 'accentContrastMuted',
};

export type ButtonGroupProps = Omit<ViewProps, 'children'> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  orientation?: ButtonGroupOrientation;
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
};

/**
 * Joins related `Button` controls into one shared frame. The group owns the
 * outer border and corner radius; child buttons inherit its `variant` and
 * `size` unless they override them.
 */
export function ButtonGroup({
  variant,
  size = 'md',
  orientation = 'horizontal',
  accessibilityLabel,
  style,
  children,
  ...props
}: ButtonGroupProps) {
  const tokens = useTokens();
  const borderKey = variant ? GROUP_BORDER_KEY[variant] : undefined;
  const groupStyle: ViewStyle = {
    flexDirection: orientation === 'vertical' ? 'column' : 'row',
    borderRadius: tokens.radius.md,
    borderWidth: variant && variant !== 'ghost' ? tokens.borderWidth.ios : 0,
    borderColor: borderKey ? tokens.colors[borderKey] : 'transparent',
  };

  return (
    <ButtonGroupContext value={{ variant, size, orientation }}>
      <View
        role="group"
        accessibilityLabel={accessibilityLabel}
        {...props}
        style={[styles.group, groupStyle, style]}
      >
        {children}
      </View>
    </ButtonGroupContext>
  );
}

export type ButtonGroupDividerProps = ViewProps;

/** A hairline rule separating two adjacent buttons inside a `ButtonGroup`. */
export function ButtonGroupDivider({ style, ...props }: ButtonGroupDividerProps) {
  const group = useButtonGroupContext();
  if (group === null) {
    throw new Error('<ButtonGroup> part must be rendered inside <ButtonGroup>.');
  }
  const tokens = useTokens();
  const colorKey = (group.variant && DIVIDER_COLOR_KEY[group.variant]) ?? 'edgeMuted';
  const dividerStyle: ViewStyle = {
    backgroundColor: tokens.colors[colorKey],
    ...(group.orientation === 'vertical'
      ? { height: tokens.borderWidth.hairline }
      : { width: tokens.borderWidth.hairline }),
  };

  return (
    <View
      accessible={false}
      importantForAccessibility="no"
      {...props}
      style={[styles.divider, dividerStyle, style]}
    />
  );
}

const styles = StyleSheet.create({
  group: {
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-start',
    overflow: 'hidden',
  },
  divider: {
    flexShrink: 0,
    alignSelf: 'stretch',
  },
});
