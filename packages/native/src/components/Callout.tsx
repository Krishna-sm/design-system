import type { ReactNode } from 'react';
import { StyleSheet, View, type ViewProps, type ViewStyle } from 'react-native';
import { type ResolvedThemeTokens, useTokens } from '@base-ds/tokens/react-native';
import { createStyledContext } from '../lib/styled-context.tsx';
import { Icon, type IconProps, type IconSize } from './Icon.tsx';
import { Text, type TextProps } from './Text.tsx';

export const CALLOUT_TONES = ['neutral', 'accent', 'warning', 'danger', 'success'] as const;
export type CalloutTone = (typeof CALLOUT_TONES)[number];

export type CalloutStyleContext = {
  tone: CalloutTone;
};

const [CalloutProvider, useCalloutStyle] = createStyledContext<CalloutStyleContext>('Callout');

type CalloutColors = {
  backgroundColor: string;
  borderColor: string;
  foregroundColor: string;
};

type ColorKey = keyof ResolvedThemeTokens['colors'];

const TONE_COLOR_KEYS: Record<CalloutTone, { bg: ColorKey; border?: ColorKey; fg: ColorKey }> = {
  neutral: { bg: 'tooltip', border: 'edgeMuted', fg: 'inkMuted' },
  accent: { bg: 'accentBg', fg: 'accentInk' },
  warning: { bg: 'warningBg', fg: 'warningInk' },
  danger: { bg: 'tooltipFailure', fg: 'failureInk' },
  success: { bg: 'successBg', fg: 'successInk' },
};

export function resolveCalloutColors(
  tokens: ResolvedThemeTokens,
  tone: CalloutTone = 'neutral'
): CalloutColors {
  const keys = TONE_COLOR_KEYS[tone];
  return {
    backgroundColor: tokens.colors[keys.bg],
    borderColor: keys.border ? tokens.colors[keys.border] : 'transparent',
    foregroundColor: tokens.colors[keys.fg],
  };
}

export type CalloutProps = ViewProps & {
  tone?: CalloutTone;
  children?: ReactNode;
};

/**
 * An inline tinted banner for contextual notices and warnings. Provides
 * `tone` through its styled context to `CalloutIcon` and `CalloutText`.
 */
export function Callout({ tone = 'neutral', style, children, ...props }: CalloutProps) {
  const tokens = useTokens();
  const colors = resolveCalloutColors(tokens, tone);
  const containerStyle: ViewStyle = {
    backgroundColor: colors.backgroundColor,
    borderColor: colors.borderColor,
    borderWidth: tone === 'neutral' ? tokens.borderWidth.hairline : 0,
    borderRadius: tokens.radius.lg,
    padding: tokens.spacing['3'],
    gap: tokens.spacing['2'],
  };

  return (
    <CalloutProvider value={{ tone }}>
      <View
        accessibilityRole={tone === 'danger' || tone === 'warning' ? 'alert' : 'text'}
        {...props}
        style={[styles.base, containerStyle, style]}
      >
        {children}
      </View>
    </CalloutProvider>
  );
}

export type CalloutIconProps = Omit<IconProps, 'size'> & {
  size?: IconSize;
};

export function CalloutIcon({ size = 'md', color, ...props }: CalloutIconProps) {
  const { tone } = useCalloutStyle();
  const tokens = useTokens();
  const { foregroundColor } = resolveCalloutColors(tokens, tone);

  return <Icon size={size} color={color ?? foregroundColor} {...props} />;
}

export type CalloutTextProps = TextProps;

export function CalloutText({ variant = 'caption', style, ...props }: CalloutTextProps) {
  const { tone } = useCalloutStyle();
  const tokens = useTokens();
  const { foregroundColor } = resolveCalloutColors(tokens, tone);

  return (
    <Text {...props} variant={variant} style={[styles.text, { color: foregroundColor }, style]} />
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  text: {
    flexShrink: 1,
  },
});
