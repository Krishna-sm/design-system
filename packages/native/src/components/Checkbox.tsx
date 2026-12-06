import { Check, Minus } from 'lucide-react-native';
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
import { Icon } from './Icon.tsx';
import { Text, type TextProps } from './Text.tsx';

export type CheckboxRenderState = {
  checked: boolean;
  indeterminate: boolean;
  disabled: boolean;
  invalid: boolean;
  pressed: boolean;
};

const [CheckboxProvider, useCheckboxStyle] = createStyledContext<CheckboxRenderState>('Checkbox');

export type CheckboxProps = Omit<PressableProps, 'children' | 'style' | 'onPress'> & {
  ref?: Ref<ComponentRef<typeof Pressable>>;
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  indeterminate?: boolean;
  invalid?: boolean;
  readOnly?: boolean;
  children?: ReactNode | ((state: CheckboxRenderState) => ReactNode);
  style?: StyleProp<ViewStyle> | ((state: { pressed: boolean }) => StyleProp<ViewStyle>);
};

/**
 * Toggleable checkbox control with `CheckboxIndicator` and `CheckboxLabel`.
 * Supports controlled (`checked`/`onCheckedChange`) and uncontrolled
 * (`defaultChecked`) usage, `indeterminate` state, `Field` context
 * inheritance, `ref` forwarding, and render-prop children for RHF/Formik.
 */
export function Checkbox({
  ref,
  checked: checkedProp,
  defaultChecked = false,
  onCheckedChange,
  indeterminate = false,
  disabled: disabledProp,
  invalid: invalidProp,
  readOnly: readOnlyProp,
  hitSlop,
  accessibilityState,
  onBlur,
  style,
  children,
  ...props
}: CheckboxProps) {
  const tokens = useTokens();
  const field = useFieldContext();
  const [uncontrolledChecked, setUncontrolledChecked] = useState(defaultChecked);

  const isControlled = checkedProp !== undefined;
  const checked = isControlled ? checkedProp : uncontrolledChecked;
  const disabled = disabledProp ?? field?.disabled ?? false;
  const invalid = invalidProp ?? field?.invalid ?? false;
  const readOnly = readOnlyProp ?? field?.readOnly ?? false;

  const handlePress = () => {
    if (disabled || readOnly) return;
    Keyboard.dismiss();
    const next = indeterminate ? true : !checked;
    if (!isControlled) {
      setUncontrolledChecked(next);
    }
    onCheckedChange?.(next);
  };

  return (
    <Pressable
      ref={ref}
      accessibilityRole="checkbox"
      accessibilityState={{
        ...accessibilityState,
        checked: indeterminate ? 'mixed' : checked,
        disabled,
      }}
      disabled={disabled}
      hitSlop={hitSlop ?? { top: 6, bottom: 6, left: 4, right: 4 }}
      onPress={handlePress}
      onBlur={onBlur}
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
        const state: CheckboxRenderState = {
          checked,
          indeterminate,
          disabled,
          invalid,
          pressed: !disabled && pressState.pressed,
        };
        return (
          <CheckboxProvider value={state}>
            {typeof children === 'function' ? children(state) : children}
          </CheckboxProvider>
        );
      }}
    </Pressable>
  );
}

export type CheckboxIndicatorProps = ViewProps;

/** Visual 16x16 check/indeterminate box that reads `Checkbox` state from context. */
export function CheckboxIndicator({ style, children, ...props }: CheckboxIndicatorProps) {
  const { checked, indeterminate, invalid } = useCheckboxStyle();
  const tokens = useTokens();
  const active = checked || indeterminate;

  const boxStyle: ViewStyle = {
    borderRadius: tokens.radius.sm,
    borderWidth: tokens.borderWidth.ios,
    backgroundColor: active ? tokens.colors.accent : tokens.surfaces[0],
    borderColor: active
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
      style={[styles.indicator, boxStyle, style]}
    >
      {children ??
        (indeterminate ? (
          <Icon as={Minus} size="xs" strokeWidth={2.5} color={tokens.colors.accentContrast} />
        ) : checked ? (
          <Icon as={Check} size="xs" strokeWidth={2.5} color={tokens.colors.accentContrast} />
        ) : null)}
    </View>
  );
}

export type CheckboxLabelProps = TextProps;

/** Label paired with `CheckboxIndicator`; tints with `failure` or `ink-disabled`. */
export function CheckboxLabel({
  variant = 'label',
  tone: toneProp,
  style,
  ...props
}: CheckboxLabelProps) {
  const { disabled, invalid } = useCheckboxStyle();
  const tone = toneProp ?? (disabled ? 'ink-disabled' : invalid ? 'failure' : 'ink');

  return <Text {...props} variant={variant} tone={tone} style={[styles.label, style]} />;
}

const styles = StyleSheet.create({
  root: {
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
  label: {
    flexShrink: 1,
  },
});
