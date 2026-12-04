import { StyleSheet, View, type ViewProps, type ViewStyle } from 'react-native';
import { useTokens } from '@base-ds/tokens/react-native';

export const SEPARATOR_ORIENTATIONS = ['horizontal', 'vertical'] as const;
export type SeparatorOrientation = (typeof SEPARATOR_ORIENTATIONS)[number];

export type SeparatorProps = Omit<ViewProps, 'children'> & {
  orientation?: SeparatorOrientation;
  /** When true (default), hides the divider from screen readers. */
  decorative?: boolean;
};

/** A hairline rule separating groups of content. */
export function Separator({
  orientation = 'horizontal',
  decorative = true,
  style,
  ...props
}: SeparatorProps) {
  const tokens = useTokens();
  const separatorStyle: ViewStyle = {
    backgroundColor: tokens.colors.edgeMuted,
    ...(orientation === 'vertical'
      ? { width: tokens.borderWidth.hairline, alignSelf: 'stretch' }
      : { height: tokens.borderWidth.hairline, width: '100%' }),
  };

  return (
    <View
      accessible={!decorative}
      importantForAccessibility={decorative ? 'no' : 'auto'}
      accessibilityRole={decorative ? undefined : 'none'}
      {...props}
      style={[styles.base, separatorStyle, style]}
    />
  );
}

const styles = StyleSheet.create({
  base: {
    flexShrink: 0,
  },
});
