import type { ComponentProps, ReactNode } from 'react';
import { mock } from 'bun:test';
import { renderToStaticMarkup } from 'react-dom/server';

export const rnMockState = {
  pressed: false,
  platformOS: 'ios' as 'ios' | 'android' | 'macos',
  reducedMotion: false,
  pressHandlers: [] as Array<{ label?: string; onPress?: (event: unknown) => void }>,
  lastModalOnRequestClose: undefined as (() => void) | undefined,
};

export function resetRnMockHandlers() {
  rnMockState.pressHandlers = [];
  rnMockState.lastModalOnRequestClose = undefined;
}

mock.module('react-native', () => ({
  Platform: {
    get OS() {
      return rnMockState.platformOS;
    },
  },
  Text: ({
    style,
    numberOfLines,
    accessibilityRole,
    ...props
  }: ComponentProps<'span'> & {
    style?: unknown;
    numberOfLines?: number;
    accessibilityRole?: string;
  }) => (
    <span
      data-rn-text=""
      data-role={accessibilityRole}
      data-number-of-lines={numberOfLines}
      data-style={JSON.stringify(style)}
      {...props}
    />
  ),
  View: ({
    children,
    style,
    role,
    accessible,
    accessibilityRole,
    accessibilityLabel,
    accessibilityLiveRegion,
    accessibilityValue,
    accessibilityViewIsModal,
  }: {
    children?: ReactNode;
    style?: unknown;
    role?: string;
    accessible?: boolean;
    accessibilityRole?: string;
    accessibilityLabel?: string;
    accessibilityLiveRegion?: 'polite' | 'assertive' | 'off';
    accessibilityValue?: { now?: number; text?: string };
    accessibilityViewIsModal?: boolean;
  }) => (
    <div
      data-rn-view=""
      data-accessible={accessible === undefined ? undefined : String(accessible)}
      data-role={role ?? accessibilityRole}
      data-modal-view={
        accessibilityViewIsModal === undefined ? undefined : String(accessibilityViewIsModal)
      }
      aria-label={accessibilityLabel}
      aria-live={accessibilityLiveRegion}
      data-value-now={accessibilityValue?.now}
      data-value-text={accessibilityValue?.text}
      data-style={JSON.stringify(style)}
    >
      {children}
    </div>
  ),
  Pressable: ({
    children,
    style,
    disabled,
    onPress,
    accessibilityRole,
    accessibilityLabel,
    accessibilityState,
  }: {
    children?: ReactNode | ((state: { pressed: boolean }) => ReactNode);
    style?: unknown;
    disabled?: boolean;
    onPress?: (event: unknown) => void;
    accessibilityRole?: string;
    accessibilityLabel?: string;
    accessibilityState?: {
      disabled?: boolean;
      busy?: boolean;
      checked?: boolean | 'mixed';
      selected?: boolean;
      expanded?: boolean;
    };
  }) => {
    rnMockState.pressHandlers.push({
      label: accessibilityLabel,
      onPress: disabled ? undefined : onPress,
    });
    const state = { pressed: rnMockState.pressed };
    const resolvedStyle = typeof style === 'function' ? style(state) : style;
    const resolvedChildren = typeof children === 'function' ? children(state) : children;
    return (
      <button
        type="button"
        disabled={disabled}
        aria-label={accessibilityLabel}
        data-role={accessibilityRole}
        data-disabled={String(Boolean(accessibilityState?.disabled))}
        data-busy={String(Boolean(accessibilityState?.busy))}
        data-checked={
          accessibilityState?.checked === undefined ? undefined : String(accessibilityState.checked)
        }
        data-selected={
          accessibilityState?.selected === undefined
            ? undefined
            : String(accessibilityState.selected)
        }
        data-expanded={
          accessibilityState?.expanded === undefined
            ? undefined
            : String(accessibilityState.expanded)
        }
        data-style={JSON.stringify(resolvedStyle)}
      >
        {resolvedChildren}
      </button>
    );
  },
  TextInput: ({
    value,
    defaultValue,
    placeholder,
    placeholderTextColor,
    editable,
    autoCapitalize,
    multiline,
    keyboardType,
    accessibilityLabel,
    accessibilityHint,
    accessibilityState,
    style,
  }: {
    value?: string;
    defaultValue?: string;
    placeholder?: string;
    placeholderTextColor?: string;
    editable?: boolean;
    autoCapitalize?: string;
    multiline?: boolean;
    keyboardType?: string;
    accessibilityLabel?: string;
    accessibilityHint?: string;
    accessibilityState?: { disabled?: boolean };
    style?: unknown;
  }) => (
    <input
      data-rn-text-input=""
      value={value}
      defaultValue={defaultValue}
      placeholder={placeholder}
      data-placeholder-color={placeholderTextColor}
      data-editable={String(editable)}
      data-auto-capitalize={autoCapitalize}
      data-multiline={multiline ? 'true' : undefined}
      data-keyboard-type={keyboardType}
      aria-label={accessibilityLabel}
      data-hint={accessibilityHint}
      data-disabled={String(Boolean(accessibilityState?.disabled))}
      data-style={JSON.stringify(style)}
      readOnly
    />
  ),
  Keyboard: {
    dismiss: () => {},
  },
  LogBox: {
    ignoreLogs: () => {},
  },
  Animated: {
    Value: class MockAnimatedValue {
      value: number;
      constructor(v: number) {
        this.value = v;
      }
      setValue(v: number) {
        this.value = v;
      }
      interpolate({ outputRange }: { inputRange: number[]; outputRange: number[] }) {
        return outputRange[this.value ? 1 : 0];
      }
    },
    timing: () => ({ start: () => {} }),
    parallel: () => ({ start: () => {} }),
    View: ({ children, style }: { children?: ReactNode; style?: unknown }) => (
      <div data-rn-animated-view="" data-style={JSON.stringify(style)}>
        {children}
      </div>
    ),
  },
  ScrollView: ({
    children,
    style,
    contentContainerStyle,
    showsVerticalScrollIndicator,
  }: {
    children?: ReactNode;
    style?: unknown;
    contentContainerStyle?: unknown;
    showsVerticalScrollIndicator?: boolean;
  }) => (
    <div
      data-rn-scroll=""
      data-indicator={String(showsVerticalScrollIndicator)}
      data-style={JSON.stringify(style)}
      data-content-style={JSON.stringify(contentContainerStyle)}
    >
      {children}
    </div>
  ),
  Image: ({
    source,
    style,
    accessible,
  }: {
    source?: { uri?: string };
    style?: unknown;
    accessible?: boolean;
  }) => (
    <img
      data-rn-image=""
      data-accessible={accessible === undefined ? undefined : String(accessible)}
      src={source?.uri}
      data-style={JSON.stringify(style)}
      alt=""
    />
  ),
  ActivityIndicator: ({ size, color }: { size?: string | number; color?: string }) => (
    <span data-spinner="" data-size={String(size)} data-color={color} />
  ),
  Modal: ({
    children,
    visible,
    transparent,
    onRequestClose,
  }: {
    children?: ReactNode;
    visible?: boolean;
    transparent?: boolean;
    onRequestClose?: () => void;
  }) => {
    rnMockState.lastModalOnRequestClose = onRequestClose;
    return (
      <div
        data-rn-modal=""
        data-visible={String(Boolean(visible))}
        data-transparent={String(Boolean(transparent))}
      >
        {visible ? children : null}
      </div>
    );
  },
  KeyboardAvoidingView: ({
    children,
    behavior,
    style,
  }: {
    children?: ReactNode;
    behavior?: string;
    style?: unknown;
  }) => (
    <div data-rn-keyboard-avoiding="" data-behavior={behavior} data-style={JSON.stringify(style)}>
      {children}
    </div>
  ),
  StyleSheet: {
    absoluteFill: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
    create: <T extends Record<string, unknown>>(styles: T) => styles,
  },
  useColorScheme: () => 'dark',
}));

