import type { ReactNode } from 'react';
import { StyleSheet, View, type ViewProps, type ViewStyle } from 'react-native';
import { useTokens } from '@base-ds/tokens/react-native';
import { createStyledContext } from '../lib/styled-context.tsx';
import { Button, type ButtonProps, type ButtonSize, type ButtonVariant } from './Button.tsx';
import { type Depth, Layer } from './Layer.tsx';
import { Text, type TextProps } from './Text.tsx';

export const TOOLBAR_ORIENTATIONS = ['horizontal', 'vertical'] as const;
export type ToolbarOrientation = (typeof TOOLBAR_ORIENTATIONS)[number];

export type ToolbarStyleContext = {
  size: ButtonSize;
  variant: ButtonVariant;
  orientation: ToolbarOrientation;
};

const [ToolbarProvider, useToolbarStyle] = createStyledContext<ToolbarStyleContext>('Toolbar');

export type ToolbarProps = ViewProps & {
  depth?: Depth;
  orientation?: ToolbarOrientation;
  /** Default size for `ToolbarButton` children. Defaults to `md`. */
  size?: ButtonSize;
  /** Default variant for `ToolbarButton` children. Defaults to `ghost`. */
  variant?: ButtonVariant;
  children?: ReactNode;
};

/**
 * A floating bar of controls. Owns its surface, rim, padding, and shadow, and
 * supplies default `size`, `variant`, and `orientation` to child parts.
 */
export function Toolbar({
  depth = 2,
  orientation = 'horizontal',
  size = 'md',
  variant = 'ghost',
  style,
  children,
  ...props
}: ToolbarProps) {
  const tokens = useTokens();
  const containerStyle: ViewStyle = {
    backgroundColor: tokens.surfaces[depth],
    borderColor: tokens.colors.edge,
    borderWidth: tokens.borderWidth.ios,
    borderRadius: tokens.radius.xl,
    padding: tokens.spacing['1.5'],
    gap: tokens.spacing['1'],
    flexDirection: orientation === 'vertical' ? 'column' : 'row',
    alignItems: orientation === 'vertical' ? 'stretch' : 'center',
    ...tokens.shadows.menu,
  };

  return (
    <ToolbarProvider value={{ size, variant, orientation }}>
      <Layer depth={depth}>
        <View {...props} style={[styles.toolbar, containerStyle, style]}>
          {children}
        </View>
      </Layer>
    </ToolbarProvider>
  );
}

export type ToolbarButtonProps = ButtonProps;

/** A `Button` that inherits the enclosing `Toolbar`'s default `size` and `variant`. */
export function ToolbarButton({ size, variant, ...props }: ToolbarButtonProps) {
  const context = useToolbarStyle();
  return <Button size={size ?? context.size} variant={variant ?? context.variant} {...props} />;
}

export type ToolbarGroupProps = ViewProps & {
  children?: ReactNode;
};

/** Related controls clustered with tighter spacing than the toolbar. */
export function ToolbarGroup({ style, children, ...props }: ToolbarGroupProps) {
  const { orientation } = useToolbarStyle();
  const tokens = useTokens();

  return (
    <View
      role="group"
      {...props}
      style={[
        {
          flexDirection: orientation === 'vertical' ? 'column' : 'row',
          alignItems: orientation === 'vertical' ? 'stretch' : 'center',
          gap: tokens.spacing['0.5'],
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

export type ToolbarDividerProps = ViewProps;

/** A hairline rule between clusters, oriented perpendicular to the toolbar. */
export function ToolbarDivider({ style, ...props }: ToolbarDividerProps) {
  const { orientation } = useToolbarStyle();
  const tokens = useTokens();
  const vertical = orientation === 'vertical';

  const dividerStyle: ViewStyle = {
    backgroundColor: tokens.colors.edgeMuted,
    marginVertical: vertical ? tokens.spacing['0.5'] : tokens.spacing['1'],
    marginHorizontal: vertical ? tokens.spacing['1'] : tokens.spacing['0.5'],
    ...(vertical
      ? { height: tokens.borderWidth.hairline }
      : { width: tokens.borderWidth.hairline }),
  };

  return (
    <View
      accessible={false}
      importantForAccessibility="no"
      {...props}
      style={[styles.divider, dividerStyle, style]}
    />
  );
}

/** Pushes subsequent controls to the far end of the toolbar. */
export function ToolbarSpacer({ style, ...props }: ViewProps) {
  useToolbarStyle();
  return <View {...props} style={[styles.spacer, style]} />;
}

export type ToolbarTextProps = TextProps;

/** Quiet status or selection-count copy inside a `Toolbar`. */
export function ToolbarText({
  variant = 'caption',
  tone = 'ink-muted',
  style,
  ...props
}: ToolbarTextProps) {
  useToolbarStyle();
  const tokens = useTokens();
  return (
    <Text
      {...props}
      variant={variant}
      tone={tone}
      style={[{ paddingHorizontal: tokens.spacing['1.5'] }, style]}
    />
  );
}

const styles = StyleSheet.create({
  toolbar: {
    alignSelf: 'flex-start',
  },
  divider: {
    flexShrink: 0,
    alignSelf: 'stretch',
  },
  spacer: {
    flex: 1,
  },
});
