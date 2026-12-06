import { createContext, type ReactNode, useContext, useState } from 'react';
import {
  Image,
  type ImageProps,
  StyleSheet,
  View,
  type ViewProps,
  type ViewStyle,
} from 'react-native';
import { type ResolvedThemeTokens, useTokens } from '@base-ds/tokens/react-native';
import { createStyledContext } from '../lib/styled-context.tsx';
import { Icon, type IconProps } from './Icons.tsx';
import { Text, type TextProps } from './Text.tsx';

export const AVATAR_SIZES = ['sm', 'md', 'lg', 'fill'] as const;
export type AvatarSize = (typeof AVATAR_SIZES)[number];

export const AVATAR_SHAPES = ['rounded', 'square'] as const;
export type AvatarShape = (typeof AVATAR_SHAPES)[number];

export const AVATAR_GROUP_SIZES = ['sm', 'md', 'lg'] as const;
export type AvatarGroupSize = (typeof AVATAR_GROUP_SIZES)[number];

export type AvatarMetrics = {
  dimension: number | '100%';
  borderRadius: number;
  fallbackFontSize: number;
  fallbackLineHeight: number;
  fallbackIconSize: number;
};

const DIMENSION_BY_SIZE: Record<AvatarSize, number | '100%'> = {
  sm: 16,
  md: 24,
  lg: 40,
  fill: '100%',
};

const FALLBACK_FONT_BY_SIZE: Record<AvatarSize, { fontSize: number; lineHeight: number }> = {
  sm: { fontSize: 8, lineHeight: 10 },
  md: { fontSize: 11, lineHeight: 14 },
  lg: { fontSize: 18, lineHeight: 22 },
  fill: { fontSize: 24, lineHeight: 28 },
};

const FALLBACK_ICON_BY_SIZE: Record<AvatarSize, number> = {
  sm: 8,
  md: 12,
  lg: 20,
  fill: 24,
};

export function resolveAvatarMetrics(
  tokens: ResolvedThemeTokens,
  size: AvatarSize = 'sm',
  shape: AvatarShape = 'rounded'
): AvatarMetrics {
  const squareRadius: Record<AvatarSize, number> = {
    sm: tokens.radius.sm,
    md: tokens.radius.md,
    lg: tokens.radius.lg,
    fill: tokens.radius.lg,
  };
  const fallback = FALLBACK_FONT_BY_SIZE[size];

  return {
    dimension: DIMENSION_BY_SIZE[size],
    borderRadius: shape === 'rounded' ? tokens.radius.full : squareRadius[size],
    fallbackFontSize: fallback.fontSize,
    fallbackLineHeight: fallback.lineHeight,
    fallbackIconSize: FALLBACK_ICON_BY_SIZE[size],
  };
}

export type AvatarImageStatus = 'idle' | 'loaded' | 'error';

export function resolveAvatarImagePresentation(
  borderRadius: number,
  status: AvatarImageStatus
): { accessible: boolean; style: { borderRadius: number; opacity: number } } {
  return {
    accessible: status !== 'error',
    style: {
      borderRadius,
      opacity: status === 'error' ? 0 : 1,
    },
  };
}

type AvatarStyleContext = {
  size: AvatarSize;
  shape: AvatarShape;
  imageStatus: AvatarImageStatus;
  setImageStatus: (next: AvatarImageStatus) => void;
};

const [AvatarProvider, useAvatarStyle] = createStyledContext<AvatarStyleContext>('Avatar');

type AvatarGroupContextValue = {
  size: AvatarGroupSize;
  separatorColor: string;
};

const AvatarGroupContext = createContext<AvatarGroupContextValue | null>(null);

export type AvatarProps = ViewProps & {
  size?: AvatarSize;
  /** `rounded` is a circle; `square` steps corner radius with `size`. */
  shape?: AvatarShape;
  /** Draws a 1px inset hairline over the avatar. Off by default. */
  highlightEdge?: boolean;
  backgroundColor?: string;
  children?: ReactNode;
};

/**
 * A person: an image, initials (`AvatarFallbackText`), or an icon
 * (`AvatarFallbackIcon`). Set `size` and `shape` on the root; child parts
 * inherit them and keep the fallback visible while loading or on failure.
 */
export function Avatar({
  size = 'sm',
  shape = 'rounded',
  highlightEdge = false,
  backgroundColor,
  style,
  children,
  ...props
}: AvatarProps) {
  const tokens = useTokens();
  const group = useContext(AvatarGroupContext);
  const [imageStatus, setImageStatus] = useState<AvatarImageStatus>('idle');
  const metrics = resolveAvatarMetrics(tokens, size, shape);

  const ringWidth = group ? (group.size === 'sm' ? 1 : 2) : 0;
  const containerStyle: ViewStyle = {
    width: metrics.dimension,
    height: metrics.dimension,
    borderRadius: metrics.borderRadius,
    backgroundColor:
      backgroundColor ?? (imageStatus === 'loaded' ? 'transparent' : tokens.colors.inkExtraMuted),
    borderWidth: ringWidth,
    borderColor: group ? group.separatorColor : 'transparent',
  };

  return (
    <AvatarProvider value={{ size, shape, imageStatus, setImageStatus }}>
      <View {...props} style={[styles.root, containerStyle, style]}>
        {children}
        {highlightEdge && (
          <View
            pointerEvents="none"
            style={[
              StyleSheet.absoluteFill,
              {
                borderRadius: metrics.borderRadius,
                borderWidth: tokens.borderWidth.ios,
                borderColor: tokens.colors.avatarEdge,
              },
            ]}
          />
        )}
      </View>
    </AvatarProvider>
  );
}

