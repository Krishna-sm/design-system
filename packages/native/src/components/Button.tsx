import type { ReactNode } from 'react';
import {
  ActivityIndicator,
  type ActivityIndicatorProps,
  Pressable,
  type PressableProps,
  type StyleProp,
  StyleSheet,
  type ViewStyle,
} from 'react-native';
import { type ResolvedThemeTokens, useTokens } from '@base-ds/tokens/react-native';
import { createStyledContext } from '../lib/styled-context.tsx';
import { useButtonGroupContext } from './ButtonGroup.tsx';
import { Icon, type IconProps, type IconSize } from './Icon.tsx';
import { Text, type TextProps, type TextVariant } from './Text.tsx';

export const BUTTON_VARIANTS = ['ghost', 'outlined', 'accent', 'danger', 'cta'] as const;
export type ButtonVariant = (typeof BUTTON_VARIANTS)[number];

export const BUTTON_SIZES = ['sm', 'md', 'icon-sm', 'icon-md'] as const;
export type ButtonSize = (typeof BUTTON_SIZES)[number];

export type ButtonStyleContext = {
  variant: ButtonVariant;
  size: ButtonSize;
  pressed: boolean;
  disabled: boolean;
  loading: boolean;
};

const [ButtonProvider, useButtonStyle] = createStyledContext<ButtonStyleContext>('Button');

type ButtonColors = {
  backgroundColor: string;
  borderColor: string;
  foregroundColor: string;
  opacity?: number;
};

const TEXT_VARIANT_BY_SIZE: Record<ButtonSize, TextVariant> = {
  sm: 'caption',
  md: 'label',
  'icon-sm': 'caption',
  'icon-md': 'label',
};

const ICON_SIZE_BY_BUTTON_SIZE: Record<ButtonSize, IconSize> = {
  sm: 'xs',
  md: 'sm',
  'icon-sm': 'sm',
  'icon-md': 'md',
};

export function resolveButtonColors(
  tokens: ResolvedThemeTokens,
  {
    variant = 'ghost',
    pressed = false,
    disabled = false,
  }: {
    variant?: ButtonVariant;
    pressed?: boolean;
    disabled?: boolean;
  } = {}
): ButtonColors {
  const opacity = disabled ? 0.3 : undefined;

  switch (variant) {
    case 'danger':
      return {
        backgroundColor: pressed ? tokens.colors.failureHover : tokens.colors.failureBg,
        borderColor: 'transparent',
        foregroundColor: tokens.colors.failureInk,
        opacity,
      };
    case 'outlined':
      return {
        backgroundColor: pressed ? tokens.surfaces[2] : tokens.surfaces[1],
        borderColor: tokens.colors.edgeMuted,
        foregroundColor: pressed ? tokens.colors.ink : tokens.colors.inkMuted,
        opacity,
      };
    case 'accent':
      return {
        backgroundColor: pressed ? tokens.colors.accentHover : tokens.colors.accentBg,
        borderColor: 'transparent',
        foregroundColor: tokens.colors.accentInk,
        opacity,
      };
    case 'cta':
      return {
        backgroundColor: tokens.colors.accent,
        borderColor: 'transparent',
        foregroundColor: tokens.colors.accentContrast,
        opacity: disabled ? 0.3 : pressed ? 0.85 : undefined,
      };
    case 'ghost':
      return {
        backgroundColor: pressed ? tokens.colors.active : 'transparent',
        borderColor: 'transparent',
        foregroundColor: pressed ? tokens.colors.ink : tokens.colors.inkMuted,
        opacity,
      };
  }
}

