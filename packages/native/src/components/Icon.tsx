import type { IconProps as PhosphorIconProps, IconWeight } from 'phosphor-react-native';
import type { ComponentType } from 'react';
import { type ResolvedThemeTokens, useTokens } from '@base-ds/tokens/react-native';
import { resolveToneColor, type TextTone } from '../lib/tones.ts';

export const ICON_SIZES = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 20,
} as const;

export type IconSizeName = keyof typeof ICON_SIZES;
export type IconSize = IconSizeName | number;

/** Resolves a named or numeric icon size to logical pixels. */
export function resolveIconSize(size: IconSize = 'md'): number {
  return typeof size === 'number' ? size : ICON_SIZES[size];
}

/** Resolves an icon's color from an explicit color string, a tone, or default ink. */
export function resolveIconColor(
  tokens: ResolvedThemeTokens,
  { color, tone = 'ink' }: { color?: string; tone?: TextTone } = {}
): string {
  return color ?? resolveToneColor(tokens, tone);
}

export type IconProps = Omit<PhosphorIconProps, 'size' | 'color'> & {
  as: ComponentType<PhosphorIconProps>;
  size?: IconSize;
  color?: string;
  tone?: TextTone;
  weight?: IconWeight;
  accessibilityLabel?: string;
};

/**
 * Renders a Phosphor icon with design-system size steps and theme-aware ink
 * or explicit part color.
 */
export function Icon({
  as: Component,
  size = 'md',
  color,
  tone = 'ink',
  weight = 'regular',
  accessibilityLabel,
  title,
  ...props
}: IconProps) {
  const tokens = useTokens();
  const resolvedSize = resolveIconSize(size);
  const resolvedColor = resolveIconColor(tokens, { color, tone });

  return (
    <Component
      size={resolvedSize}
      color={resolvedColor}
      weight={weight}
      title={title ?? accessibilityLabel}
      {...props}
    />
  );
}
