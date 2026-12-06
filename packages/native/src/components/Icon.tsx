import type { LucideProps } from 'lucide-react-native';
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

export function resolveIconSize(size: IconSize = 'md'): number {
  return typeof size === 'number' ? size : ICON_SIZES[size];
}

export function resolveIconColor(
  tokens: ResolvedThemeTokens,
  { color, tone = 'ink' }: { color?: string; tone?: TextTone } = {}
): string {
  return color ?? resolveToneColor(tokens, tone);
}

export type IconProps = Omit<LucideProps, 'size' | 'color'> & {
  as: ComponentType<LucideProps>;
  size?: IconSize;
  color?: string;
  tone?: TextTone;
  accessibilityLabel?: string;
};

export function Icon({
  as: Component,
  size = 'md',
  color,
  tone = 'ink',
  accessibilityLabel,
  ...props
}: IconProps) {
  const tokens = useTokens();
  const resolvedSize = resolveIconSize(size);
  const resolvedColor = resolveIconColor(tokens, { color, tone });

  return (
    <Component
      size={resolvedSize}
      color={resolvedColor}
      accessibilityLabel={accessibilityLabel}
      {...props}
    />
  );
}
