import type { Meta, StoryObj } from '@storybook/react-native';
import { View } from 'react-native';
import { Button, ButtonText } from '@base-ds/native/components/Button';
import {
  Panel,
  PanelBody,
  PanelFooter,
  PanelHeader,
  PanelToolbar,
} from '@base-ds/native/components/Panel';
import { Text } from '@base-ds/native/components/Text';
import { useTokens } from '@base-ds/tokens/react-native';

const NOTES = `### Usage
\`\`\`tsx
<Panel depth={1} style={{ height: 240 }}>
  <PanelHeader><Text variant="label">Notes</Text></PanelHeader>
  <PanelToolbar><Button size="sm"><ButtonText>Filter</ButtonText></Button></PanelToolbar>
  <PanelBody scroll>{rows}</PanelBody>
  <PanelFooter><Text variant="caption" tone="ink-subtle">12 items</Text></PanelFooter>
</Panel>
\`\`\`

### Parts
| Part | Reads from context | Props |
|---|---|---|
| \`Panel\` | parent \`Layer\` depth | \`SurfaceProps\` |
| \`PanelHeader\` | — | \`style\`, \`children\` |
| \`PanelToolbar\` | — | \`style\`, \`children\` |
| \`PanelBody\` | — | \`scroll\`, \`style\`, \`contentContainerStyle\` |
| \`PanelFooter\` | — | \`style\`, \`children\` |
`;

const ROWS = Array.from({ length: 20 }, (_, index) => `Launch note ${index + 1}`);

/**
 * A depth-aware container with fixed header, toolbar, and footer slots around
 * a flexible body. Pass `scroll` to `PanelBody` for vertical scrolling.
 */
const meta = {
  title: 'Primitives/Panel',
  component: Panel,
  args: {
    depth: 1,
  },
  argTypes: {
    depth: { control: 'select', options: [0, 1, 2, 3, 4] },
  },
  parameters: {
    notes: NOTES,
  },
} satisfies Meta<typeof Panel>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Basic: Story = {
  render: (args) => {
    const tokens = useTokens();
    return (
      <Panel {...args} style={{ height: 280 }}>
        <PanelHeader>
          <Text variant="label">Launch notes</Text>
        </PanelHeader>
        <PanelToolbar>
          <Button size="sm" variant="outlined">
            <ButtonText>All</ButtonText>
          </Button>
        </PanelToolbar>
        <PanelBody
          scroll
          contentContainerStyle={{ padding: tokens.spacing['2'], gap: tokens.spacing['1'] }}
        >
          {ROWS.map((row) => (
            <View
              key={row}
              style={{
                paddingVertical: tokens.spacing['1.5'],
                paddingHorizontal: tokens.spacing['2'],
              }}
            >
              <Text variant="body" tone="ink-muted">
                {row}
              </Text>
            </View>
          ))}
        </PanelBody>
        <PanelFooter>
          <Text variant="caption" tone="ink-subtle">
            {ROWS.length} notes
          </Text>
        </PanelFooter>
      </Panel>
    );
  },
};
