import {
  type ComponentRef,
  type ReactNode,
  type Ref,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  Animated,
  Keyboard,
  type LayoutChangeEvent,
  type LayoutRectangle,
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
import { Icon, type IconProps, type IconSize } from './Icon.tsx';
import { Text, type TextProps } from './Text.tsx';

type TabsContextValue = {
  value: string | undefined;
  disabled: boolean;
  fullWidth: boolean;
  onSelect: (nextValue: string) => void;
  layouts: Record<string, LayoutRectangle>;
  registerLayout: (tabValue: string, layout: LayoutRectangle) => void;
};

const [TabsProvider, useTabsContext] = createStyledContext<TabsContextValue>('Tabs');

export type TabsTabRenderState = {
  value: string;
  active: boolean;
  disabled: boolean;
  pressed: boolean;
};

const [TabsTabProvider, useTabsTabStyle] = createStyledContext<TabsTabRenderState>('TabsTab');

export type TabsProps = Omit<ViewProps, 'children'> & {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  disabled?: boolean;
  fullWidth?: boolean;
  children?: ReactNode | ((state: { value: string | undefined }) => ReactNode);
};

/**
 * Borderless tab switcher with an animated sliding pill indicator (`TabsList`,
 * `TabsTab`, `TabsTabText`, `TabsTabIcon`) and paired `TabsPanel` regions.
 */
export function Tabs({
  value: valueProp,
  defaultValue,
  onValueChange,
  disabled = false,
  fullWidth = false,
  style,
  children,
  ...props
}: TabsProps) {
  const tokens = useTokens();
  const [uncontrolledValue, setUncontrolledValue] = useState<string | undefined>(defaultValue);
  const [layouts, setLayouts] = useState<Record<string, LayoutRectangle>>({});

  const isControlled = valueProp !== undefined;
  const value = isControlled ? valueProp : uncontrolledValue;

  const onSelect = useCallback(
    (nextValue: string) => {
      if (disabled) return;
      if (!isControlled) {
        setUncontrolledValue(nextValue);
      }
      onValueChange?.(nextValue);
    },
    [disabled, isControlled, onValueChange]
  );

  const registerLayout = useCallback((tabValue: string, layout: LayoutRectangle) => {
    setLayouts((prev) => {
      const existing = prev[tabValue];
      if (
        existing &&
        existing.x === layout.x &&
        existing.y === layout.y &&
        existing.width === layout.width &&
        existing.height === layout.height
      ) {
        return prev;
      }
      return { ...prev, [tabValue]: layout };
    });
  }, []);

  return (
    <TabsProvider
      value={{
        value,
        disabled: Boolean(disabled),
        fullWidth: Boolean(fullWidth),
        onSelect,
        layouts,
        registerLayout,
      }}
    >
      <View {...props} style={[styles.root, { gap: tokens.spacing['3'] }, style]}>
        {typeof children === 'function' ? children({ value }) : children}
      </View>
    </TabsProvider>
  );
}

export type TabsListProps = ViewProps;

/** Horizontal container for `TabsTab` triggers with an animated active pill. */
export function TabsList({ style, children, ...props }: TabsListProps) {
  const { value, fullWidth, layouts } = useTabsContext();
  const tokens = useTokens();
  const activeLayout = value !== undefined ? layouts[value] : undefined;

  const [indicatorX] = useState(() => new Animated.Value(activeLayout?.x ?? 0));
  const [indicatorWidth] = useState(() => new Animated.Value(activeLayout?.width ?? 0));
  const hasAnimatedOnce = useRef(false);

  useEffect(() => {
    if (!activeLayout) return;
    if (!hasAnimatedOnce.current) {
      indicatorX.setValue(activeLayout.x);
      indicatorWidth.setValue(activeLayout.width);
      hasAnimatedOnce.current = true;
      return;
    }

    Animated.parallel([
      Animated.timing(indicatorX, {
        toValue: activeLayout.x,
        duration: tokens.motion.duration.slideIn,
        useNativeDriver: false,
      }),
      Animated.timing(indicatorWidth, {
        toValue: activeLayout.width,
        duration: tokens.motion.duration.slideIn,
        useNativeDriver: false,
      }),
    ]).start();
  }, [activeLayout, indicatorWidth, indicatorX, tokens.motion.duration.slideIn]);

  return (
    <View
      accessibilityRole="tablist"
      {...props}
      style={[
        styles.list,
        {
          minHeight: tokens.sidebar.touchControlSize,
          alignSelf: fullWidth ? 'stretch' : 'flex-start',
        },
        style,
      ]}
    >
      {activeLayout ? (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.indicator,
            {
              height: activeLayout.height,
              top: activeLayout.y,
              left: indicatorX,
              width: indicatorWidth,
              borderRadius: tokens.radius.xl,
              borderWidth: tokens.borderWidth.hairline,
              borderColor: tokens.colors.edgeMuted,
              backgroundColor: tokens.colors.active,
            },
          ]}
        />
      ) : null}
      {children}
    </View>
  );
}

