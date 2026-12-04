import type { HueName } from '@base-ds/tokens';
import type { ReactNode } from 'react';
import { StyleSheet, View, type ViewProps, type ViewStyle } from 'react-native';
import { type ResolvedThemeTokens, useTokens } from '@base-ds/tokens/react-native';
import { createStyledContext } from '../lib/styled-context.tsx';
import { Icon, type IconProps, type IconSize } from './Icon.tsx';
import { Text, type TextProps, type TextVariant } from './Text.tsx';

export const BADGE_VARIANTS = ['ghost', 'outlined'] as const;
export type BadgeVariant = (typeof BADGE_VARIANTS)[number];

export const BADGE_SIZES = ['sm', 'md'] as const;
export type BadgeSize = (typeof BADGE_SIZES)[number];

export const BADGE_STATUS_HUES = ['accent', 'success', 'warning', 'failure'] as const;
export type BadgeStatusHue = (typeof BADGE_STATUS_HUES)[number];
export type BadgeHue = HueName | BadgeStatusHue;

export type BadgeStyleContext = {
  variant: BadgeVariant;
  size: BadgeSize;
  hue?: BadgeHue;
};

const [BadgeProvider, useBadgeStyle] = createStyledContext<BadgeStyleContext>('Badge');

const TEXT_VARIANT_BY_SIZE: Record<BadgeSize, TextVariant> = {
  sm: 'caption',
  md: 'label',
};

const ICON_SIZE_BY_SIZE: Record<BadgeSize, IconSize> = {
  sm: 'xs',
  md: 'sm',
};

const HEIGHT_BY_SIZE: Record<BadgeSize, number> = {
  sm: 24,
  md: 32,
};

type BadgeColors = {
  backgroundColor: string;
  borderColor: string;
  foregroundColor: string;
};

type ColorKey = keyof ResolvedThemeTokens['colors'];

const STATUS_COLOR_KEYS: Record<BadgeStatusHue, { bg: ColorKey; ink: ColorKey }> = {
  accent: { bg: 'accentBg', ink: 'accentInk' },
  success: { bg: 'successBg', ink: 'successInk' },
  warning: { bg: 'warningBg', ink: 'warningInk' },
  failure: { bg: 'failureBg', ink: 'failureInk' },
};

export function resolveBadgeColors(
  tokens: ResolvedThemeTokens,
  { variant = 'outlined', hue }: { variant?: BadgeVariant; hue?: BadgeHue } = {}
): BadgeColors {
  if (hue !== undefined) {
    if (hue in STATUS_COLOR_KEYS) {
      const keys = STATUS_COLOR_KEYS[hue as BadgeStatusHue];
      return {
        backgroundColor: tokens.colors[keys.bg],
        borderColor: 'transparent',
        foregroundColor: tokens.colors[keys.ink],
      };
    }
    const palette = tokens.hues[hue as HueName];
    return {
      backgroundColor: palette.bg,
      borderColor: 'transparent',
      foregroundColor: palette.ink,
    };
  }

  return {
    backgroundColor: 'transparent',
    borderColor: variant === 'outlined' ? tokens.colors.edgeMuted : 'transparent',
    foregroundColor: tokens.colors.inkMuted,
  };
}

export type BadgeProps = ViewProps & {
  variant?: BadgeVariant;
  size?: BadgeSize;
  /** Optional palette or semantic tint; when set, paints tinted bg + ink. */
  hue?: BadgeHue;
  children?: ReactNode;
};

/**
 * A non-interactive pill label for status, counts, and tags, sharing
 * `Button`'s `sm`/`md` control heights. Composes `BadgeText` and `BadgeIcon`.
 */
export function Badge({
  variant = 'outlined',
  size = 'md',
  hue,
  style,
  children,
  ...props
}: BadgeProps) {
  const tokens = useTokens();
  const colors = resolveBadgeColors(tokens, { variant, hue });
  const containerStyle: ViewStyle = {
    backgroundColor: colors.backgroundColor,
    borderColor: colors.borderColor,
    borderWidth: tokens.borderWidth.ios,
    borderRadius: tokens.radius.full,
    height: HEIGHT_BY_SIZE[size],
    paddingHorizontal: tokens.spacing['2'],
    gap: size === 'sm' ? tokens.spacing['1'] : tokens.spacing['2'],
  };

  return (
    <BadgeProvider value={{ variant, size, hue }}>
      <View {...props} style={[styles.base, containerStyle, style]}>
        {children}
      </View>
    </BadgeProvider>
  );
}

export type BadgeTextProps = TextProps;

export function BadgeText({
  variant: variantProp,
  weight = 'medium',
  style,
  ...props
}: BadgeTextProps) {
  const { variant, size, hue } = useBadgeStyle();
  const tokens = useTokens();
  const { foregroundColor } = resolveBadgeColors(tokens, { variant, hue });

  return (
    <Text
      {...props}
      variant={variantProp ?? TEXT_VARIANT_BY_SIZE[size]}
      weight={weight}
      style={[{ color: foregroundColor }, style]}
    />
  );
}

export type BadgeIconProps = Omit<IconProps, 'size'> & {
  size?: IconSize;
};

export function BadgeIcon({ size: sizeProp, color, ...props }: BadgeIconProps) {
  const { variant, size, hue } = useBadgeStyle();
  const tokens = useTokens();
  const { foregroundColor } = resolveBadgeColors(tokens, { variant, hue });

  return (
    <Icon size={sizeProp ?? ICON_SIZE_BY_SIZE[size]} color={color ?? foregroundColor} {...props} />
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-start',
  },
});
