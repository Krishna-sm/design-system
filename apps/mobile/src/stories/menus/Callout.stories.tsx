import type { Meta, StoryObj } from '@storybook/react-native';
import {
  CircleCheck,
  CircleExclamationPoint,
  Info,
  TriangleExclamationPoint,
} from 'lucide-react-native';
import { View } from 'react-native';
import {
  Callout,
  CALLOUT_TONES,
  CalloutIcon,
  CalloutText,
} from '@base-ds/native/components/Callout';
import { useTokens } from '@base-ds/tokens/react-native';

const NOTES = `### Usage
\`\`\`tsx
<Callout tone="warning">
  <CalloutIcon as={TriangleExclamationPoint} />
  <CalloutText>Trial ends in 3 days</CalloutText>
</Callout>
\`\`\`

### Parts
| Part | Reads from context | Props |
|---|---|---|
| \`Callout\` | — | \`tone\` (\`neutral\`, \`accent\`, \`warning\`, \`danger\`, \`success\`) |
| \`CalloutIcon\` | \`tone\` | \`as\`, optional \`size\` / \`color\` |
| \`CalloutText\` | \`tone\` | \`TextProps\` |
`;

/**
 * An inline tinted banner for contextual notices, warnings, and errors.
 * Child parts (`CalloutIcon`, `CalloutText`) read the active `tone` from
 * `Callout`'s styled context.
 */
const meta = {
  title: 'Menus/Callout',
  component: Callout,
  args: {
    tone: 'warning',
  },
  argTypes: {
    tone: { control: 'select', options: [...CALLOUT_TONES] },
  },
  parameters: {
    notes: NOTES,
  },
} satisfies Meta<typeof Callout>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <Callout {...args}>
      <CalloutIcon as={TriangleExclamationPoint} />
      <CalloutText>Trial ends in 3 days</CalloutText>
    </Callout>
  ),
};

export const Tones: Story = {
  render: () => {
    const tokens = useTokens();
    return (
      <View style={{ gap: tokens.spacing['2'] }}>
        <Callout tone="neutral">
          <CalloutIcon as={Info} />
          <CalloutText>Shared with everyone in the workspace.</CalloutText>
        </Callout>
        <Callout tone="accent">
          <CalloutIcon as={Info} />
          <CalloutText>Follow-up due today at 4:00 PM.</CalloutText>
        </Callout>
        <Callout tone="warning">
          <CalloutIcon as={TriangleExclamationPoint} />
          <CalloutText>Trial ends in 3 days.</CalloutText>
        </Callout>
        <Callout tone="danger">
          <CalloutIcon as={CircleExclamationPoint} />
          <CalloutText>Could not sync changes. Check your connection.</CalloutText>
        </Callout>
        <Callout tone="success">
          <CalloutIcon as={CircleCheck} />
          <CalloutText>Lead converted and assigned to Asha Rao.</CalloutText>
        </Callout>
      </View>
    );
  },
};