export function resolveButtonContainerStyle(
  tokens: ResolvedThemeTokens,
  {
    variant = 'ghost',
    size = 'md',
    pressed = false,
    disabled = false,
    fullWidth = false,
    inGroup = false,
    stretchInGroup = false,
  }: {
    variant?: ButtonVariant;
    size?: ButtonSize;
    pressed?: boolean;
    disabled?: boolean;
    fullWidth?: boolean;
    inGroup?: boolean;
    stretchInGroup?: boolean;
  } = {}
): ViewStyle {
  const colors = resolveButtonColors(tokens, { variant, pressed, disabled });
  const isIconOnly = size === 'icon-sm' || size === 'icon-md';
  const paddingHorizontal = isIconOnly
    ? 0
    : size === 'sm'
      ? tokens.spacing['2']
      : tokens.spacing['3'];
  const gap = isIconOnly ? 0 : size === 'sm' ? tokens.spacing['1'] : tokens.spacing['2'];

  return {
    backgroundColor: colors.backgroundColor,
    borderColor: inGroup ? 'transparent' : colors.borderColor,
    borderWidth: inGroup ? 0 : tokens.borderWidth.ios,
    borderRadius: inGroup ? 0 : tokens.radius.md,
    minHeight: tokens.sidebar.touchControlSize,
    minWidth: isIconOnly ? tokens.sidebar.touchControlSize : undefined,
    paddingHorizontal,
    gap,
    width: fullWidth ? '100%' : undefined,
    alignSelf: fullWidth || stretchInGroup ? 'stretch' : 'flex-start',
    opacity: colors.opacity,
  };
}

export type ButtonProps = Omit<PressableProps, 'children' | 'style'> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  loading?: boolean;
  children?: ReactNode;
  style?: StyleProp<ViewStyle> | ((state: { pressed: boolean }) => StyleProp<ViewStyle>);
};

export function Button({
  variant: variantProp,
  size: sizeProp,
  fullWidth = false,
  disabled = false,
  loading = false,
  accessibilityState,
  style,
  children,
  ...props
}: ButtonProps) {
  const tokens = useTokens();
  const group = useButtonGroupContext();
  const variant = variantProp ?? group?.variant ?? 'ghost';
  const size = sizeProp ?? group?.size ?? 'md';
  const inGroup = group !== null;
  const stretchInGroup = group?.orientation === 'vertical';
  const isDisabled = Boolean(disabled) || loading;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ ...accessibilityState, disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      {...props}
      style={(state) => {
        const pressed = !isDisabled && state.pressed;
        const containerStyle = resolveButtonContainerStyle(tokens, {
          variant,
          size,
          pressed,
          disabled: isDisabled,
          fullWidth,
          inGroup,
          stretchInGroup,
        });
        const callerStyle = typeof style === 'function' ? style(state) : style;
        return [styles.base, containerStyle, callerStyle];
      }}
    >
      {(state) => (
        <ButtonProvider
          value={{
            variant,
            size,
            pressed: !isDisabled && state.pressed,
            disabled: isDisabled,
            loading,
          }}
        >
          {children}
        </ButtonProvider>
      )}
    </Pressable>
  );
}

export type ButtonTextProps = TextProps;

export function ButtonText({
  variant: variantProp,
  weight = 'medium',
  style,
  ...props
}: ButtonTextProps) {
  const { variant, size, pressed, disabled } = useButtonStyle();
  const tokens = useTokens();
  const { foregroundColor } = resolveButtonColors(tokens, { variant, pressed, disabled });

  return (
    <Text
      {...props}
      variant={variantProp ?? TEXT_VARIANT_BY_SIZE[size]}
      weight={weight}
      style={[{ color: foregroundColor }, style]}
    />
  );
}

export type ButtonIconProps = Omit<IconProps, 'size'> & {
  size?: IconSize;
};

export function ButtonIcon({ size: sizeProp, color, ...props }: ButtonIconProps) {
  const { variant, size, pressed, disabled } = useButtonStyle();
  const tokens = useTokens();
  const { foregroundColor } = resolveButtonColors(tokens, { variant, pressed, disabled });

  return (
    <Icon
      size={sizeProp ?? ICON_SIZE_BY_BUTTON_SIZE[size]}
      color={color ?? foregroundColor}
      {...props}
    />
  );
}

export type ButtonSpinnerProps = ActivityIndicatorProps;

export function ButtonSpinner({ size = 'small', color, ...props }: ButtonSpinnerProps) {
  const { variant, pressed, disabled } = useButtonStyle();
  const tokens = useTokens();
  const { foregroundColor } = resolveButtonColors(tokens, { variant, pressed, disabled });

  return <ActivityIndicator size={size} color={color ?? foregroundColor} {...props} />;
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
