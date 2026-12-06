import { BlurView } from 'expo-blur';
import { type ReactNode, useEffect } from 'react';
import {
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewProps,
  type ViewStyle,
} from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useTokens } from '@base-ds/tokens/react-native';
import { type Depth, Layer } from '../components/Layer.tsx';

export type GlassSurfaceProps = ViewProps & {
  /** Whether to render native `BlurView` glass chrome. Disable for fullscreen takeovers. */
  glass?: boolean;
  /** Surface depth propagated through `Layer`. Defaults to `2`. */
  depth?: Depth;
  /** Corner radius override. Defaults to `tokens.radius.xl`. */
  borderRadius?: number;
  /** BlurView intensity (`1..100`). Defaults to theme-appropriate subtlety. */
  intensity?: number;
  /** Translucent background tint over the blur. Defaults to `tokens.colors.menuGlass`. */
  backgroundColor?: string;
  /** Rim border color. Defaults to `tokens.colors.edge`. */
  borderColor?: string;
  /** Whether to cast the floating menu shadow. Defaults to `true` when `glass` is true. */
  shadow?: boolean;
  children?: ReactNode;
};

/**
 * Floating glass pane backed by `expo-blur` (`BlurView`) with a translucent
 * menu tint, hairline rim, and cast shadow.
 */
export function GlassSurface({
  glass = true,
  depth = 2,
  borderRadius,
  intensity,
  backgroundColor,
  borderColor,
  shadow,
  style,
  children,
  ...props
}: GlassSurfaceProps) {
  const tokens = useTokens();
  const radius = borderRadius ?? tokens.radius.xl;
  const showShadow = shadow ?? glass;
  const resolvedTint = glass
    ? (backgroundColor ?? tokens.colors.menuGlass)
    : (backgroundColor ?? tokens.colors.dialog);

  return (
    <Layer depth={depth}>
      <View
        {...props}
        style={[styles.outer, { borderRadius: radius }, showShadow && tokens.shadows.menu, style]}
      >
        <View
          style={[
            styles.inner,
            {
              borderRadius: radius,
              backgroundColor: glass ? 'transparent' : resolvedTint,
              borderWidth: glass ? tokens.borderWidth.hairline : 0,
              borderColor: glass ? (borderColor ?? tokens.colors.edge) : 'transparent',
            },
          ]}
        >
          {glass ? (
            <>
              <BlurView
                pointerEvents="none"
                tint={tokens.theme === 'dark' ? 'dark' : 'light'}
                intensity={intensity ?? (tokens.theme === 'dark' ? 45 : 65)}
                blurMethod="dimezisBlurViewSdk31Plus"
                style={StyleSheet.absoluteFill}
              />
              <View
                pointerEvents="none"
                style={[StyleSheet.absoluteFill, { backgroundColor: resolvedTint }]}
              />
            </>
          ) : null}
          {children}
        </View>
      </View>
    </Layer>
  );
}

/**
 * Animated modal/dialog open style mirroring CSS `dialog-content-open` and
 * `dialog-fullscreen-open` (`160ms`, `cubic-bezier(0.16, 1, 0.3, 1)`).
 */
export function useDialogOpenStyle(open: boolean, fullscreen = false) {
  const tokens = useTokens();
  const reducedMotion = useReducedMotion();
  const progress = useSharedValue(open ? 1 : 0);

  useEffect(() => {
    if (!open) {
      progress.value = 0;
      return;
    }
    if (reducedMotion) {
      progress.value = 1;
      return;
    }
    progress.value = 0;
    const [x1, y1, x2, y2] = tokens.motion.easing.standard;
    progress.value = withTiming(1, {
      duration: fullscreen
        ? tokens.motion.duration.dialogFullscreenOpen
        : tokens.motion.duration.dialogContentOpen,
      easing: Easing.bezier(x1, y1, x2, y2),
    });
  }, [open, fullscreen, reducedMotion, progress, tokens.motion]);

  return useAnimatedStyle(() => {
    const p = progress.value;
    if (reducedMotion) {
      return { opacity: p };
    }
    const translateY = (1 - p) * (fullscreen ? 6 : 4);
    const scale = fullscreen ? 1 : 0.98 + 0.02 * p;
    return {
      opacity: p,
      transform: [{ translateY }, { scale }],
    };
  });
}

export type OverlayScrimProps = {
  open: boolean;
  onPress?: () => void;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

/**
 * Accent-tinted dimmed backdrop behind floating dialogs (`120ms` `easeOut`),
 * matching web `scrim-glass`.
 */
export function OverlayScrim({ open, onPress, disabled = false, style }: OverlayScrimProps) {
  const tokens = useTokens();
  const reducedMotion = useReducedMotion();
  const opacity = useSharedValue(open ? 1 : 0);

  useEffect(() => {
    if (!open) {
      opacity.value = 0;
      return;
    }
    if (reducedMotion) {
      opacity.value = 1;
      return;
    }
    opacity.value = 0;
    const [x1, y1, x2, y2] = tokens.motion.easing.easeOut;
    opacity.value = withTiming(1, {
      duration: tokens.motion.duration.dialogOverlayOpen,
      easing: Easing.bezier(x1, y1, x2, y2),
    });
  }, [open, reducedMotion, opacity, tokens.motion]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      style={[
        StyleSheet.absoluteFill,
        {
          backgroundColor: tokens.theme === 'dark' ? 'rgba(0, 0, 0, 0.45)' : 'rgba(0, 0, 0, 0.18)',
        },
        animatedStyle,
        style,
      ]}
    >
      <View
        pointerEvents="none"
        style={[
          StyleSheet.absoluteFill,
          { backgroundColor: tokens.colors.accentBg, opacity: 0.45 },
        ]}
      />
      <Pressable
        accessible={false}
        disabled={disabled}
        onPress={disabled ? undefined : onPress}
        style={StyleSheet.absoluteFill}
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  outer: {
    minWidth: 0,
    minHeight: 0,
  },
  inner: {
    overflow: 'hidden',
    minWidth: 0,
    minHeight: 0,
  },
});
