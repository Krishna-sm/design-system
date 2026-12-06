import {
  BottomSheetBackdrop,
  type BottomSheetBackdropProps,
  BottomSheetModal,
  BottomSheetScrollView,
} from '@gorhom/bottom-sheet';
import { Check, ChevronDown } from 'lucide-react-native';
import {
  Children,
  type ComponentRef,
  isValidElement,
  type ReactNode,
  type Ref,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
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
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ThemeProvider, useTokens } from '@base-ds/tokens/react-native';
import { createStyledContext } from '../lib/styled-context.tsx';
import { useFieldContext } from './Field.tsx';
import { Icon, type IconProps, type IconSize } from './Icon.tsx';
import { Text, type TextProps } from './Text.tsx';

export type SelectRenderState<T = string> = {
  value: T | undefined;
  label: string | undefined;
  open: boolean;
  disabled: boolean;
  invalid: boolean;
};

type SelectContextValue<T = unknown> = SelectRenderState<T> & {
  onSelect: (nextValue: T, nextLabel?: string) => void;
  setOpen: (nextOpen: boolean) => void;
};

const [SelectProvider, useSelectContext] =
  createStyledContext<SelectContextValue<unknown>>('Select');

export type SelectItemRenderState<T = unknown> = {
  value: T;
  selected: boolean;
  disabled: boolean;
  pressed: boolean;
};

const [SelectItemProvider, useSelectItemStyle] =
  createStyledContext<SelectItemRenderState<unknown>>('SelectItem');

function extractText(node: ReactNode): string | undefined {
  const parts: string[] = [];
  for (const child of Children.toArray(node)) {
    if (typeof child === 'string' || typeof child === 'number') {
      parts.push(String(child));
    } else if (isValidElement(child)) {
      const inner = extractText((child.props as { children?: ReactNode }).children);
      if (inner) parts.push(inner);
    }
  }
  const joined = parts.join('').trim();
  return joined.length > 0 ? joined : undefined;
}

export type SelectProps<T = string> = {
  value?: T;
  defaultValue?: T;
  onValueChange?: (value: T) => void;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  disabled?: boolean;
  invalid?: boolean;
  readOnly?: boolean;
  /** Formats non-string values before items mount in the bottom sheet. */
  formatValue?: (value: T) => string;
  children?: ReactNode | ((state: SelectRenderState<T>) => ReactNode);
};

/**
 * Single-value selector backed by `@gorhom/bottom-sheet` (`BottomSheetModal`).
 * Requires `BottomSheetModalProvider` at the app/screen root.
 */
export function Select<T = string>({
  value: valueProp,
  defaultValue,
  onValueChange,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  disabled: disabledProp,
  invalid: invalidProp,
  readOnly: readOnlyProp,
  formatValue,
  children,
}: SelectProps<T>) {
  const field = useFieldContext();
  const [uncontrolledValue, setUncontrolledValue] = useState<T | undefined>(defaultValue);
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const [pickedLabel, setPickedLabel] = useState<{ value: T; label: string } | null>(null);

  const isValueControlled = valueProp !== undefined;
  const value = isValueControlled ? valueProp : uncontrolledValue;
  const isOpenControlled = openProp !== undefined;
  const open = isOpenControlled ? openProp : uncontrolledOpen;

  const disabled = disabledProp ?? field?.disabled ?? false;
  const invalid = invalidProp ?? field?.invalid ?? false;
  const readOnly = readOnlyProp ?? field?.readOnly ?? false;

  const setOpen = useCallback(
    (nextOpen: boolean) => {
      if (nextOpen && (disabled || readOnly)) return;
      if (!isOpenControlled) setUncontrolledOpen(nextOpen);
      onOpenChange?.(nextOpen);
    },
    [disabled, readOnly, isOpenControlled, onOpenChange]
  );

  const onSelect = useCallback(
    (nextValue: T, nextLabel?: string) => {
      if (disabled || readOnly) return;
      setPickedLabel(nextLabel !== undefined ? { value: nextValue, label: nextLabel } : null);
      if (!isValueControlled) setUncontrolledValue(nextValue);
      onValueChange?.(nextValue);
      setOpen(false);
    },
    [disabled, readOnly, isValueControlled, onValueChange, setOpen]
  );

  const resolvedLabel =
    value === undefined
      ? undefined
      : ((pickedLabel?.value === value ? pickedLabel.label : undefined) ??
        formatValue?.(value) ??
        (typeof value === 'string' || typeof value === 'number' ? String(value) : undefined));

  const state: SelectRenderState<T> = {
    value,
    label: resolvedLabel,
    open,
    disabled,
    invalid,
  };

  return (
    <SelectProvider
      value={{
        ...(state as SelectRenderState<unknown>),
        onSelect: onSelect as SelectContextValue<unknown>['onSelect'],
        setOpen,
      }}
    >
      {typeof children === 'function' ? children(state) : children}
    </SelectProvider>
  );
}

