import type { Meta, StoryObj } from '@storybook/react-native';
import { Bell, Check, Plus, Search, Trash, TriangleExclamationPoint } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import { Icon, ICON_SIZES, type IconSizeName } from '@base-ds/native/components/Icon';
import { Text, type TextTone } from '@base-ds/native/components/Text';
import { useTokens } from '@base-ds/tokens/react-native';

const SIZE_NAMES: readonly IconSizeName[] = ['xs', 'sm', 'md', 'lg'];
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

Wraps \`lucide-react-native\` icons with design-system size steps and theme-aware ink or explicit part colors.

- **\`as\`:** Lucide icon component (e.g. \`Trash\`, \`Check\`, \`Search\`)
- **\`size\`:** \`'xs'\` (12), \`'sm'\` (14), \`'md'\` (16), \`'lg'\` (20), or a numeric dp value
- **\`color\` / \`tone\`:** explicit color string (for part overrides) or semantic/hue \`tone\`
`;

/**
 * Lucide icon wrapper for React Native. Standardizes icon sizing (`xs`–`lg`)
 * and defaults to theme-aware `ink` unless a `tone` or explicit `color` is passed.
 */
const meta = {
  title: 'Foundations/Icon',
  component: Icon,
  args: {
    as: Search,
    size: 'md',
    tone: 'ink',
    strokeWidth: 2,
  },
  argTypes: {
    size: { control: 'select', options: [...SIZE_NAMES, 24, 27] },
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
        {SIZE_NAMES.map((size) => (
          <View key={size} style={[styles.row, { gap: tokens.spacing['3'] }]}>
            <Text variant="mono" tone="ink-subtle" style={styles.labelCell}>
              {size} ({ICON_SIZES[size]})
            </Text>
            <Icon as={Plus} size={size} />
            <Icon as={Search} size={size} tone="ink-muted" />
            <Icon as={Trash} size={size} tone="failure" />
          </View>
        ))}
        <View style={[styles.row, { gap: tokens.spacing['3'] }]}>
          <Text variant="mono" tone="ink-subtle" style={styles.labelCell}>
            27 (chrome)
          </Text>
          <Icon as={Bell} size={27} tone="accent" />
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
            <Icon as={Check} size="md" tone={tone} />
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
          <Icon as={TriangleExclamationPoint} size="md" color={tokens.colors.accentContrast} />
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
            <Icon as={Bell} size="lg" strokeWidth={strokeWidth} tone="accent" />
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
