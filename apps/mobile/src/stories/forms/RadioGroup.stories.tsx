import type { Meta, StoryObj } from '@storybook/react-native';
import { useState } from 'react';
import { View } from 'react-native';
import {
  Radio,
  RADIO_GROUP_ORIENTATIONS,
  RadioGroup,
  RadioIndicator,
  RadioLabel,
} from '@base-ds/native/components/RadioGroup';
import { Text } from '@base-ds/native/components/Text';
import { useTokens } from '@base-ds/tokens/react-native';

const NOTES = `
# RadioGroup

Single-choice radio group with \`Radio\`, \`RadioIndicator\`, and \`RadioLabel\`. Works controlled or uncontrolled and inherits \`Field\` state.

\`\`\`tsx
<RadioGroup value={plan} onValueChange={setPlan}>
  <Radio value="free">
    <RadioIndicator />
    <RadioLabel>Free</RadioLabel>
  </Radio>
</RadioGroup>
\`\`\`

| Part | Reads from context | Props |
| --- | --- | --- |
| \`RadioGroup\` | \`Field\` (\`disabled\`, \`invalid\`, \`readOnly\`) | \`value\`, \`defaultValue\`, \`onValueChange\`, \`orientation\`, \`disabled\`, \`invalid\`, render-prop \`children\` |
| \`Radio\` | \`RadioGroup\` (\`value\`, \`disabled\`, \`invalid\`) | \`value\`, \`disabled\`, \`ref\`, render-prop \`children\` |
| \`RadioIndicator\` | \`selected\`, \`invalid\` | \`ViewProps\` |
| \`RadioLabel\` | \`disabled\`, \`invalid\` | \`TextProps\` |
`;

/**
 * Single-selection radio group supporting vertical/horizontal layouts,
 * disabled items, validation tone, and render-prop children.
 */
const meta = {
  title: 'Forms/RadioGroup',
  component: RadioGroup,
  args: {
    orientation: 'vertical',
    disabled: false,
    invalid: false,
  },
  argTypes: {
    orientation: { control: 'select', options: [...RADIO_GROUP_ORIENTATIONS] },
    disabled: { control: 'boolean' },
    invalid: { control: 'boolean' },
  },
  parameters: {
    notes: NOTES,
  },
} satisfies Meta<typeof RadioGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: function Render(args) {
    const [plan, setPlan] = useState('pro');
    return (
      <RadioGroup {...args} value={plan} onValueChange={setPlan}>
        <Radio value="free">
          <RadioIndicator />
          <RadioLabel>Free</RadioLabel>
        </Radio>
        <Radio value="pro">
          <RadioIndicator />
          <RadioLabel>Pro</RadioLabel>
        </Radio>
        <Radio value="enterprise">
          <RadioIndicator />
          <RadioLabel>Enterprise</RadioLabel>
        </Radio>
      </RadioGroup>
    );
  },
};

export const Orientations: Story = {
  render: function Render() {
    const tokens = useTokens();
    const [cadence, setCadence] = useState('weekly');
    return (
      <View style={{ gap: tokens.spacing['4'] }}>
        <View style={{ gap: tokens.spacing['1.5'] }}>
          <Text variant="caption" tone="ink-subtle">
            Horizontal
          </Text>
          <RadioGroup orientation="horizontal" value={cadence} onValueChange={setCadence}>
            <Radio value="daily">
              <RadioIndicator />
              <RadioLabel>Daily</RadioLabel>
            </Radio>
            <Radio value="weekly">
              <RadioIndicator />
              <RadioLabel>Weekly</RadioLabel>
            </Radio>
            <Radio value="monthly">
              <RadioIndicator />
              <RadioLabel>Monthly</RadioLabel>
            </Radio>
          </RadioGroup>
        </View>
      </View>
    );
  },
};

export const States: Story = {
  render: () => {
    const tokens = useTokens();
    return (
      <View style={{ gap: tokens.spacing['4'] }}>
        <View style={{ gap: tokens.spacing['1.5'] }}>
          <Text variant="caption" tone="ink-subtle">
            Disabled item & invalid group
          </Text>
          <RadioGroup defaultValue="free" invalid>
            <Radio value="free">
              <RadioIndicator />
              <RadioLabel>Free</RadioLabel>
            </Radio>
            <Radio value="pro" disabled>
              <RadioIndicator />
              <RadioLabel>Pro (unavailable)</RadioLabel>
            </Radio>
          </RadioGroup>
        </View>

        <View style={{ gap: tokens.spacing['1.5'] }}>
          <Text variant="caption" tone="ink-subtle">
            Disabled group
          </Text>
          <RadioGroup defaultValue="team" disabled>
            <Radio value="solo">
              <RadioIndicator />
              <RadioLabel>Solo</RadioLabel>
            </Radio>
            <Radio value="team">
              <RadioIndicator />
              <RadioLabel>Team</RadioLabel>
            </Radio>
          </RadioGroup>
        </View>
      </View>
    );
  },
};

export const RenderProp: Story = {
  render: function Render() {
    const [tier, setTier] = useState('standard');
    return (
      <RadioGroup value={tier} onValueChange={setTier}>
        {(['standard', 'priority'] as const).map((option) => (
          <Radio key={option} value={option}>
            {({ selected }) => (
              <>
                <RadioIndicator />
                <RadioLabel weight={selected ? 'semibold' : 'regular'}>
                  {option === 'standard' ? 'Standard delivery' : 'Priority delivery'}
                </RadioLabel>
              </>
            )}
          </Radio>
        ))}
      </RadioGroup>
    );
  },
};
