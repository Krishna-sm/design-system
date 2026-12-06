import { type ComponentRef, type ReactNode, type Ref, useEffect, useState } from 'react';
import {
  Animated,
  Keyboard,
  Pressable,
  type PressableProps,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native';
import { useTokens } from '@base-ds/tokens/react-native';
import { createStyledContext } from '../lib/styled-context.tsx';
import { useFieldContext } from './Field.tsx';
import { Text, type TextProps } from './Text.tsx';

export const TOGGLE_SWITCH_SIZES = ['sm', 'md'] as const;
export type ToggleSwitchSize = (typeof TOGGLE_SWITCH_SIZES)[number];

export type ToggleSwitchRenderState = {
  checked: boolean;
  disabled: boolean;
  size: ToggleSwitchSize;
  pressed: boolean;
};

const [ToggleSwitchProvider, useToggleSwitchStyle] =
  createStyledContext<ToggleSwitchRenderState>('ToggleSwitch');

const SWITCH_GEOMETRY: Record<
  ToggleSwitchSize,
  { trackWidth: number; trackHeight: number; thumbSize: number; inset: number }
> = {
  sm: { trackWidth: 26, trackHeight: 16, thumbSize: 12, inset: 2 },
  md: { trackWidth: 36, trackHeight: 20, thumbSize: 16, inset: 2 },
};

export type ToggleSwitchProps = Omit<PressableProps, 'children' | 'style' | 'onPress'> & {
  ref?: Ref<ComponentRef<typeof Pressable>>;
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  size?: ToggleSwitchSize;
  readOnly?: boolean;
  children?: ReactNode | ((state: ToggleSwitchRenderState) => ReactNode);
  style?: StyleProp<ViewStyle> | ((state: { pressed: boolean }) => StyleProp<ViewStyle>);
};

/**
 * Immediate on/off switch with animated thumb and optional `ToggleSwitchLabel`.
 * Supports controlled/uncontrolled state, `Field` disabled/readOnly inheritance,
 * `ref` forwarding, and render-prop children for form libraries.
 */
export function ToggleSwitch({
  ref,
  checked: checkedProp,
  defaultChecked = false,
  onCheckedChange,
  disabled: disabledProp,
  readOnly: readOnlyProp,
  size = 'md',
  hitSlop,
  accessibilityState,
  style,
  children,
  ...props
}: ToggleSwitchProps) {
  const tokens = useTokens();
  const field = useFieldContext();
  const [uncontrolledChecked, setUncontrolledChecked] = useState(defaultChecked);

  const isControlled = checkedProp !== undefined;
  const checked = isControlled ? checkedProp : uncontrolledChecked;
  const disabled = disabledProp ?? field?.disabled ?? false;
  const readOnly = readOnlyProp ?? field?.readOnly ?? false;

  const geometry = SWITCH_GEOMETRY[size];
  const travelDistance = geometry.trackWidth - geometry.thumbSize - geometry.inset * 2;
  const [progress] = useState(() => new Animated.Value(checked ? 1 : 0));

  useEffect(() => {
    Animated.timing(progress, {
      toValue: checked ? 1 : 0,
      duration: tokens.motion.duration.swipeOut,
      useNativeDriver: true,
    }).start();
  }, [checked, progress, tokens.motion.duration.swipeOut]);

  const translateX = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, travelDistance],
  });

  const handlePress = () => {
    if (disabled || readOnly) return;
    Keyboard.dismiss();
    const next = !checked;
    if (!isControlled) {
      setUncontrolledChecked(next);
    }
    onCheckedChange?.(next);
  };

  return (
    <Pressable
      ref={ref}
      accessibilityRole="switch"
      accessibilityState={{
        ...accessibilityState,
        checked,
        disabled,
      }}
      disabled={disabled}
      hitSlop={hitSlop ?? { top: 6, bottom: 6, left: 4, right: 4 }}
      onPress={handlePress}
      {...props}
      style={(pressState) => {
        const pressed = !disabled && pressState.pressed;
        const rowStyle: ViewStyle = {
          gap: tokens.spacing['2'],
          minHeight: tokens.sidebar.touchControlSize,
          opacity: disabled ? 0.5 : pressed ? 0.85 : undefined,
        };
        const callerStyle = typeof style === 'function' ? style(pressState) : style;
        return [styles.root, rowStyle, callerStyle];
      }}
    >
      {(pressState) => {
        const state: ToggleSwitchRenderState = {
          checked,
          disabled,
          size,
          pressed: !disabled && pressState.pressed,
        };
        return (
          <ToggleSwitchProvider value={state}>
            <View
              accessible={false}
              importantForAccessibility="no-hide-descendants"
              style={[
                styles.track,
                {
                  width: geometry.trackWidth,
                  height: geometry.trackHeight,
                  padding: geometry.inset,
                  borderRadius: tokens.radius.full,
                  backgroundColor: checked ? tokens.colors.accent : tokens.colors.inkDisabled,
                },
              ]}
            >
              <Animated.View
                style={{
                  width: geometry.thumbSize,
                  height: geometry.thumbSize,
                  borderRadius: tokens.radius.full,
                  backgroundColor: tokens.colors.accentContrast,
                  transform: [{ translateX }],
                }}
              />
            </View>
            {typeof children === 'function' ? children(state) : children}
          </ToggleSwitchProvider>
        );
      }}
    </Pressable>
  );
}

export type ToggleSwitchLabelProps = TextProps;

/** Label rendered next to `ToggleSwitch`, adapting size and tone from context. */
export function ToggleSwitchLabel({
  variant: variantProp,
  tone: toneProp,
  style,
  ...props
}: ToggleSwitchLabelProps) {
  const { size, disabled } = useToggleSwitchStyle();
  const variant = variantProp ?? (size === 'sm' ? 'caption' : 'label');
  const tone = toneProp ?? (disabled ? 'ink-disabled' : 'ink');

  return <Text {...props} variant={variant} tone={tone} style={[styles.label, style]} />;
}

const styles = StyleSheet.create({
  root: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
  },
  track: {
    justifyContent: 'center',
    flexShrink: 0,
  },
  label: {
    flexShrink: 1,
  },
});
