import type { Meta, StoryObj } from '@storybook/react-native';
import { useState } from 'react';
import { View } from 'react-native';
import { Text } from '@base-ds/native/components/Text';
import {
  TOGGLE_SWITCH_SIZES,
  ToggleSwitch,
  ToggleSwitchLabel,
} from '@base-ds/native/components/ToggleSwitch';
import { useTokens } from '@base-ds/tokens/react-native';

const NOTES = `
# ToggleSwitch

Immediate on/off switch with \`sm\` and \`md\` sizes and an optional \`ToggleSwitchLabel\`.

\`\`\`tsx
<ToggleSwitch checked={enabled} onCheckedChange={setEnabled}>
  <ToggleSwitchLabel>Read receipts</ToggleSwitchLabel>
</ToggleSwitch>
\`\`\`

| Part | Reads from context | Props |
| --- | --- | --- |
| \`ToggleSwitch\` | \`Field\` (\`disabled\`, \`readOnly\`) | \`checked\`, \`defaultChecked\`, \`onCheckedChange\`, \`size\`, \`disabled\`, \`ref\`, render-prop \`children\` |
| \`ToggleSwitchLabel\` | \`size\`, \`disabled\` | \`TextProps\` |
`;

/**
 * Immediate on/off switch for settings rows (`md`) and compact toolbars (`sm`).
 */
const meta = {
  title: 'Forms/ToggleSwitch',
  component: ToggleSwitch,
  args: {
    size: 'md',
    checked: false,
    disabled: false,
  },
  argTypes: {
    size: { control: 'select', options: [...TOGGLE_SWITCH_SIZES] },
    checked: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
  parameters: {
    notes: NOTES,
  },
} satisfies Meta<typeof ToggleSwitch>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args) => (
    <ToggleSwitch
      key={String(args.checked)}
      size={args.size}
      defaultChecked={Boolean(args.checked)}
      disabled={args.disabled}
    >
      <ToggleSwitchLabel>Read receipts</ToggleSwitchLabel>
    </ToggleSwitch>
  ),
};

export const Sizes: Story = {
  render: function Render() {
    const tokens = useTokens();
    const [sm, setSm] = useState(true);
    const [md, setMd] = useState(true);
    return (
      <View style={{ gap: tokens.spacing['3'] }}>
        <ToggleSwitch size="sm" checked={sm} onCheckedChange={setSm}>
          <ToggleSwitchLabel>Compact toolbar switch (sm)</ToggleSwitchLabel>
        </ToggleSwitch>
        <ToggleSwitch size="md" checked={md} onCheckedChange={setMd}>
          <ToggleSwitchLabel>Settings row switch (md)</ToggleSwitchLabel>
        </ToggleSwitch>
      </View>
    );
  },
};

export const States: Story = {
  render: () => {
    const tokens = useTokens();
    return (
      <View style={{ gap: tokens.spacing['2'] }}>
        <ToggleSwitch defaultChecked={false}>
          <ToggleSwitchLabel>Off</ToggleSwitchLabel>
        </ToggleSwitch>
        <ToggleSwitch defaultChecked>
          <ToggleSwitchLabel>On</ToggleSwitchLabel>
        </ToggleSwitch>
        <ToggleSwitch disabled defaultChecked={false}>
          <ToggleSwitchLabel>Disabled off</ToggleSwitchLabel>
        </ToggleSwitch>
        <ToggleSwitch disabled defaultChecked>
          <ToggleSwitchLabel>Disabled on</ToggleSwitchLabel>
        </ToggleSwitch>
      </View>
    );
  },
};

export const RenderProp: Story = {
  render: function Render() {
    const [live, setLive] = useState(false);
    return (
      <ToggleSwitch checked={live} onCheckedChange={setLive}>
        {({ checked }) => (
          <>
            <ToggleSwitchLabel>Live sync</ToggleSwitchLabel>
            <Text variant="caption" tone={checked ? 'accent' : 'ink-subtle'}>
              {checked ? 'Active' : 'Paused'}
            </Text>
          </>
        )}
      </ToggleSwitch>
    );
  },
};
