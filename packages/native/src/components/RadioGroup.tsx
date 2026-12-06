import { type ComponentRef, type ReactNode, type Ref, useState } from 'react';
import {
  Keyboard,
  Pressable,
  type PressableProps,
  type StyleProp,
  StyleSheet,
  View,
  type ViewProps,
  type ViewStyle,
} from 'react-native';
import { useTokens } from '@base-ds/tokens/react-native';
import { createStyledContext } from '../lib/styled-context.tsx';
import { useFieldContext } from './Field.tsx';
import { Text, type TextProps } from './Text.tsx';

export const RADIO_GROUP_ORIENTATIONS = ['vertical', 'horizontal'] as const;
export type RadioGroupOrientation = (typeof RADIO_GROUP_ORIENTATIONS)[number];

export type RadioGroupRenderState = {
  value: string | undefined;
  disabled: boolean;
  invalid: boolean;
  readOnly: boolean;
  orientation: RadioGroupOrientation;
};

type RadioGroupContextValue = RadioGroupRenderState & {
  onSelect: (nextValue: string) => void;
};

const [RadioGroupProvider, useRadioGroupStyle] =
  createStyledContext<RadioGroupContextValue>('RadioGroup');

export type RadioRenderState = {
  value: string;
  selected: boolean;
  disabled: boolean;
  invalid: boolean;
  pressed: boolean;
};

const [RadioProvider, useRadioStyle] = createStyledContext<RadioRenderState>('Radio');

export type RadioGroupProps = Omit<ViewProps, 'children'> & {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  disabled?: boolean;
  invalid?: boolean;
  readOnly?: boolean;
  orientation?: RadioGroupOrientation;
  children?: ReactNode | ((state: RadioGroupRenderState) => ReactNode);
};

/**
 * Single-choice radio group container. Owns `value`, `disabled`, `invalid`,
 * and `orientation`, inheriting `Field` state when nested and supporting
 * controlled/uncontrolled usage and render-prop children.
 */
export function RadioGroup({
  value: valueProp,
  defaultValue,
  onValueChange,
  disabled: disabledProp,
  invalid: invalidProp,
  readOnly: readOnlyProp,
  orientation = 'vertical',
  style,
  children,
  ...props
}: RadioGroupProps) {
  const tokens = useTokens();
  const field = useFieldContext();
  const [uncontrolledValue, setUncontrolledValue] = useState<string | undefined>(defaultValue);

  const isControlled = valueProp !== undefined;
  const value = isControlled ? valueProp : uncontrolledValue;
  const disabled = disabledProp ?? field?.disabled ?? false;
  const invalid = invalidProp ?? field?.invalid ?? false;
  const readOnly = readOnlyProp ?? field?.readOnly ?? false;

  const onSelect = (nextValue: string) => {
    if (disabled || readOnly) return;
    if (!isControlled) {
      setUncontrolledValue(nextValue);
    }
    onValueChange?.(nextValue);
  };

  const state: RadioGroupRenderState = {
    value,
    disabled,
    invalid,
    readOnly,
    orientation,
  };

  const groupStyle: ViewStyle = {
    flexDirection: orientation === 'horizontal' ? 'row' : 'column',
    flexWrap: orientation === 'horizontal' ? 'wrap' : 'nowrap',
    gap: orientation === 'horizontal' ? tokens.spacing['4'] : tokens.spacing['1'],
  };

  return (
    <RadioGroupProvider value={{ ...state, onSelect }}>
      <View accessibilityRole="radiogroup" {...props} style={[styles.group, groupStyle, style]}>
        {typeof children === 'function' ? children(state) : children}
      </View>
    </RadioGroupProvider>
  );
}

export type RadioProps = Omit<PressableProps, 'children' | 'style' | 'onPress'> & {
  ref?: Ref<ComponentRef<typeof Pressable>>;
  value: string;
  children?: ReactNode | ((state: RadioRenderState) => ReactNode);
  style?: StyleProp<ViewStyle> | ((state: { pressed: boolean }) => StyleProp<ViewStyle>);
};

/** Selectable option item inside `RadioGroup` providing `selected` and `disabled` state. */
export function Radio({
  ref,
  value,
  disabled: disabledProp,
  hitSlop,
  accessibilityState,
  style,
  children,
  ...props
}: RadioProps) {
  const group = useRadioGroupStyle();
  const tokens = useTokens();

  const selected = group.value === value;
  const disabled = group.disabled || Boolean(disabledProp);

  const handlePress = () => {
    if (disabled || group.readOnly) return;
    Keyboard.dismiss();
    group.onSelect(value);
  };

  return (
    <Pressable
      ref={ref}
      accessibilityRole="radio"
      accessibilityState={{
        ...accessibilityState,
        selected,
        checked: selected,
        disabled,
      }}
      disabled={disabled}
      hitSlop={hitSlop ?? { top: 4, bottom: 4, left: 4, right: 4 }}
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
        return [styles.radio, rowStyle, callerStyle];
      }}
    >
      {(pressState) => {
        const state: RadioRenderState = {
          value,
          selected,
          disabled,
          invalid: group.invalid,
          pressed: !disabled && pressState.pressed,
        };
        return (
          <RadioProvider value={state}>
            {typeof children === 'function' ? children(state) : children}
          </RadioProvider>
        );
      }}
    </Pressable>
  );
}

export type RadioIndicatorProps = ViewProps;

/** Circular 16x16 radio dot indicator reading `Radio` state from context. */
export function RadioIndicator({ style, children, ...props }: RadioIndicatorProps) {
  const { selected, invalid } = useRadioStyle();
  const tokens = useTokens();

  const outerStyle: ViewStyle = {
    borderRadius: tokens.radius.full,
    borderWidth: tokens.borderWidth.ios,
    backgroundColor: selected ? tokens.colors.accent : tokens.surfaces[0],
    borderColor: selected
      ? tokens.colors.accent
      : invalid
        ? tokens.colors.failure
        : tokens.colors.edge,
  };

  return (
    <View
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      {...props}
      style={[styles.indicator, outerStyle, style]}
    >
      {children ??
        (selected ? (
          <View
            style={[
              styles.dot,
              {
                borderRadius: tokens.radius.full,
                backgroundColor: tokens.colors.accentContrast,
              },
            ]}
          />
        ) : null)}
    </View>
  );
}

export type RadioLabelProps = TextProps;

/** Label paired with `RadioIndicator`; tints with `failure` or `ink-disabled`. */
export function RadioLabel({
  variant = 'label',
  tone: toneProp,
  style,
  ...props
}: RadioLabelProps) {
  const { disabled, invalid } = useRadioStyle();
  const tone = toneProp ?? (disabled ? 'ink-disabled' : invalid ? 'failure' : 'ink');

  return <Text {...props} variant={variant} tone={tone} style={[styles.label, style]} />;
}

const styles = StyleSheet.create({
  group: {
    width: '100%',
  },
  radio: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
  },
  indicator: {
    width: 16,
    height: 16,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  dot: {
    width: 8,
    height: 8,
  },
  label: {
    flexShrink: 1,
  },
});