export type AvatarImageProps = ImageProps & {
  size?: AvatarSize;
  shape?: AvatarShape;
};

/**
 * Covers the avatar once loaded. Hidden on load failure so the fallback
 * underneath stays visible.
 */
export function AvatarImage({
  size: sizeProp,
  shape: shapeProp,
  style,
  onLoadStart,
  onLoad,
  onError,
  ...props
}: AvatarImageProps) {
  const tokens = useTokens();
  const context = useAvatarStyle();
  const metrics = resolveAvatarMetrics(
    tokens,
    sizeProp ?? context.size,
    shapeProp ?? context.shape
  );

  const imagePresentation = resolveAvatarImagePresentation(
    metrics.borderRadius,
    context.imageStatus
  );

  return (
    <Image
      resizeMode="cover"
      accessible={imagePresentation.accessible}
      {...props}
      onLoadStart={() => {
        context.setImageStatus('idle');
        onLoadStart?.();
      }}
      onLoad={(event) => {
        context.setImageStatus('loaded');
        onLoad?.(event);
      }}
      onError={(event) => {
        context.setImageStatus('error');
        onError?.(event);
      }}
      style={[StyleSheet.absoluteFill, imagePresentation.style, style]}
    />
  );
}

export type AvatarFallbackTextProps = TextProps & {
  size?: AvatarSize;
};

/**
 * Renders initials verbatim inside `Avatar`. Scales font size with the
 * parent `Avatar`'s `size`.
 */
export function AvatarFallbackText({
  size: sizeProp,
  weight = 'medium',
  style,
  ...props
}: AvatarFallbackTextProps) {
  const tokens = useTokens();
  const context = useAvatarStyle();
  const metrics = resolveAvatarMetrics(tokens, sizeProp ?? context.size, context.shape);

  return (
    <Text
      numberOfLines={1}
      {...props}
      weight={weight}
      style={[
        {
          fontSize: metrics.fallbackFontSize,
          lineHeight: metrics.fallbackLineHeight,
          color: tokens.colors.surface,
          textAlign: 'center',
        },
        style,
      ]}
    />
  );
}

export type AvatarFallbackIconProps = Omit<IconProps, 'size'> & {
  size?: AvatarSize | number;
};

export function AvatarFallbackIcon({ size: sizeProp, color, ...props }: AvatarFallbackIconProps) {
  const tokens = useTokens();
  const context = useAvatarStyle();
  const resolvedSize =
    typeof sizeProp === 'number'
      ? sizeProp
      : resolveAvatarMetrics(tokens, sizeProp ?? context.size, context.shape).fallbackIconSize;

  return <Icon size={resolvedSize} color={color ?? tokens.colors.surface} {...props} />;
}

const GROUP_GAP_BY_SIZE: Record<AvatarGroupSize, number> = {
  sm: -6,
  md: -8,
  lg: -12,
};

export type AvatarGroupProps = ViewProps & {
  size?: AvatarGroupSize;
  /** Separator ring color between overlapped avatars; defaults to `tokens.colors.surface`. */
  separatorColor?: string;
  children?: ReactNode;
};

/**
 * Overlaps child `Avatar` and `AvatarGroupCount` items with a ring matching
 * `separatorColor` (the enclosing surface color by default).
 */
export function AvatarGroup({
  size = 'sm',
  separatorColor,
  style,
  children,
  ...props
}: AvatarGroupProps) {
  const tokens = useTokens();
  const resolvedSeparator = separatorColor ?? tokens.colors.surface;

  return (
    <AvatarGroupContext value={{ size, separatorColor: resolvedSeparator }}>
      <View {...props} style={[styles.group, { gap: GROUP_GAP_BY_SIZE[size] }, style]}>
        {children}
      </View>
    </AvatarGroupContext>
  );
}

export type AvatarGroupCountProps = ViewProps & {
  size?: AvatarGroupSize;
  children?: ReactNode;
};

const COUNT_FONT_BY_SIZE: Record<AvatarGroupSize, { fontSize: number; lineHeight: number }> = {
  sm: { fontSize: 9, lineHeight: 11 },
  md: { fontSize: 12, lineHeight: 14 },
  lg: { fontSize: 15, lineHeight: 18 },
};

/** The overflow count that closes an `AvatarGroup`, such as `+3`. */
export function AvatarGroupCount({
  size: sizeProp,
  style,
  children,
  ...props
}: AvatarGroupCountProps) {
  const tokens = useTokens();
  const group = useContext(AvatarGroupContext);
  const size = sizeProp ?? group?.size ?? 'sm';
  const separatorColor = group?.separatorColor ?? tokens.colors.surface;
  const metrics = resolveAvatarMetrics(tokens, size, 'rounded');
  const countFont = COUNT_FONT_BY_SIZE[size];

  return (
    <View
      {...props}
      style={[
        styles.groupCount,
        {
          width: metrics.dimension,
          height: metrics.dimension,
          borderRadius: tokens.radius.full,
          backgroundColor: tokens.colors.surface,
          borderWidth: size === 'sm' ? 1 : 2,
          borderColor: separatorColor,
        },
        style,
      ]}
    >
      <Text
        numberOfLines={1}
        weight="medium"
        style={{
          fontSize: countFont.fontSize,
          lineHeight: countFont.lineHeight,
          color: tokens.colors.ink,
        }}
      >
        {children}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    flexShrink: 0,
  },
  group: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
  },
  groupCount: {
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
});
