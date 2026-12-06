import type { ComponentProps, ReactNode } from 'react';
import { mock } from 'bun:test';

export const rnMockState = {
  pressed: false,
  platformOS: 'ios' as 'ios' | 'android' | 'macos',
};

mock.module('react-native', () => ({
  Platform: {
    get OS() {
      return rnMockState.platformOS;
    },
  },
  Text: ({
    style,
    numberOfLines,
    ...props
  }: ComponentProps<'span'> & { style?: unknown; numberOfLines?: number }) => (
    <span
      data-rn-text=""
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
    accessibilityValue,
  }: {
    children?: ReactNode;
    style?: unknown;
    role?: string;
    accessible?: boolean;
    accessibilityRole?: string;
    accessibilityLabel?: string;
    accessibilityValue?: { now?: number; text?: string };
  }) => (
    <div
      data-rn-view=""
      data-accessible={accessible === undefined ? undefined : String(accessible)}
      data-role={role ?? accessibilityRole}
      aria-label={accessibilityLabel}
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
    accessibilityRole,
    accessibilityState,
  }: {
    children?: ReactNode | ((state: { pressed: boolean }) => ReactNode);
    style?: unknown;
    disabled?: boolean;
    accessibilityRole?: string;
    accessibilityState?: { disabled?: boolean; busy?: boolean };
  }) => {
    const state = { pressed: rnMockState.pressed };
    const resolvedStyle = typeof style === 'function' ? style(state) : style;
    const resolvedChildren = typeof children === 'function' ? children(state) : children;
    return (
      <button
        type="button"
        disabled={disabled}
        data-role={accessibilityRole}
        data-disabled={String(Boolean(accessibilityState?.disabled))}
        data-busy={String(Boolean(accessibilityState?.busy))}
        data-style={JSON.stringify(resolvedStyle)}
      >
        {resolvedChildren}
      </button>
    );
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
  StyleSheet: {
    absoluteFill: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
    create: <T extends Record<string, unknown>>(styles: T) => styles,
  },
  useColorScheme: () => 'dark',
}));

mock.module('react-native-svg', () => ({
  __esModule: true,
  default: ({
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
  ),
  Path: ({ d, fill }: { d?: string; fill?: string }) => <path d={d} fill={fill} />,
}));