export type TabsTabProps = Omit<PressableProps, 'children' | 'style' | 'onPress'> & {
  ref?: Ref<ComponentRef<typeof Pressable>>;
  value: string;
  children?: ReactNode | ((state: TabsTabRenderState) => ReactNode);
  style?: StyleProp<ViewStyle> | ((state: { pressed: boolean }) => StyleProp<ViewStyle>);
};

/** Selectable tab trigger inside `TabsList` providing `active` state to its parts. */
export function TabsTab({
  ref,
  value,
  disabled: disabledProp,
  accessibilityState,
  onLayout,
  style,
  children,
  ...props
}: TabsTabProps) {
  const tabs = useTabsContext();
  const tokens = useTokens();

  const active = tabs.value === value;
  const disabled = tabs.disabled || Boolean(disabledProp);

  const handlePress = () => {
    if (disabled) return;
    Keyboard.dismiss();
    tabs.onSelect(value);
  };

  const handleLayout = (event: LayoutChangeEvent) => {
    tabs.registerLayout(value, event.nativeEvent.layout);
    onLayout?.(event);
  };

  return (
    <Pressable
      ref={ref}
      accessibilityRole="tab"
      accessibilityState={{
        ...accessibilityState,
        selected: active,
        disabled,
      }}
      disabled={disabled}
      onPress={handlePress}
      onLayout={handleLayout}
      {...props}
      style={(pressState) => {
        const pressed = !disabled && pressState.pressed;
        const tabStyle: ViewStyle = {
          minHeight: tokens.sidebar.touchControlSize,
          paddingHorizontal: tokens.spacing['4'],
          gap: tokens.spacing['1.5'],
          borderRadius: tokens.radius.full,
          backgroundColor: pressed && !active ? tokens.colors.hover : undefined,
          flex: tabs.fullWidth ? 1 : undefined,
          opacity: disabled ? 0.5 : undefined,
        };
        const callerStyle = typeof style === 'function' ? style(pressState) : style;
        return [styles.tab, tabStyle, callerStyle];
      }}
    >
      {(pressState) => {
        const state: TabsTabRenderState = {
          value,
          active,
          disabled,
          pressed: !disabled && pressState.pressed,
        };
        return (
          <TabsTabProvider value={state}>
            {typeof children === 'function' ? children(state) : children}
          </TabsTabProvider>
        );
      }}
    </Pressable>
  );
}

export type TabsTabTextProps = TextProps;

/** Tab label reading active, pressed, and disabled state from `TabsTab`. */
export function TabsTabText({
  variant = 'caption',
  weight = 'medium',
  tone: toneProp,
  ...props
}: TabsTabTextProps) {
  const { active, disabled, pressed } = useTabsTabStyle();
  const tone =
    toneProp ?? (disabled ? 'ink-disabled' : active || pressed ? 'ink' : 'ink-extra-muted');

  return <Text {...props} variant={variant} weight={weight} tone={tone} />;
}

export type TabsTabIconProps = Omit<IconProps, 'size'> & {
  size?: IconSize;
};

/** Tab icon reading active, pressed, and disabled state from `TabsTab`. */
export function TabsTabIcon({ size = 'sm', color, ...props }: TabsTabIconProps) {
  const { active, disabled, pressed } = useTabsTabStyle();
  const tokens = useTokens();

  const resolvedColor =
    color ??
    (disabled
      ? tokens.colors.inkDisabled
      : active || pressed
        ? tokens.colors.ink
        : tokens.colors.inkExtraMuted);

  return <Icon size={size} color={resolvedColor} {...props} />;
}

export type TabsPanelProps = Omit<ViewProps, 'children'> & {
  value: string;
  children?: ReactNode | ((state: { active: boolean; value: string }) => ReactNode);
};

/** Content region paired with a `TabsTab` by matching `value`. */
export function TabsPanel({ value, style, children, ...props }: TabsPanelProps) {
  const tabs = useTabsContext();
  const active = tabs.value === value;

  if (!active) {
    return null;
  }

  return (
    <View {...props} style={[styles.panel, style]}>
      {typeof children === 'function' ? children({ active, value }) : children}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    width: '100%',
  },
  list: {
    position: 'relative',
    flexDirection: 'row',
    alignItems: 'center',
  },
  indicator: {
    position: 'absolute',
    zIndex: 0,
  },
  tab: {
    position: 'relative',
    zIndex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  panel: {
    width: '100%',
  },
});
