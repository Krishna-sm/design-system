import type { Meta, StoryObj } from '@storybook/react-native';
import { StyleSheet, View } from 'react-native';
import { Text, TEXT_VARIANTS, TEXT_WEIGHTS, type TextTone } from '@base-ds/native/components/Text';
import { HUE_NAMES } from '@base-ds/tokens';
import { useTokens } from '@base-ds/tokens/react-native';

const SAMPLE = 'The rollout ships behind a flag on Monday.';

const TONES: readonly TextTone[] = [
  'ink',
  'ink-muted',
  'ink-subtle',
  'ink-extra-muted',
  'ink-placeholder',
  'ink-disabled',
  'accent',
  'success',
  'failure',
  'warning',
  ...HUE_NAMES,
];

const NOTES = `
# Text

Base text primitive for React Native. Never import \`Text\` from \`react-native\` directly — an oxlint rule enforces using \`@base-ds/native/components/Text\`.

- **Variants:** \`title\`, \`heading\`, \`body\`, \`label\`, \`caption\`, \`mono\`
- **Weights:** \`regular\`, \`medium\`, \`semibold\`, \`bold\`
- **Tones:** semantic ink hierarchy, \`accent\`, status tones (\`success\`, \`failure\`, \`warning\`), and all 12 \`HUE_NAMES\`
`;

/**
 * Base text primitive for plain copy. Variant sets size, line height, and
 * font family; tone sets theme-aware color from `@base-ds/tokens`.
 */
const meta = {
  title: 'Foundations/Text',
  component: Text,
  args: {
    children: SAMPLE,
    variant: 'body',
    tone: 'ink',
  },
  argTypes: {
    variant: { control: 'select', options: [...TEXT_VARIANTS] },
    weight: { control: 'select', options: [...TEXT_WEIGHTS] },
    tone: { control: 'select', options: [...TONES] },
    numberOfLines: { control: 'number' },
  },
  parameters: {
    notes: NOTES,
  },
} satisfies Meta<typeof Text>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Variants: Story = {
  render: () => {
    const tokens = useTokens();
    return (
      <View style={{ gap: tokens.spacing['3'] }}>
        {TEXT_VARIANTS.map((variant) => (
          <View key={variant} style={{ gap: tokens.spacing['0.5'] }}>
            <Text variant="mono" tone="ink-subtle">
              {variant}
            </Text>
            <Text variant={variant}>{SAMPLE}</Text>
          </View>
        ))}
      </View>
    );
  },
};

export const Weights: Story = {
  render: () => {
    const tokens = useTokens();
    return (
      <View style={{ gap: tokens.spacing['2'] }}>
        {TEXT_WEIGHTS.map((weight) => (
          <View key={weight} style={[styles.row, { gap: tokens.spacing['3'] }]}>
            <Text variant="mono" tone="ink-subtle" style={styles.labelCell}>
              {weight}
            </Text>
            <Text variant="body" weight={weight} style={styles.flex1}>
              {SAMPLE}
            </Text>
          </View>
        ))}
      </View>
    );
  },
};

export const VariantByTone: Story = {
  name: 'Variant × tone',
  render: () => {
    const tokens = useTokens();
    return (
      <View style={{ gap: tokens.spacing['4'] }}>
        {TONES.map((tone) => (
          <View
            key={tone}
            style={{
              backgroundColor: tokens.surface(1),
              borderColor: tokens.colors.edgeMuted,
              borderWidth: tokens.borderWidth.hairline,
              borderRadius: tokens.radius.lg,
              padding: tokens.spacing['3'],
              gap: tokens.spacing['1.5'],
            }}
          >
            <Text variant="mono" tone="ink-subtle">
              tone=&quot;{tone}&quot;
            </Text>
            {TEXT_VARIANTS.map((variant) => (
              <View key={variant} style={[styles.row, { gap: tokens.spacing['2'] }]}>
                <Text variant="mono" tone="ink-muted" style={styles.variantCell}>
                  {variant}
                </Text>
                <Text variant={variant} tone={tone} style={styles.flex1}>
                  Aa Bb 123
                </Text>
              </View>
            ))}
          </View>
        ))}
      </View>
    );
  },
};

export const Truncation: Story = {
  render: () => {
    const tokens = useTokens();
    return (
      <View style={{ gap: tokens.spacing['3'] }}>
        <View style={{ gap: tokens.spacing['1'] }}>
          <Text variant="caption" tone="ink-subtle">
            numberOfLines=1
          </Text>
          <Text numberOfLines={1}>
            Long resource title that truncates cleanly after one line when space runs out in a row
          </Text>
        </View>
        <View style={{ gap: tokens.spacing['1'] }}>
          <Text variant="caption" tone="ink-subtle">
            numberOfLines=2
          </Text>
          <Text numberOfLines={2} tone="ink-muted">
            Supporting description clamped to two lines so list rows and disclosure summaries stay
            compact across iPhone and Android viewports even with verbose copy.
          </Text>
        </View>
      </View>
    );
  },
};

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'baseline' },
  labelCell: { width: 76 },
  variantCell: { width: 64 },
  flex1: { flex: 1 },
});
