import type { Meta, StoryObj } from '@storybook/react-native';
import { StyleSheet, View } from 'react-native';
import { TAG_DOT_SIZES, TagDot } from '@base-ds/native/components/TagDot';
import { Text } from '@base-ds/native/components/Text';
import { getHashedPaletteColor } from '@base-ds/native/lib/hue';
import { HUE_NAMES } from '@base-ds/tokens';
import { useTokens } from '@base-ds/tokens/react-native';

const NOTES = `### Usage
\`\`\`tsx
<TagDot fill={tokens.hues.blue.base} />
<TagDot fills={[tokens.hues.blue.base, tokens.hues.yellow.base]} />
\`\`\`

### Parts
| Part | Reads from context | Props |
|---|---|---|
| \`TagDot\` | — | \`size\`, \`fill\` or \`fills\` (up to 4 pie slices) |
`;

const TAGS = ['design', 'engineering', 'launch', 'research', 'support'];

/**
 * A circular color marker. Supply one `fill`, or `fills` for up to four pie
 * slices. Repeated fills take a larger share; pair with a label so color is
 * never the sole identifier.
 */
const meta = {
  title: 'Parts/TagDot',
  component: TagDot,
  args: {
    size: 'md',
  },
  argTypes: {
    size: { control: 'select', options: [...TAG_DOT_SIZES] },
  },
  parameters: {
    notes: NOTES,
  },
} satisfies Meta<typeof TagDot>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args) => {
    const tokens = useTokens();
    return <TagDot size={args.size} fill={tokens.hues.blue.base} />;
  },
};

export const Fills: Story = {
  render: () => {
    const tokens = useTokens();
    return (
      <View style={[styles.row, { gap: tokens.spacing['4'] }]}>
        <TagDot />
        <TagDot fill={tokens.hues.blue.base} />
        <TagDot fills={[tokens.hues.blue.base, tokens.hues.yellow.base]} />
        <TagDot
          fills={[
            tokens.hues.blue.base,
            tokens.hues.blue.base,
            tokens.hues.blue.base,
            tokens.hues.yellow.base,
          ]}
        />
        <TagDot
          fills={[
            tokens.hues.blue.base,
            tokens.hues.yellow.base,
            tokens.hues.red.base,
            tokens.hues.green.base,
          ]}
        />
      </View>
    );
  },
};

export const Sizes: Story = {
  render: () => {
    const tokens = useTokens();
    return (
      <View style={[styles.row, { gap: tokens.spacing['4'] }]}>
        {TAG_DOT_SIZES.map((size) => (
          <View key={size} style={[styles.row, { gap: tokens.spacing['1.5'] }]}>
            <TagDot size={size} fill={tokens.hues.blue.base} />
            <Text variant="mono" tone="ink-subtle">
              {size}
            </Text>
          </View>
        ))}
      </View>
    );
  },
};

export const Palette: Story = {
  render: () => {
    const tokens = useTokens();
    return (
      <View style={[styles.wrap, { gap: tokens.spacing['3'] }]}>
        {HUE_NAMES.map((hue) => (
          <View key={hue} style={[styles.row, { gap: tokens.spacing['2'], width: 100 }]}>
            <TagDot fill={tokens.hues[hue].base} />
            <Text variant="mono" tone="ink-muted">
              {hue}
            </Text>
          </View>
        ))}
      </View>
    );
  },
};

export const WithLabel: Story = {
  render: () => {
    const tokens = useTokens();
    return (
      <View style={{ gap: tokens.spacing['1.5'] }}>
        {TAGS.map((tag) => {
          const hue = getHashedPaletteColor(tag);
          return (
            <View key={tag} style={[styles.row, { gap: tokens.spacing['2'] }]}>
              <TagDot fill={tokens.hues[hue].base} />
              <Text variant="body">{tag}</Text>
            </View>
          );
        })}
      </View>
    );
  },
};

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center' },
});
