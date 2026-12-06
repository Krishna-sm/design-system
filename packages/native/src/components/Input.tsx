import {
  type ComponentRef,
  createContext,
  type ReactNode,
  type Ref,
  useCallback,
  useContext,
  useState,
} from 'react';
import {
  type NativeSyntheticEvent,
  StyleSheet,
  type TargetedEvent,
  TextInput,
  type TextInputProps,
  type TextStyle,
  View,
  type ViewProps,
  type ViewStyle,
} from 'react-native';
import { type ResolvedThemeTokens, useTokens } from '@base-ds/tokens/react-native';
import { createStyledContext } from '../lib/styled-context.tsx';
import { useFieldContext } from './Field.tsx';
import { Icon, type IconProps, type IconSize } from './Icon.tsx';

export const INPUT_VARIANTS = ['outlined', 'ghost'] as const;
export type InputVariant = (typeof INPUT_VARIANTS)[number];

export const INPUT_SIZES = ['sm', 'md'] as const;
export type InputSize = (typeof INPUT_SIZES)[number];

export type InputGroupInheritedContext = {
  size: InputSize;
  variant: InputVariant;
  invalid: boolean;
  disabled: boolean;
  setFocused: (focused: boolean) => void;
};

export const InputGroupBridgeContext = createContext<InputGroupInheritedContext | null>(null);

export type InputRenderState = {
  variant: InputVariant;
  size: InputSize;
  focused: boolean;
  invalid: boolean;
  disabled: boolean;
  readOnly: boolean;
};

type TextInputInstance = ComponentRef<typeof TextInput>;

type InputStyleContext = InputRenderState & {
  setFocused: (focused: boolean) => void;
};

const [InputProvider, useInputStyle] = createStyledContext<InputStyleContext>('Input');

const ICON_SIZE_BY_INPUT_SIZE: Record<InputSize, IconSize> = {
  sm: 'xs',
  md: 'sm',
};

/** Shared frame tokens for `Input` and `InputGroup`. */
export function resolveInputFrameStyle(
  tokens: ResolvedThemeTokens,
  {
    variant,
    size,
    focused,
    invalid,
    disabled,
  }: {
    variant: InputVariant;
    size: InputSize;
    focused: boolean;
    invalid: boolean;
    disabled: boolean;
  }
): ViewStyle {
  const minHeight = size === 'sm' ? tokens.sidebar.rowHeight : tokens.sidebar.touchControlSize;

  let backgroundColor = 'transparent';
  let borderColor = 'transparent';

  if (variant === 'outlined') {
    backgroundColor = focused ? tokens.colors.inputFocus : tokens.colors.input;
    borderColor = invalid
      ? tokens.colors.failure
      : focused
        ? tokens.colors.edge
        : tokens.colors.edgeMuted;
  } else if (invalid) {
    borderColor = tokens.colors.failure;
  }

  return {
    minHeight,
    backgroundColor,
    borderColor,
    borderWidth: tokens.borderWidth.ios,
    borderRadius: tokens.radius.md,
    opacity: disabled ? 0.5 : undefined,
  };
}

export type InputProps = Omit<ViewProps, 'children'> & {
  variant?: InputVariant;
  size?: InputSize;
  invalid?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  children?: ReactNode | ((state: InputRenderState) => ReactNode);
};

/**
 * Framed text-input container for `InputField` and optional `InputIcon`.
 * Reads `invalid`, `disabled`, and `readOnly` from an enclosing `Field`, and
 * inherits `size` / `variant` when nested inside `InputGroup`.
 */
