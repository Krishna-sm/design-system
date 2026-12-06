import type { Meta, StoryObj } from '@storybook/react-native';
import { StyleSheet, View } from 'react-native';
import { Icon, Icons } from '@base-ds/native/components/Icons';
import { Text, type TextTone } from '@base-ds/native/components/Text';
import { useTokens } from '@base-ds/tokens/react-native';

const NUMERIC_SIZES = [12, 14, 16, 20] as const;
const TONE_SAMPLES: readonly TextTone[] = [
  'ink',
  'ink-muted',
  'ink-subtle',
  'accent',
  'success',
  'warning',
  'failure',
  'blue',
  'violet',
];

const NOTES = `
# Icon

Wraps \`@base-ds/native/components/Icons\` (\`<Icons.* />\`) with numeric dp sizing and theme-aware ink or explicit part colors.

- **\`as\`:** Registry icon component (e.g. \`Icons.Trash\`, \`Icons.Check\`, \`Icons.Search\`)
- **\`size\`:** Numeric dp value (default \`16\`, e.g. \`12\`, \`14\`, \`16\`, \`20\`)
- **\`color\` / \`tone\`:** explicit color string (for part overrides) or semantic/hue \`tone\`
`;

/**
 * Lucide icon wrapper for React Native. Standardizes numeric icon sizing
 * (default 16dp) and defaults to theme-aware `ink` unless a `tone` or explicit `color` is passed.
 */
const meta = {
  title: 'Foundations/Icon',
  component: Icon,
  args: {
    as: Icons.Search,
    size: 16,
    tone: 'ink',
    strokeWidth: 2,
  },
  argTypes: {
    size: { control: 'select', options: [...NUMERIC_SIZES, 24, 27] },
    tone: { control: 'select', options: [...TONE_SAMPLES] },
    strokeWidth: {
      control: 'select',
      options: [1.5, 2, 2.5],
    },
  },
  parameters: {
    notes: NOTES,
  },
} satisfies Meta<typeof Icon>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Sizes: Story = {
  render: () => {
    const tokens = useTokens();
    return (
      <View style={{ gap: tokens.spacing['3'] }}>
        {NUMERIC_SIZES.map((size) => (
          <View key={size} style={[styles.row, { gap: tokens.spacing['3'] }]}>
            <Text variant="mono" tone="ink-subtle" style={styles.labelCell}>
              {size}dp
            </Text>
            <Icons.Plus size={size} />
            <Icons.Search size={size} tone="ink-muted" />
            <Icons.Trash size={size} tone="failure" />
          </View>
        ))}
        <View style={[styles.row, { gap: tokens.spacing['3'] }]}>
          <Text variant="mono" tone="ink-subtle" style={styles.labelCell}>
            27dp (chrome)
          </Text>
          <Icons.Bell size={27} tone="accent" />
        </View>
      </View>
    );
  },
};

export const TonesAndColors: Story = {
  render: () => {
    const tokens = useTokens();
    return (
      <View style={[styles.wrap, { gap: tokens.spacing['3'] }]}>
        {TONE_SAMPLES.map((tone) => (
          <View
            key={tone}
            style={[
              styles.row,
              {
                backgroundColor: tokens.surface(1),
                borderColor: tokens.colors.edgeMuted,
                borderWidth: tokens.borderWidth.hairline,
                borderRadius: tokens.radius.md,
                paddingHorizontal: tokens.spacing['2'],
                paddingVertical: tokens.spacing['1.5'],
                gap: tokens.spacing['1.5'],
              },
            ]}
          >
            <Icons.Check size={16} tone={tone} />
            <Text variant="caption" tone={tone}>
              {tone}
            </Text>
          </View>
        ))}
        <View
          style={[
            styles.row,
            {
              backgroundColor: tokens.colors.accent,
              borderRadius: tokens.radius.md,
              paddingHorizontal: tokens.spacing['2'],
              paddingVertical: tokens.spacing['1.5'],
              gap: tokens.spacing['1.5'],
            },
          ]}
        >
          <Icons.TriangleExclamationPoint size={16} color={tokens.colors.accentContrast} />
          <Text variant="caption" style={{ color: tokens.colors.accentContrast }}>
            explicit color
          </Text>
        </View>
      </View>
    );
  },
};

export const StrokeWidths: Story = {
  render: () => {
    const tokens = useTokens();
    const widths = [1.25, 1.75, 2, 2.5] as const;
    return (
      <View style={[styles.wrap, { gap: tokens.spacing['3'] }]}>
        {widths.map((strokeWidth) => (
          <View key={strokeWidth} style={[styles.row, { gap: tokens.spacing['1.5'] }]}>
            <Icons.Bell size={20} strokeWidth={strokeWidth} tone="accent" />
            <Text variant="mono" tone="ink-subtle">
              {strokeWidth}
            </Text>
          </View>
        ))}
      </View>
    );
  },
};

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center' },
  labelCell: { width: 92 },
});