export type SelectTriggerProps = Omit<PressableProps, 'children' | 'style' | 'onPress'> & {
  ref?: Ref<ComponentRef<typeof Pressable>>;
  children?: ReactNode | ((state: SelectRenderState<unknown>) => ReactNode);
  style?: StyleProp<ViewStyle> | ((state: { pressed: boolean }) => StyleProp<ViewStyle>);
};

export function SelectTrigger({
  ref,
  accessibilityState,
  style,
  children,
  ...props
}: SelectTriggerProps) {
  const select = useSelectContext();
  const tokens = useTokens();

  const handlePress = () => {
    if (select.disabled) return;
    Keyboard.dismiss();
    select.setOpen(!select.open);
  };

  return (
    <Pressable
      ref={ref}
      accessibilityRole="button"
      accessibilityState={{
        ...accessibilityState,
        expanded: select.open,
        disabled: select.disabled,
      }}
      disabled={select.disabled}
      onPress={handlePress}
      {...props}
      style={(pressState) => {
        const pressed = !select.disabled && pressState.pressed;
        const triggerStyle: ViewStyle = {
          minHeight: tokens.sidebar.touchControlSize,
          paddingHorizontal: tokens.spacing['3'],
          gap: tokens.spacing['2'],
          borderRadius: tokens.radius.md,
          borderWidth: tokens.borderWidth.ios,
          borderColor: select.invalid
            ? tokens.colors.failure
            : select.open || pressed
              ? tokens.colors.edge
              : tokens.colors.edgeMuted,
          backgroundColor: select.open || pressed ? tokens.colors.hover : tokens.colors.input,
          opacity: select.disabled ? 0.5 : undefined,
        };
        const callerStyle = typeof style === 'function' ? style(pressState) : style;
        return [styles.trigger, triggerStyle, callerStyle];
      }}
    >
      {typeof children === 'function' ? children(select) : children}
    </Pressable>
  );
}

export type SelectValueProps<T = string> = Omit<TextProps, 'children'> & {
  placeholder?: string;
  children?: (state: { value: T | undefined; label: string | undefined }) => ReactNode;
};

export function SelectValue<T = string>({
  placeholder = 'Select…',
  variant = 'label',
  tone: toneProp,
  style,
  children,
  ...props
}: SelectValueProps<T>) {
  const { value, label, disabled } = useSelectContext();
  const hasValue = value !== undefined && value !== null && label !== '';

  const content = children
    ? children({ value: value as T | undefined, label })
    : hasValue
      ? (label ?? String(value))
      : placeholder;

  if (children && typeof content !== 'string' && typeof content !== 'number') {
    return <>{content}</>;
  }

  const tone =
    toneProp ?? (disabled ? 'ink-disabled' : children || hasValue ? 'ink' : 'ink-placeholder');

  return (
    <Text
      numberOfLines={1}
      {...props}
      variant={variant}
      tone={tone}
      style={[styles.valueText, style]}
    >
      {content}
    </Text>
  );
}

export type SelectIconProps = Omit<IconProps, 'as' | 'size'> & {
  as?: IconProps['as'];
  size?: IconSize;
};

export function SelectIcon({ as = ChevronDown, size = 'xs', color, ...props }: SelectIconProps) {
  const { disabled } = useSelectContext();
  const tokens = useTokens();

  return (
    <Icon
      as={as}
      size={size}
      color={color ?? (disabled ? tokens.colors.inkDisabled : tokens.colors.inkExtraMuted)}
      {...props}
    />
  );
}

export type SelectContentProps = Omit<ViewProps, 'children'> & {
  snapPoints?: (string | number)[];
  children?: ReactNode;
};

