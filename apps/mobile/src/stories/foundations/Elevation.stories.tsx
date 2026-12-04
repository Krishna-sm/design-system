import type { Meta, StoryObj } from '@storybook/react-native';
import { StyleSheet, View } from 'react-native';
import { Layer } from '@base-ds/native/components/Layer';
import { Surface } from '@base-ds/native/components/Surface';
import { Text } from '@base-ds/native/components/Text';
import { useTokens } from '@base-ds/tokens/react-native';

const NOTES = `### Usage
\`\`\`tsx
<Layer depth={1}>
  <Surface>
    <Text>Depth 1 surface</Text>
    <Surface offset={1}>
      <Text>Depth 2 nested surface</Text>
    </Surface>
  </Surface>
</Layer>
\`\`\`

### Parts
| Part | Reads from context | Props |
|---|---|---|
| \`Layer\` | parent \`depth\` | \`depth\`, \`offset\`, \`children\` |
| \`Surface\` | parent \`depth\` | \`depth\`, \`offset\`, \`edgeColor\`, \`highlightColor\`, \`active\`, \`hideBorder\` |
`;

/**
 * Elevation is depth, not shadow. A container declares a depth from 0 (back)
 * to 4 (front), and nested `Surface` components step relative to it.
 */
const meta = {
  title: 'Foundations/Elevation',
  component: Surface,
  args: {
    depth: 1,
    active: false,
    hideBorder: false,
  },
  argTypes: {
    depth: { control: 'select', options: [0, 1, 2, 3, 4] },
    active: { control: 'boolean' },
    hideBorder: { control: 'boolean' },
  },
  parameters: {
    notes: NOTES,
  },
} satisfies Meta<typeof Surface>;

export default meta;
type Story = StoryObj<typeof meta>;

export const DepthScale: Story = {
  render: () => {
    const tokens = useTokens();
    return (
      <View style={[styles.row, { gap: tokens.spacing['2'] }]}>
        {([0, 1, 2, 3, 4] as const).map((depth) => (
          <Surface
            key={depth}
            depth={depth}
            style={{
              flex: 1,
              height: 52,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text variant="mono" tone="ink-muted">
              {depth}
            </Text>
          </Surface>
        ))}
      </View>
    );
  },
};

export const Nesting: Story = {
  render: () => {
    const tokens = useTokens();
    return (
      <Layer depth={0}>
        <Surface style={{ padding: tokens.spacing['3'], gap: tokens.spacing['2'] }}>
          <Text variant="mono" tone="ink-subtle">
            depth 0
          </Text>
          <Surface offset={1} style={{ padding: tokens.spacing['3'], gap: tokens.spacing['2'] }}>
            <Text variant="mono" tone="ink-subtle">
              depth 1
            </Text>
            <Surface offset={1} style={{ padding: tokens.spacing['3'], gap: tokens.spacing['2'] }}>
              <Text variant="mono" tone="ink-subtle">
                depth 2
              </Text>
              <Surface offset={1} active style={{ padding: tokens.spacing['3'] }}>
                <Text variant="mono" tone="ink">
                  depth 3
                </Text>
              </Surface>
            </Surface>
          </Surface>
        </Surface>
      </Layer>
    );
  },
};

export const RelativeLayers: Story = {
  render: () => {
    const tokens = useTokens();
    return (
      <Surface depth={2} style={{ padding: tokens.spacing['3'], gap: tokens.spacing['2'] }}>
        {([-2, -1, 0, 1, 2] as const).map((offset) => (
          <Surface key={offset} offset={offset} style={{ padding: tokens.spacing['2'] }}>
            <Text variant="caption" tone="ink-muted">
              offset={offset > 0 ? `+${offset}` : offset}
            </Text>
          </Surface>
        ))}
      </Surface>
    );
  },
};

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
});
