import { StyleSheet, View, type ViewProps, type ViewStyle } from 'react-native';
import { useTokens } from '@base-ds/tokens/react-native';
import { clampDepth, type Depth, Layer, useLayerDepth } from './Layer.tsx';

export type SurfaceProps = ViewProps & {
  /** Absolute surface depth (`0..4`). Omit to inherit from parent `Layer`. */
  depth?: Depth;
  /** Steps added to the resolved depth. */
  offset?: number;
  edgeColor?: string;
  highlightColor?: string;
  active?: boolean;
  hideBorder?: boolean;
};

/**
 * A painted pane at a depth: sets `backgroundColor` to the surface step for
 * that depth and draws a hairline border edge.
 */
export function Surface({
  depth,
  offset = 0,
  edgeColor,
  highlightColor,
  active = false,
  hideBorder = false,
  style,
  children,
  ...props
}: SurfaceProps) {
  const tokens = useTokens();
  const parentDepth = useLayerDepth();
  const resolvedDepth = clampDepth((depth ?? parentDepth) + offset);
  const surfaceStyle: ViewStyle = {
    backgroundColor: tokens.surfaces[resolvedDepth],
    borderRadius: tokens.radius.md,
    borderWidth: hideBorder ? 0 : active ? tokens.borderWidth.ios : tokens.borderWidth.hairline,
    borderColor: hideBorder
      ? 'transparent'
      : active
        ? (highlightColor ?? tokens.colors.edge)
        : (edgeColor ?? tokens.colors.edge),
  };

  return (
    <Layer depth={resolvedDepth}>
      <View {...props} style={[styles.base, surfaceStyle, style]}>
        {children}
      </View>
    </Layer>
  );
}

const styles = StyleSheet.create({
  base: {
    overflow: 'hidden',
    minHeight: 0,
    minWidth: 0,
  },
});
