import type { Meta, StoryObj } from '@storybook/react-native';
import { StyleSheet, View } from 'react-native';
import { Separator, SEPARATOR_ORIENTATIONS } from '@base-ds/native/components/Separator';
import { Text } from '@base-ds/native/components/Text';
import { useTokens } from '@base-ds/tokens/react-native';

const NOTES = `### Usage
\`\`\`tsx
<Separator />
<View style={{ flexDirection: 'row', height: 20 }}>
  <Text>Left</Text>
  <Separator orientation="vertical" />
  <Text>Right</Text>
</View>
\`\`\`

### Parts
| Part | Reads from context | Props |
|---|---|---|
| \`Separator\` | — | \`orientation\`, \`decorative\` |
`;

/**
 * A hairline rule between groups of content. Horizontal in a column,
 * vertical in a row.
 */
const meta = {
  title: 'Parts/Separator',
  component: Separator,
  args: {
    orientation: 'horizontal',
    decorative: true,
  },
  argTypes: {
    orientation: { control: 'select', options: [...SEPARATOR_ORIENTATIONS] },
    decorative: { control: 'boolean' },
  },
  parameters: {
    notes: NOTES,
  },
} satisfies Meta<typeof Separator>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Horizontal: Story = {
  render: () => {
    const tokens = useTokens();
    return (
      <View style={{ gap: tokens.spacing['3'], width: '100%' }}>
        <Text variant="label">Lead details</Text>
        <Separator />
        <Text variant="body" tone="ink-muted">
          Follow-up scheduled for tomorrow at 10:00 AM.
        </Text>
      </View>
    );
  },
};

export const Vertical: Story = {
  render: () => {
    const tokens = useTokens();
    return (
      <View style={[styles.row, { gap: tokens.spacing['3'], height: 24 }]}>
        <Text variant="label">Day</Text>
        <Separator orientation="vertical" />
        <Text variant="label" tone="ink-muted">
          Week
        </Text>
        <Separator orientation="vertical" />
        <Text variant="label" tone="ink-muted">
          Month
        </Text>
      </View>
    );
  },
};

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
});