export function SelectContent({ snapPoints, style, children, ...props }: SelectContentProps) {
  const select = useSelectContext();
  const tokens = useTokens();
  const insets = useSafeAreaInsets();
  const sheetRef = useRef<BottomSheetModal>(null);
  const wasOpen = useRef(false);

  useEffect(() => {
    const modal = sheetRef.current;
    if (!modal) return;
    if (select.open) {
      wasOpen.current = true;
      modal.present();
    } else if (wasOpen.current) {
      wasOpen.current = false;
      modal.dismiss();
    }
  }, [select.open]);

  const renderBackdrop = useCallback(
    (backdropProps: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop
        {...backdropProps}
        appearsOnIndex={0}
        disappearsOnIndex={-1}
        pressBehavior="close"
      />
    ),
    []
  );

  return (
    <BottomSheetModal
      ref={sheetRef}
      snapPoints={snapPoints}
      enableDynamicSizing={!snapPoints}
      enablePanDownToClose
      keyboardBehavior="interactive"
      keyboardBlurBehavior="restore"
      onDismiss={() => {
        wasOpen.current = false;
        if (select.open) select.setOpen(false);
      }}
      backdropComponent={renderBackdrop}
      backgroundStyle={{
        backgroundColor: tokens.colors.menu,
        borderColor: tokens.colors.edge,
        borderWidth: tokens.borderWidth.hairline,
        borderTopLeftRadius: tokens.radius.xl,
        borderTopRightRadius: tokens.radius.xl,
      }}
      handleIndicatorStyle={{
        backgroundColor: tokens.colors.edge,
        width: 36,
      }}
    >
      {/* Bridge ThemeProvider and SelectProvider across BottomSheetModal's portal boundary. */}
      <ThemeProvider theme={tokens.theme}>
        <SelectProvider value={select}>
          <BottomSheetScrollView
            {...props}
            contentContainerStyle={[
              styles.sheetContent,
              {
                paddingHorizontal: tokens.spacing['2'],
                paddingTop: tokens.spacing['1'],
                paddingBottom: Math.max(insets.bottom, tokens.spacing['4']),
                gap: tokens.spacing['0.5'],
              },
              style,
            ]}
          >
            {children}
          </BottomSheetScrollView>
        </SelectProvider>
      </ThemeProvider>
    </BottomSheetModal>
  );
}

export type SelectItemProps<T = string> = Omit<PressableProps, 'children' | 'style' | 'onPress'> & {
  value: T;
  label?: string;
  children?: ReactNode | ((state: SelectItemRenderState<T>) => ReactNode);
  style?: StyleProp<ViewStyle> | ((state: { pressed: boolean }) => StyleProp<ViewStyle>);
};

export function SelectItem<T = string>({
  value,
  label: labelProp,
  disabled = false,
  accessibilityState,
  style,
  children,
  ...props
}: SelectItemProps<T>) {
  const select = useSelectContext();
  const tokens = useTokens();
  const selected = select.value === value;

  const handlePress = () => {
    if (disabled) return;
    const label =
      labelProp ??
      (typeof children === 'function' ? undefined : extractText(children)) ??
      String(value);
    select.onSelect(value, label);
  };

  return (
    <Pressable
      accessibilityRole="menuitem"
      accessibilityState={{
        ...accessibilityState,
        selected,
        disabled: Boolean(disabled),
      }}
      disabled={disabled}
      onPress={handlePress}
      {...props}
      style={(pressState) => {
        const pressed = !disabled && pressState.pressed;
        const itemStyle: ViewStyle = {
          minHeight: tokens.sidebar.touchControlSize,
          paddingHorizontal: tokens.spacing['3'],
          paddingVertical: tokens.spacing['2'],
          borderRadius: tokens.radius.lg,
          gap: tokens.spacing['2'],
          backgroundColor: selected
            ? pressed
              ? tokens.colors.listSelectedHighlighted
              : tokens.colors.listSelected
            : pressed
              ? tokens.colors.hover
              : 'transparent',
          opacity: disabled ? 0.5 : undefined,
        };
        const callerStyle = typeof style === 'function' ? style(pressState) : style;
        return [styles.item, itemStyle, callerStyle];
      }}
    >
      {(pressState) => {
        const state: SelectItemRenderState<T> = {
          value,
          selected,
          disabled: Boolean(disabled),
          pressed: !disabled && pressState.pressed,
        };
        return (
          <SelectItemProvider value={state as SelectItemRenderState<unknown>}>
            {typeof children === 'function' ? (
              children(state)
            ) : (
              <>
                <View style={styles.itemBody}>{children}</View>
                {selected ? <Icon as={Check} size="sm" color={tokens.colors.accent} /> : null}
              </>
            )}
          </SelectItemProvider>
        );
      }}
    </Pressable>
  );
}

export type SelectItemTextProps = TextProps;

export function SelectItemText({
  variant = 'label',
  weight,
  tone: toneProp,
  style,
  ...props
}: SelectItemTextProps) {
  const { selected, disabled } = useSelectItemStyle();
  const tone = toneProp ?? (disabled ? 'ink-disabled' : 'ink');

  return (
    <Text
      numberOfLines={1}
      {...props}
      variant={variant}
      weight={weight ?? (selected ? 'semibold' : 'regular')}
      tone={tone}
      style={[styles.itemText, style]}
    />
  );
}

const styles = StyleSheet.create({
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
  },
  valueText: {
    flex: 1,
    minWidth: 0,
  },
  sheetContent: {
    width: '100%',
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
  },
  itemBody: {
    flex: 1,
    minWidth: 0,
  },
  itemText: {
    flexShrink: 1,
  },
});