export function Input({
  variant: variantProp,
  size: sizeProp,
  invalid: invalidProp,
  disabled: disabledProp,
  readOnly: readOnlyProp,
  style,
  children,
  ...props
}: InputProps) {
  const tokens = useTokens();
  const field = useFieldContext();
  const group = useContext(InputGroupBridgeContext);
  const [focusedState, setFocusedState] = useState(false);

  const grouped = group !== null;
  const variant: InputVariant = variantProp ?? (grouped ? 'ghost' : 'outlined');
  const size: InputSize = sizeProp ?? group?.size ?? 'md';
  const invalid = invalidProp ?? group?.invalid ?? field?.invalid ?? false;
  const disabled = disabledProp ?? group?.disabled ?? field?.disabled ?? false;
  const readOnly = readOnlyProp ?? field?.readOnly ?? false;
  const focused = !disabled && focusedState;

  const setGroupFocused = group?.setFocused;
  const setFocused = useCallback(
    (next: boolean) => {
      setFocusedState(next);
      setGroupFocused?.(next);
    },
    [setGroupFocused]
  );

  const state: InputRenderState = {
    variant,
    size,
    focused,
    invalid,
    disabled,
    readOnly,
  };

  const gap = size === 'sm' ? tokens.spacing['1.5'] : tokens.spacing['2'];
  const containerStyle: ViewStyle = grouped
    ? {
        flex: 1,
        minHeight: size === 'sm' ? tokens.sidebar.rowHeight : tokens.sidebar.touchControlSize,
        gap,
      }
    : {
        ...resolveInputFrameStyle(tokens, state),
        paddingHorizontal: size === 'sm' ? tokens.spacing['2'] : tokens.spacing['3'],
        gap,
      };

  return (
    <InputProvider value={{ ...state, setFocused }}>
      <View {...props} style={[styles.container, containerStyle, style]}>
        {typeof children === 'function' ? children(state) : children}
      </View>
    </InputProvider>
  );
}

export type InputFieldProps = TextInputProps & {
  ref?: Ref<TextInputInstance>;
};

export function InputField({
  ref,
  autoCapitalize = 'none',
  editable,
  multiline,
  placeholderTextColor,
  selectionColor,
  onFocus,
  onBlur,
  accessibilityState,
  style,
  ...props
}: InputFieldProps) {
  const { size, disabled, readOnly, setFocused } = useInputStyle();
  const tokens = useTokens();

  const typeScale = size === 'sm' ? tokens.typography.size.xs : tokens.typography.size.base;
  const isEditable = editable ?? (!disabled && !readOnly);

  const textStyle: TextStyle = {
    fontSize: typeScale.fontSize,
    lineHeight: multiline ? typeScale.lineHeight : undefined,
    fontFamily: tokens.typography.fontFamily.sans,
    color: disabled ? tokens.colors.inkDisabled : tokens.colors.ink,
    paddingVertical: multiline ? tokens.spacing['2'] : tokens.spacing['1'],
    minHeight: multiline ? 80 : undefined,
    textAlignVertical: multiline ? 'top' : 'center',
  };

  const handleFocus = (event: NativeSyntheticEvent<TargetedEvent>) => {
    setFocused(true);
    onFocus?.(event);
  };

  const handleBlur = (event: NativeSyntheticEvent<TargetedEvent>) => {
    setFocused(false);
    onBlur?.(event);
  };

  return (
    <TextInput
      ref={ref}
      autoCapitalize={autoCapitalize}
      editable={isEditable}
      multiline={multiline}
      placeholderTextColor={placeholderTextColor ?? tokens.colors.inkPlaceholder}
      selectionColor={selectionColor ?? tokens.colors.accent}
      accessibilityState={{
        ...accessibilityState,
        disabled: !isEditable && disabled,
      }}
      onFocus={handleFocus}
      onBlur={handleBlur}
      {...props}
      style={[styles.field, textStyle, style]}
    />
  );
}

export type InputIconProps = Omit<IconProps, 'size'> & {
  size?: IconSize;
};

export function InputIcon({ size: sizeProp, color, ...props }: InputIconProps) {
  const { size, focused, invalid, disabled } = useInputStyle();
  const tokens = useTokens();

  const resolvedColor =
    color ??
    (invalid
      ? tokens.colors.failureInk
      : disabled
        ? tokens.colors.inkDisabled
        : focused
          ? tokens.colors.ink
          : tokens.colors.inkSubtle);

  return <Icon size={sizeProp ?? ICON_SIZE_BY_INPUT_SIZE[size]} color={resolvedColor} {...props} />;
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    minWidth: 0,
  },
  field: {
    flex: 1,
    minWidth: 0,
    alignSelf: 'stretch',
  },
});
