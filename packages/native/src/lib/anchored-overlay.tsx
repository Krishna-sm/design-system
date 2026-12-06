import { type ComponentRef, type ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import {
  Keyboard,
  type LayoutChangeEvent,
  Modal,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTokens } from '@base-ds/tokens/react-native';
import { clonePressChild } from './overlay.tsx';

export type Side = 'top' | 'right' | 'bottom' | 'left';
export type Align = 'start' | 'center' | 'end';

export const PLACEMENTS = [
  'top',
  'top-start',
  'top-end',
  'right',
  'right-start',
  'right-end',
  'bottom',
  'bottom-start',
  'bottom-end',
  'left',
  'left-start',
  'left-end',
] as const;

export type Placement = (typeof PLACEMENTS)[number];

const PLACEMENT_PARTS: Record<Placement, { side: Side; align: Align }> = {
  top: { side: 'top', align: 'center' },
  'top-start': { side: 'top', align: 'start' },
  'top-end': { side: 'top', align: 'end' },
  right: { side: 'right', align: 'center' },
  'right-start': { side: 'right', align: 'start' },
  'right-end': { side: 'right', align: 'end' },
  bottom: { side: 'bottom', align: 'center' },
  'bottom-start': { side: 'bottom', align: 'start' },
  'bottom-end': { side: 'bottom', align: 'end' },
  left: { side: 'left', align: 'center' },
  'left-start': { side: 'left', align: 'start' },
  'left-end': { side: 'left', align: 'end' },
};

export type AnchorRect = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export type Size = {
  width: number;
  height: number;
};

type EdgeInsets = {
  top: number;
  right: number;
  bottom: number;
  left: number;
};

function clamp(value: number, min: number, max: number): number {
  if (max < min) return min;
  return Math.min(max, Math.max(min, value));
}

function alignOffset(align: Align, anchorSpan: number, contentSpan: number): number {
  if (align === 'start') return 0;
  if (align === 'end') return anchorSpan - contentSpan;
  return (anchorSpan - contentSpan) / 2;
}

/**
 * Computes `{ top, left }` coordinates for an anchored floating surface,
 * flipping across the main axis on overflow and clamping within safe insets.
 */
export function computeAnchoredPosition({
  anchor,
  content,
  window,
  insets,
  placement,
  gutter = 4,
  shift = 0,
  collisionPadding = 8,
}: {
  anchor: AnchorRect;
  content: Size;
  window: Size;
  insets: EdgeInsets;
  placement: Placement;
  gutter?: number;
  shift?: number;
  collisionPadding?: number;
}): { top: number; left: number } {
  const { side, align } = PLACEMENT_PARTS[placement];
  const minX = insets.left + collisionPadding;
  const maxX = window.width - insets.right - collisionPadding;
  const minY = insets.top + collisionPadding;
  const maxY = window.height - insets.bottom - collisionPadding;

  let resolvedSide = side;
  if (
    side === 'bottom' &&
    anchor.y + anchor.height + gutter + content.height > maxY &&
    anchor.y - gutter - content.height >= minY
  ) {
    resolvedSide = 'top';
  } else if (
    side === 'top' &&
    anchor.y - gutter - content.height < minY &&
    anchor.y + anchor.height + gutter + content.height <= maxY
  ) {
    resolvedSide = 'bottom';
  } else if (
    side === 'right' &&
    anchor.x + anchor.width + gutter + content.width > maxX &&
    anchor.x - gutter - content.width >= minX
  ) {
    resolvedSide = 'left';
  } else if (
    side === 'left' &&
    anchor.x - gutter - content.width < minX &&
    anchor.x + anchor.width + gutter + content.width <= maxX
  ) {
    resolvedSide = 'right';
  }

  let top: number;
  let left: number;

  if (resolvedSide === 'top' || resolvedSide === 'bottom') {
    top =
      resolvedSide === 'bottom'
        ? anchor.y + anchor.height + gutter
        : anchor.y - gutter - content.height;
    left = anchor.x + alignOffset(align, anchor.width, content.width) + shift;
  } else {
    left =
      resolvedSide === 'right'
        ? anchor.x + anchor.width + gutter
        : anchor.x - gutter - content.width;
    top = anchor.y + alignOffset(align, anchor.height, content.height) + shift;
  }

  return {
    top: clamp(top, minY, maxY - content.height),
    left: clamp(left, minX, maxX - content.width),
  };
}

/**
 * Animated entry style mirroring CSS `menu-open-animation` (`120ms`,
 * `cubic-bezier(0.16, 1, 0.3, 1)`, `translateY: -2 -> 0`, `scale: 0.96 -> 1`).
 */
export function useMenuOpenStyle(visible: boolean) {
  const tokens = useTokens();
  const reducedMotion = useReducedMotion();
  const progress = useSharedValue(reducedMotion && visible ? 1 : 0);

  useEffect(() => {
    if (!visible) {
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
      duration: tokens.motion.duration.menuOpen,
      easing: Easing.bezier(x1, y1, x2, y2),
    });
  }, [visible, reducedMotion, progress, tokens.motion]);

  return useAnimatedStyle(() => {
    const p = progress.value;
    if (reducedMotion) {
      return { opacity: p };
    }
    return {
      opacity: p,
      transform: [{ translateY: (1 - p) * -2 }, { scale: 0.96 + 0.04 * p }],
    };
  });
}

