import type { Meta, StoryObj } from '@storybook/react-native';
import { useState } from 'react';
import { View } from 'react-native';
import { Checkbox, CheckboxIndicator, CheckboxLabel } from '@base-ds/native/components/Checkbox';
import { Text } from '@base-ds/native/components/Text';
import { useTokens } from '@base-ds/tokens/react-native';

const NOTES = `
# Checkbox

Toggleable check control with \`CheckboxIndicator\` and \`CheckboxLabel\`. Works controlled or uncontrolled and inherits \`Field\` state.

\`\`\`tsx
<Checkbox checked={agree} onCheckedChange={setAgree}>
  <CheckboxIndicator />
  <CheckboxLabel>I agree</CheckboxLabel>
</Checkbox>
\`\`\`

| Part | Reads from context | Props |
| --- | --- | --- |
| \`Checkbox\` | \`Field\` (\`disabled\`, \`invalid\`, \`readOnly\`) | \`checked\`, \`defaultChecked\`, \`onCheckedChange\`, \`indeterminate\`, \`disabled\`, \`invalid\`, \`ref\`, render-prop \`children\` |
| \`CheckboxIndicator\` | \`checked\`, \`indeterminate\`, \`invalid\` | \`ViewProps\` |
| \`CheckboxLabel\` | \`disabled\`, \`invalid\` | \`TextProps\` |
`;

/**
 * Checkbox control for multi-select options, confirmations, and
 * indeterminate select-all rows.
 */
const meta = {
  title: 'Forms/Checkbox',
  component: Checkbox,
  args: {
    checked: false,
    indeterminate: false,
    disabled: false,
    invalid: false,
  },
  argTypes: {
    checked: { control: 'boolean' },
    indeterminate: { control: 'boolean' },
    disabled: { control: 'boolean' },
    invalid: { control: 'boolean' },
  },
  parameters: {
    notes: NOTES,
  },
} satisfies Meta<typeof Checkbox>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args) => (
    <Checkbox
      key={String(args.checked)}
      defaultChecked={Boolean(args.checked)}
      indeterminate={args.indeterminate}
      disabled={args.disabled}
      invalid={args.invalid}
    >
      <CheckboxIndicator />
      <CheckboxLabel>I agree to the terms of service</CheckboxLabel>
    </Checkbox>
  ),
};

export const States: Story = {
  render: function Render() {
    const tokens = useTokens();
    const [checked, setChecked] = useState(true);
    return (
      <View style={{ gap: tokens.spacing['2'] }}>
        <Checkbox defaultChecked={false}>
          <CheckboxIndicator />
          <CheckboxLabel>Unchecked</CheckboxLabel>
        </Checkbox>
        <Checkbox checked={checked} onCheckedChange={setChecked}>
          <CheckboxIndicator />
          <CheckboxLabel>Checked (tap to toggle)</CheckboxLabel>
        </Checkbox>
        <Checkbox indeterminate>
          <CheckboxIndicator />
          <CheckboxLabel>Indeterminate</CheckboxLabel>
        </Checkbox>
        <Checkbox invalid>
          <CheckboxIndicator />
          <CheckboxLabel>Invalid</CheckboxLabel>
        </Checkbox>
        <Checkbox disabled>
          <CheckboxIndicator />
          <CheckboxLabel>Disabled unchecked</CheckboxLabel>
        </Checkbox>
        <Checkbox disabled checked>
          <CheckboxIndicator />
          <CheckboxLabel>Disabled checked</CheckboxLabel>
        </Checkbox>
      </View>
    );
  },
};

export const RenderProp: Story = {
  render: function Render() {
    const [agree, setAgree] = useState(false);
    return (
      <Checkbox checked={agree} onCheckedChange={setAgree}>
        {({ checked: isChecked }) => (
          <>
            <CheckboxIndicator />
            <CheckboxLabel>{isChecked ? 'Subscribed' : 'Subscribe to release notes'}</CheckboxLabel>
            <Text variant="caption" tone="ink-subtle">
              ({isChecked ? 'on' : 'off'})
            </Text>
          </>
        )}
      </Checkbox>
    );
  },
};
