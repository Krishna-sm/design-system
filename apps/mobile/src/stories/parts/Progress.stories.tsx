import type { Meta, StoryObj } from '@storybook/react-native';
import { View } from 'react-native';
import { Progress } from '@base-ds/native/components/Progress';
import { useTokens } from '@base-ds/tokens/react-native';

const STAGES = [
  { value: 'enquiry', label: 'Enquiry' },
  { value: 'qualification', label: 'Qualification' },
  { value: 'prospect', label: 'Prospect' },
  { value: 'site_visit', label: 'Site visit' },
  { value: 'negotiation', label: 'Negotiation' },
  { value: 'booking', label: 'Booking' },
];

const NOTES = `### Usage
\`\`\`tsx
<Progress steps={STAGES} value="qualification" label="Stages" />
\`\`\`

### Parts
| Part | Reads from context | Props |
|---|---|---|
| \`Progress\` | — | \`steps\`, \`value\`, \`label\`, \`showAllLabels\` |
`;

/**
 * Steps as non-interactive dots along one hairline. Current steps carry
 * `accent` fill with a soft ring; done steps carry `accentBg` with an
 * `accent` border. Below 560px wide only the current step label renders.
 */
const meta = {
  title: 'Parts/Progress',
  component: Progress,
  args: {
    steps: STAGES,
    value: 'qualification',
    label: 'Stages',
  },
  argTypes: {
    value: { control: 'select', options: STAGES.map((stage) => stage.value) },
    showAllLabels: { control: 'boolean' },
  },
  parameters: {
    notes: NOTES,
  },
} satisfies Meta<typeof Progress>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Steps: Story = {
  render: () => {
    const tokens = useTokens();
    return (
      <View style={{ gap: tokens.spacing['6'], width: '100%' }}>
        <Progress steps={STAGES} value="enquiry" showAllLabels />
        <Progress steps={STAGES} value="site_visit" showAllLabels />
        <Progress steps={STAGES} value="booking" showAllLabels />
      </View>
    );
  },
};

export const Narrow: Story = {
  render: () => <Progress steps={STAGES} value="prospect" />,
};
