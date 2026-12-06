import { CircleExclamationPoint } from 'lucide-react-native';
import {
  Children,
  createContext,
  isValidElement,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useId,
  useState,
} from 'react';
import { StyleSheet, View, type ViewProps } from 'react-native';
import { useTokens } from '@base-ds/tokens/react-native';
import { createStyledContext } from '../lib/styled-context.tsx';
import { Icon, type IconProps, type IconSize } from './Icon.tsx';
import { Text, type TextProps } from './Text.tsx';

export type FieldRenderState = {
  invalid: boolean;
  disabled: boolean;
  readOnly: boolean;
  required: boolean;
  hasError: boolean;
};

export type FieldContextValue = FieldRenderState & {
  invalidProp?: boolean;
  registerError: (id: string, active: boolean) => void;
};

const FieldContext = createContext<FieldContextValue | null>(null);

/** Returns the enclosing `Field` state, or `null` when rendered standalone. */
export function useFieldContext(): FieldContextValue | null {
  return useContext(FieldContext);
}

function useRequiredFieldContext(): FieldContextValue {
  const ctx = useContext(FieldContext);
  if (ctx === null) {
    throw new Error('<Field> part must be rendered inside <Field>.');
  }
  return ctx;
}

export type FieldProps = Omit<ViewProps, 'children'> & {
  invalid?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  children?: ReactNode | ((state: FieldRenderState) => ReactNode);
};

/**
 * Generic form-field wrapper that owns `invalid`, `disabled`, `readOnly`, and
 * `required` state for any nested control. `FieldError` registers itself
 * through context so `Field` propagates the `failure` tone to `FieldLabel`
 * and its control. Supports render-prop children for form libraries.
 */
export function Field({
  invalid: invalidProp,
  disabled = false,
  readOnly = false,
  required = false,
  style,
  children,
  ...props
}: FieldProps) {
  const tokens = useTokens();
  const [errorIds, setErrorIds] = useState<string[]>([]);

  const registerError = useCallback((id: string, active: boolean) => {
    setErrorIds((prev) => {
      const exists = prev.includes(id);
      if (active && !exists) return [...prev, id];
      if (!active && exists) return prev.filter((item) => item !== id);
      return prev;
    });
  }, []);

  const hasError = errorIds.length > 0;
  const state: FieldRenderState = {
    invalid: Boolean(invalidProp) || hasError,
    disabled: Boolean(disabled),
    readOnly: Boolean(readOnly),
    required: Boolean(required),
    hasError,
  };

  return (
    <FieldContext value={{ ...state, invalidProp, registerError }}>
      <View {...props} style={[styles.field, { gap: tokens.spacing['1.5'] }, style]}>
        {typeof children === 'function' ? children(state) : children}
      </View>
    </FieldContext>
  );
}

export type FieldLabelProps = TextProps;

export function FieldLabel({
  variant = 'label',
  weight = 'medium',
  tone: toneProp,
  ...props
}: FieldLabelProps) {
  const { invalid, disabled } = useRequiredFieldContext();
  const tone = toneProp ?? (disabled ? 'ink-disabled' : invalid ? 'failure' : 'ink');

  return <Text {...props} variant={variant} weight={weight} tone={tone} />;
}

export type FieldHelperProps = TextProps;

export function FieldHelper({ variant = 'caption', tone: toneProp, ...props }: FieldHelperProps) {
  const { disabled } = useRequiredFieldContext();
  const tone = toneProp ?? (disabled ? 'ink-disabled' : 'ink-subtle');

  return <Text {...props} variant={variant} tone={tone} />;
}

export type FieldErrorItem = { message?: string } | undefined;

export type FieldErrorRenderState = {
  invalid: boolean;
  message?: string;
};

const [FieldErrorProvider, useFieldErrorStyle] = createStyledContext<{ invalid: boolean }>(
  'FieldError'
);

function hasRenderableContent(node: ReactNode): boolean {
  return Children.toArray(node).some((child) => {
    if (typeof child === 'string') return child.trim().length > 0;
    if (typeof child === 'number') return true;
    if (!isValidElement(child) || child.type === FieldErrorIcon) return false;
    const childProps = child.props as { children?: ReactNode };
    if (child.type === FieldErrorText) return hasRenderableContent(childProps.children);
    return childProps.children === undefined || hasRenderableContent(childProps.children);
  });
}

export type FieldErrorProps = Omit<ViewProps, 'children'> & {
  errors?: FieldErrorItem[];
  forceMount?: boolean;
  children?: ReactNode | ((state: FieldErrorRenderState) => ReactNode);
};

export function FieldError({
  errors,
  forceMount = false,
  style,
  children,
  ...props
}: FieldErrorProps) {
  const field = useFieldContext();
  const tokens = useTokens();
  const id = useId();

  const messages = Array.from(
    new Set(
      (errors ?? [])
        .map((item) => item?.message?.trim())
        .filter((msg): msg is string => Boolean(msg))
    )
  );
  const firstMessage = messages[0];

  const renderState: FieldErrorRenderState = {
    invalid: Boolean(field?.invalid ?? (forceMount || messages.length > 0)),
    message: firstMessage,
  };

  const resolvedChildren = typeof children === 'function' ? children(renderState) : children;
  const hasContent =
    messages.length > 0 ||
    (resolvedChildren !== undefined && hasRenderableContent(resolvedChildren));

  const blockedByValidField = field !== null && field.invalidProp === false;
  const active = hasContent && (forceMount || !blockedByValidField);
  const registerError = field?.registerError;

  useEffect(() => {
    if (!registerError) return;
    registerError(id, active && !forceMount);
    return () => registerError(id, false);
  }, [active, forceMount, id, registerError]);

  if (!active) {
    return null;
  }

  return (
    <FieldErrorProvider value={{ invalid: true }}>
      <View
        accessibilityRole="alert"
        accessibilityLiveRegion="polite"
        {...props}
        style={[styles.errorRow, { gap: tokens.spacing['1.5'] }, style]}
      >
        {resolvedChildren ?? (
          <>
            <FieldErrorIcon />
            <FieldErrorText>{messages.join(' • ')}</FieldErrorText>
          </>
        )}
      </View>
    </FieldErrorProvider>
  );
}

export type FieldErrorIconProps = Omit<IconProps, 'as' | 'size'> & {
  as?: IconProps['as'];
  size?: IconSize;
};

export function FieldErrorIcon({
  as = CircleExclamationPoint,
  size = 'sm',
  color,
  ...props
}: FieldErrorIconProps) {
  useFieldErrorStyle();
  const tokens = useTokens();

  return <Icon as={as} size={size} color={color ?? tokens.colors.failureInk} {...props} />;
}

export type FieldErrorTextProps = TextProps;

export function FieldErrorText({
  variant = 'caption',
  tone = 'failure',
  style,
  ...props
}: FieldErrorTextProps) {
  useFieldErrorStyle();

  return <Text {...props} variant={variant} tone={tone} style={[styles.errorText, style]} />;
}

const styles = StyleSheet.create({
  field: {
    width: '100%',
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  errorText: {
    flexShrink: 1,
  },
});
