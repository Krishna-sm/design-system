import { type ReactNode, useState } from 'react';
import { StyleSheet, View, type ViewProps, type ViewStyle } from 'react-native';
import { useTokens } from '@base-ds/tokens/react-native';
import { createStyledContext } from '../lib/styled-context.tsx';
import { useFieldContext } from './Field.tsx';
import {
  InputGroupBridgeContext,
  type InputSize,
  type InputVariant,
  resolveInputFrameStyle,
} from './Input.tsx';
import { Text, type TextProps } from './Text.tsx';

export const INPUT_GROUP_ADDON_ALIGNS = ['inline-start', 'inline-end'] as const;
export type InputGroupAddonAlign = (typeof INPUT_GROUP_ADDON_ALIGNS)[number];

export type InputGroupStyleContext = {
  size: InputSize;
  variant: InputVariant;
  focused: boolean;
  invalid: boolean;
  disabled: boolean;
};

const [InputGroupProvider, useInputGroupStyle] =
  createStyledContext<InputGroupStyleContext>('InputGroup');

export type InputGroupProps = Omit<ViewProps, 'children'> & {
  size?: InputSize;
  variant?: InputVariant;
  invalid?: boolean;
  disabled?: boolean;
  children?: ReactNode | ((state: InputGroupStyleContext) => ReactNode);
};

/**
 * Shared input frame for inline addons (`InputGroupAddon`, `InputGroupText`)
 * and action buttons alongside an `Input`.
 */
export function InputGroup({
  size = 'md',
  variant = 'outlined',
  invalid: invalidProp,
  disabled: disabledProp,
  style,
  children,
  ...props
}: InputGroupProps) {
  const tokens = useTokens();
  const field = useFieldContext();
  const [focusedState, setFocusedState] = useState(false);

  const invalid = invalidProp ?? field?.invalid ?? false;
  const disabled = disabledProp ?? field?.disabled ?? false;
  const focused = !disabled && focusedState;

  const state: InputGroupStyleContext = {
    size,
    variant,
    focused,
    invalid,
    disabled,
  };

  const containerStyle: ViewStyle = {
    ...resolveInputFrameStyle(tokens, state),
    gap: size === 'sm' ? tokens.spacing['1.5'] : tokens.spacing['2'],
    paddingHorizontal: tokens.spacing['2'],
  };

  return (
    <InputGroupBridgeContext
      value={{
        size,
        variant,
        invalid,
        disabled,
        setFocused: setFocusedState,
      }}
    >
      <InputGroupProvider value={state}>
        <View role="group" {...props} style={[styles.group, containerStyle, style]}>
          {typeof children === 'function' ? children(state) : children}
        </View>
      </InputGroupProvider>
    </InputGroupBridgeContext>
  );
}

export type InputGroupAddonProps = ViewProps & {
  align?: InputGroupAddonAlign;
};

export function InputGroupAddon({
  align = 'inline-start',
  style,
  children,
  ...props
}: InputGroupAddonProps) {
  const { size } = useInputGroupStyle();
  const tokens = useTokens();

  const addonSpacing: ViewStyle =
    align === 'inline-start'
      ? { paddingRight: tokens.spacing['0.5'] }
      : { paddingLeft: tokens.spacing['0.5'] };

  return (
    <View
      {...props}
      style={[
        styles.addon,
        { gap: size === 'sm' ? tokens.spacing['1'] : tokens.spacing['1.5'] },
        addonSpacing,
        style,
      ]}
    >
      {children}
    </View>
  );
}

export type InputGroupTextProps = TextProps;

export function InputGroupText({
  variant: variantProp,
  tone: toneProp,
  ...props
}: InputGroupTextProps) {
  const { size, disabled, invalid } = useInputGroupStyle();
  const variant = variantProp ?? (size === 'sm' ? 'caption' : 'label');
  const tone = toneProp ?? (disabled ? 'ink-disabled' : invalid ? 'failure' : 'ink-subtle');

  return <Text {...props} variant={variant} tone={tone} />;
}

const styles = StyleSheet.create({
  group: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    minWidth: 0,
    overflow: 'hidden',
  },
  addon: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
});