mock.module('react-native-svg', () => {
  const Svg = ({
    width,
    height,
    children,
  }: {
    width?: number;
    height?: number;
    children?: ReactNode;
  }) => (
    <svg data-svg="" width={width} height={height}>
      {children}
    </svg>
  );
  return {
    __esModule: true,
    default: Svg,
    Svg,
    G: ({ children }: { children?: ReactNode }) => <g>{children}</g>,
    Path: ({ d, fill }: { d?: string; fill?: string }) => <path d={d} fill={fill} />,
    Circle: ({ cx, cy, r, fill }: { cx?: number; cy?: number; r?: number; fill?: string }) => (
      <circle cx={cx} cy={cy} r={r} fill={fill} />
    ),
    Rect: ({ width, height, fill }: { width?: number; height?: number; fill?: string }) => (
      <rect width={width} height={height} fill={fill} />
    ),
    Line: () => <line />,
    Polygon: () => <polygon />,
    Polyline: () => <polyline />,
  };
});

mock.module('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: 34, left: 0 }),
  SafeAreaProvider: ({ children }: { children?: ReactNode }) => (
    <div data-safe-area="">{children}</div>
  ),
}));

mock.module('@gorhom/bottom-sheet', () => ({
  BottomSheetModalProvider: ({ children }: { children?: ReactNode }) => (
    <div data-bottom-sheet-provider="">{children}</div>
  ),
  BottomSheetModal: ({
    children,
    backgroundStyle,
  }: {
    children?: ReactNode;
    backgroundStyle?: unknown;
  }) => (
    <div
      data-bottom-sheet-modal=""
      data-style={JSON.stringify(backgroundStyle)}
      // BottomSheetModal portals outside parent React contexts in @gorhom/bottom-sheet;
      // rendering in an isolated root verifies SelectContent bridges required providers.
      dangerouslySetInnerHTML={{ __html: renderToStaticMarkup(<>{children}</>) }}
    />
  ),
  BottomSheetScrollView: ({
    children,
    contentContainerStyle,
  }: {
    children?: ReactNode;
    contentContainerStyle?: unknown;
  }) => (
    <div data-bottom-sheet-scroll="" data-style={JSON.stringify(contentContainerStyle)}>
      {children}
    </div>
  ),
  BottomSheetBackdrop: () => <div data-bottom-sheet-backdrop="" />,
}));

mock.module('expo-blur', () => ({
  BlurView: ({
    tint,
    intensity,
    blurMethod,
    style,
    children,
  }: {
    tint?: string;
    intensity?: number;
    blurMethod?: string;
    style?: unknown;
    children?: ReactNode;
  }) => (
    <div
      data-expo-blur=""
      data-tint={tint}
      data-intensity={intensity}
      data-blur-method={blurMethod}
      data-style={JSON.stringify(style)}
    >
      {children}
    </div>
  ),
}));

mock.module('react-native-reanimated', () => ({
  __esModule: true,
  default: {
    View: ({ children, style }: { children?: ReactNode; style?: unknown }) => (
      <div data-reanimated-view="" data-style={JSON.stringify(style)}>
        {children}
      </div>
    ),
  },
  Easing: {
    bezier: () => () => 0,
  },
  useReducedMotion: () => rnMockState.reducedMotion,
  useSharedValue: (initial: number) => ({ value: initial }),
  useAnimatedStyle: (updater: () => unknown) => updater(),
  withTiming: (toValue: number) => toValue,
}));
