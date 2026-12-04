import type { ReactNode } from 'react';
import {
  Pressable,
  type PressableProps,
  type StyleProp,
  StyleSheet,
  type ViewStyle,
} from 'react-native';
import { type ResolvedThemeTokens, useTokens } from '@base-ds/tokens/react-native';
import { createStyledContext } from '../lib/styled-context.tsx';
import { Icon, type IconProps, type IconSize } from './Icon.tsx';
import { Text, type TextProps } from './Text.tsx';

export const PILL_BUTTON_TONES = ['cta', 'subtle'] as const;
export type PillButtonTone = (typeof PILL_BUTTON_TONES)[number];

export type PillButtonStyleContext = {
  tone: PillButtonTone;
  pressed: boolean;
  disabled: boolean;
};

const [PillButtonProvider, usePillButtonStyle] =
  createStyledContext<PillButtonStyleContext>('PillButton');

type PillButtonColors = {
  backgroundColor: string;
  borderColor: string;
  foregroundColor: string;
  opacity?: number;
};

export function resolvePillButtonColors(
  tokens: ResolvedThemeTokens,
  {
    tone = 'cta',
    pressed = false,
    disabled = false,
  }: {
    tone?: PillButtonTone;
    pressed?: boolean;
    disabled?: boolean;
  } = {}
): PillButtonColors {
  if (tone === 'subtle') {
    return {
      backgroundColor: pressed ? tokens.colors.active : tokens.colors.hover,
      borderColor: tokens.colors.edgeMuted,
      foregroundColor: pressed ? tokens.colors.ink : tokens.colors.inkMuted,
      opacity: disabled ? 0.3 : undefined,
    };
  }

  return {
    backgroundColor: tokens.colors.accent,
    borderColor: 'transparent',
    foregroundColor: tokens.colors.accentContrast,
    opacity: disabled ? 0.3 : pressed ? 0.85 : undefined,
  };
}

export function resolvePillButtonContainerStyle(
  tokens: ResolvedThemeTokens,
  {
    tone = 'cta',
    pressed = false,
    disabled = false,
  }: {
    tone?: PillButtonTone;
    pressed?: boolean;
    disabled?: boolean;
  } = {}
): ViewStyle {
  const colors = resolvePillButtonColors(tokens, { tone, pressed, disabled });
  return {
    backgroundColor: colors.backgroundColor,
    borderColor: colors.borderColor,
    borderWidth: tokens.borderWidth.ios,
    borderRadius: tokens.radius.full,
    minHeight: tokens.sidebar.touchControlSize,
    paddingHorizontal: tone === 'subtle' ? tokens.spacing['3'] : tokens.spacing['4'],
    paddingVertical: tokens.spacing['1'],
    gap: tokens.spacing['2'],
    opacity: colors.opacity,
  };
}

export type PillButtonProps = Omit<PressableProps, 'children' | 'style'> & {
  /** `cta` is the primary action; `subtle` is a quiet ink-tinted pill. */
  tone?: PillButtonTone;
  children?: ReactNode;
  style?: StyleProp<ViewStyle> | ((state: { pressed: boolean }) => StyleProp<ViewStyle>);
};

/**
 * A rounded-full pill action for empty states and setup cards. Composes
 * `PillButtonText` and optional `PillButtonIcon` through its styled context.
 */
export function PillButton({
  tone = 'cta',
  disabled = false,
  accessibilityState,
  style,
  children,
  ...props
}: PillButtonProps) {
  const tokens = useTokens();
  const isDisabled = Boolean(disabled);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ ...accessibilityState, disabled: isDisabled }}
      disabled={isDisabled}
      {...props}
      style={(state) => {
        const pressed = !isDisabled && state.pressed;
        const containerStyle = resolvePillButtonContainerStyle(tokens, {
          tone,
          pressed,
          disabled: isDisabled,
        });
        const callerStyle = typeof style === 'function' ? style(state) : style;
        return [styles.base, containerStyle, callerStyle];
      }}
    >
      {(state) => (
        <PillButtonProvider
          value={{
            tone,
            pressed: !isDisabled && state.pressed,
            disabled: isDisabled,
          }}
        >
          {children}
        </PillButtonProvider>
      )}
    </Pressable>
  );
}

export type PillButtonTextProps = TextProps;

export function PillButtonText({
  variant = 'label',
  weight = 'medium',
  style,
  ...props
}: PillButtonTextProps) {
  const { tone, pressed, disabled } = usePillButtonStyle();
  const tokens = useTokens();
  const { foregroundColor } = resolvePillButtonColors(tokens, { tone, pressed, disabled });

  return (
    <Text
      {...props}
      variant={variant}
      weight={weight}
      style={[{ color: foregroundColor }, style]}
    />
  );
}

export type PillButtonIconProps = Omit<IconProps, 'size'> & {
  size?: IconSize;
};

export function PillButtonIcon({ size = 'md', color, ...props }: PillButtonIconProps) {
  const { tone, pressed, disabled } = usePillButtonStyle();
  const tokens = useTokens();
  const { foregroundColor } = resolvePillButtonColors(tokens, { tone, pressed, disabled });

  return <Icon size={size} color={color ?? foregroundColor} {...props} />;
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-start',
  },
});