export type TriggerSlotProps = {
  disabled?: boolean;
  onMeasure: (rect: AnchorRect) => void;
  onActivate: () => void;
  children?: ReactNode;
  fallback: (trigger: () => void) => ReactNode;
};

function TriggerChild({
  children,
  disabled,
  onActivate,
  fallback,
}: {
  children?: ReactNode;
  disabled: boolean;
  onActivate: () => void;
  fallback: (trigger: () => void) => ReactNode;
}) {
  return <>{clonePressChild(children, onActivate, disabled) ?? fallback(onActivate)}</>;
}

/**
 * Wraps a trigger in a non-collapsible measurement `View` and wires activation
 * onto an interactive DS child without nesting `Pressable`s.
 */
export function TriggerSlot({
  disabled = false,
  onMeasure,
  onActivate,
  children,
  fallback,
}: TriggerSlotProps) {
  const anchorRef = useRef<ComponentRef<typeof View>>(null);

  const measureAnchor = useCallback(
    (afterMeasure?: () => void) => {
      const node = anchorRef.current;
      if (node && typeof node.measureInWindow === 'function') {
        node.measureInWindow((x, y, width, height) => {
          if (width > 0 || height > 0) {
            onMeasure({ x, y, width, height });
          }
          afterMeasure?.();
        });
        return;
      }
      afterMeasure?.();
    },
    [onMeasure]
  );

  const handleActivate = useCallback(() => {
    if (disabled) return;
    Keyboard.dismiss();
    measureAnchor(onActivate);
  }, [disabled, measureAnchor, onActivate]);

  return (
    <View
      ref={anchorRef}
      collapsable={false}
      onLayout={() => measureAnchor()}
      style={styles.anchor}
    >
      <TriggerChild disabled={disabled} onActivate={handleActivate} fallback={fallback}>
        {children}
      </TriggerChild>
    </View>
  );
}

export type AnchoredModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  anchorRect: AnchorRect | null;
  placement: Placement;
  gutter?: number;
  shift?: number;
  children?: ReactNode;
};

function AnchoredPopup({
  onOpenChange,
  anchorRect,
  placement,
  gutter = 4,
  shift = 0,
  children,
}: Omit<AnchoredModalProps, 'open'>) {
  const window = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [contentSize, setContentSize] = useState<Size | null>(null);
  const positioned = contentSize !== null;
  const animatedStyle = useMenuOpenStyle(positioned);

  const anchor = anchorRect ?? { x: insets.left + 16, y: insets.top + 64, width: 0, height: 0 };
  const coords = contentSize
    ? computeAnchoredPosition({
        anchor,
        content: contentSize,
        window,
        insets,
        placement,
        gutter,
        shift,
      })
    : { top: anchor.y + anchor.height + gutter, left: anchor.x };

  const handleLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    setContentSize((prev) =>
      prev && prev.width === width && prev.height === height ? prev : { width, height }
    );
  };

  return (
    <Modal
      transparent
      visible
      statusBarTranslucent
      animationType="none"
      onRequestClose={() => onOpenChange(false)}
    >
      <View style={styles.root}>
        <Pressable
          accessible={false}
          onPress={() => onOpenChange(false)}
          style={StyleSheet.absoluteFill}
        />
        <Animated.View
          onLayout={handleLayout}
          style={[
            styles.popup,
            { top: coords.top, left: coords.left },
            positioned ? animatedStyle : styles.unmeasured,
          ]}
        >
          {children}
        </Animated.View>
      </View>
    </Modal>
  );
}

/**
 * Full-screen transparent `Modal` that positions floating content next to its
 * measured `anchorRect`, plays `menu-open` animation, and dismisses on outside
 * tap or hardware/modal back gesture.
 */
export function AnchoredModal({ open, ...props }: AnchoredModalProps) {
  if (!open) return null;
  return <AnchoredPopup {...props} />;
}

const styles = StyleSheet.create({
  anchor: {
    alignSelf: 'flex-start',
  },
  root: {
    flex: 1,
  },
  popup: {
    position: 'absolute',
  },
  unmeasured: {
    opacity: 0,
  },
});
