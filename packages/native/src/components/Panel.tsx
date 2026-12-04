import type { ReactNode } from 'react';
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';
import { useTokens } from '@base-ds/tokens/react-native';
import { Scroll } from './Scroll.tsx';
import { Surface, type SurfaceProps } from './Surface.tsx';

export type PanelProps = SurfaceProps;

type SlotProps = {
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
};

export type PanelBodyProps = SlotProps & {
  scroll?: boolean;
  contentContainerStyle?: StyleProp<ViewStyle>;
};

const hasContent = (children: ReactNode) =>
  children !== undefined && children !== null && children !== false;

/**
 * A depth-aware container with optional `PanelHeader`, `PanelToolbar`,
 * flexible `PanelBody` (with optional `scroll`), and `PanelFooter` slots.
 */
export function Panel({ style, ...props }: PanelProps) {
  const tokens = useTokens();
  return <Surface {...props} style={[{ backgroundColor: tokens.colors.panel }, style]} />;
}

function PanelBar({ edge, style, children }: SlotProps & { edge: 'top' | 'bottom' }) {
  const tokens = useTokens();
  if (!hasContent(children)) return null;

  const borderStyle: ViewStyle =
    edge === 'bottom'
      ? {
          borderBottomWidth: tokens.borderWidth.hairline,
          borderBottomColor: tokens.colors.edgeMuted,
        }
      : { borderTopWidth: tokens.borderWidth.hairline, borderTopColor: tokens.colors.edgeMuted };

  return (
    <View style={[styles.bar, { paddingHorizontal: tokens.spacing['2'] }, borderStyle, style]}>
      {children}
    </View>
  );
}

export function PanelHeader(props: SlotProps) {
  return <PanelBar edge="bottom" {...props} />;
}

export function PanelToolbar({ style, children }: SlotProps) {
  const tokens = useTokens();
  if (!hasContent(children)) return null;

  return (
    <View
      style={[
        styles.toolbar,
        {
          padding: tokens.spacing['2'],
          borderBottomWidth: tokens.borderWidth.hairline,
          borderBottomColor: tokens.colors.edgeMuted,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

export function PanelBody({ scroll, style, contentContainerStyle, children }: PanelBodyProps) {
  if (!hasContent(children)) return null;
  if (scroll) {
    return (
      <Scroll style={style} contentContainerStyle={contentContainerStyle}>
        {children}
      </Scroll>
    );
  }

  return <View style={[styles.body, style]}>{children}</View>;
}

export function PanelFooter(props: SlotProps) {
  return <PanelBar edge="top" {...props} />;
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 40,
    flexShrink: 0,
    overflow: 'hidden',
  },
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 0,
    overflow: 'hidden',
  },
  body: {
    flex: 1,
    minHeight: 0,
    minWidth: 0,
    overflow: 'hidden',
  },
});
