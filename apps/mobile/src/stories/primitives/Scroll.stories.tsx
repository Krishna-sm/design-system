import type { Meta, StoryObj } from '@storybook/react-native';
import { View } from 'react-native';
import { Scroll } from '@base-ds/native/components/Scroll';
import { Surface } from '@base-ds/native/components/Surface';
import { Text } from '@base-ds/native/components/Text';
import { useTokens } from '@base-ds/tokens/react-native';

const NOTES = `### Usage
\`\`\`tsx
<Surface depth={1} style={{ height: 220 }}>
  <Scroll>
    {rows.map((row) => <Text key={row}>{row}</Text>)}
  </Scroll>
</Surface>
\`\`\`

### Parts
| Part | Reads from context | Props |
|---|---|---|
| \`Scroll\` | — | \`ScrollViewProps\`, \`scrollRef\` |
`;

const ROWS = Array.from({ length: 30 }, (_, index) => `Launch note ${index + 1}`);

/**
 * A vertical scroller that fills its parent without reserving gutter space
 * for a persistent scrollbar. Give its parent a bounded height.
 */
const meta = {
  title: 'Primitives/Scroll',
  component: Scroll,
  parameters: {
    notes: NOTES,
  },
} satisfies Meta<typeof Scroll>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Vertical: Story = {
  render: () => {
    const tokens = useTokens();
    return (
      <Surface depth={1} style={{ height: 240, borderRadius: tokens.radius.xl }}>
        <Scroll contentContainerStyle={{ padding: tokens.spacing['2'], gap: tokens.spacing['1'] }}>
          {ROWS.map((row) => (
            <View
              key={row}
              style={{
                paddingHorizontal: tokens.spacing['2'],
                paddingVertical: tokens.spacing['1.5'],
              }}
            >
              <Text variant="body" tone="ink-muted">
                {row}
              </Text>
            </View>
          ))}
        </Scroll>
      </Surface>
    );
  },
};
