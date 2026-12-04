import { Text as RNText, type TextProps as RNTextProps, type TextStyle } from 'react-native';
import { type ResolvedThemeTokens, useTokens } from '@base-ds/tokens/react-native';
import { resolveToneColor, type TextTone } from '../lib/tones.ts';

export type { TextTone };

export const TEXT_VARIANTS = ['title', 'heading', 'body', 'label', 'caption', 'mono'] as const;
export type TextVariant = (typeof TEXT_VARIANTS)[number];

export const TEXT_WEIGHTS = ['regular', 'medium', 'semibold', 'bold'] as const;
export type TextWeight = (typeof TEXT_WEIGHTS)[number];

const FONT_WEIGHT_VALUES: Record<TextWeight, TextStyle['fontWeight']> = {
  regular: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
};

type VariantSpec = {
  size: keyof ResolvedThemeTokens['typography']['size'];
  family: keyof ResolvedThemeTokens['typography']['fontFamily'];
  defaultWeight: TextWeight;
};

const VARIANT_SPECS: Record<TextVariant, VariantSpec> = {
  title: { size: '2xl', family: 'sans', defaultWeight: 'semibold' },
  heading: { size: 'lg', family: 'sans', defaultWeight: 'semibold' },
  body: { size: 'base', family: 'sans', defaultWeight: 'regular' },
  label: { size: 'sm', family: 'sans', defaultWeight: 'medium' },
  caption: { size: 'xs', family: 'sans', defaultWeight: 'regular' },
  mono: { size: 'xs', family: 'mono', defaultWeight: 'regular' },
};

export type TextStyleOptions = {
  variant?: TextVariant;
  weight?: TextWeight;
  tone?: TextTone;
};

/** Computes the resolved React Native TextStyle for a variant, weight, and tone. */
export function resolveTextStyle(
  tokens: ResolvedThemeTokens,
  { variant = 'body', weight, tone = 'ink' }: TextStyleOptions = {}
): TextStyle {
  const spec = VARIANT_SPECS[variant];
  const scale = tokens.typography.size[spec.size];
  return {
    fontSize: scale.fontSize,
    lineHeight: scale.lineHeight,
    fontFamily: tokens.typography.fontFamily[spec.family],
    fontWeight: FONT_WEIGHT_VALUES[weight ?? spec.defaultWeight],
    color: resolveToneColor(tokens, tone),
  };
}

export type TextProps = RNTextProps & TextStyleOptions;

/**
 * Base text primitive for React Native. Applies typography scale, family,
 * weight, and theme-aware ink or hue tones from `@base-ds/tokens`.
 */
export function Text({ variant = 'body', weight, tone = 'ink', style, ...props }: TextProps) {
  const tokens = useTokens();
  const resolvedStyle = resolveTextStyle(tokens, { variant, weight, tone });
  return <RNText {...props} style={[resolvedStyle, style]} />;
}
