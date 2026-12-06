import type { Meta, StoryObj } from '@storybook/react-native';
import { StyleSheet, View } from 'react-native';
import { Icons } from '@base-ds/native/components/Icons';
import {
  PILL_BUTTON_TONES,
  PillButton,
  PillButtonIcon,
  PillButtonText,
} from '@base-ds/native/components/PillButton';
import { useTokens } from '@base-ds/tokens/react-native';

const NOTES = `### Usage
\`\`\`tsx
<PillButton tone="cta" onPress={create}>
  <PillButtonIcon as={Icons.Plus} />
  <PillButtonText>New document</PillButtonText>
</PillButton>
<PillButton tone="subtle" onPress={learnMore}>
  <PillButtonText>Learn more</PillButtonText>
</PillButton>
\`\`\`

### Parts
| Part | Reads from context | Props |
|---|---|---|
| \`PillButton\` | — | \`tone\`, \`disabled\`, \`onPress\` |
| \`PillButtonText\` | \`tone\`, \`pressed\`, \`disabled\` | \`TextProps\` |
| \`PillButtonIcon\` | \`tone\`, \`pressed\`, \`disabled\` | \`as\`, optional \`size\` / \`color\` |
`;

/**
 * A rounded-full pill action for empty states and setup cards. `cta` is the
 * primary action; `subtle` is a quiet ink-tinted pill beside it.
 */
const meta = {
  title: 'Primitives/PillButton',
  component: PillButton,
  args: {
    tone: 'cta',
    disabled: false,
  },
  argTypes: {
    tone: { control: 'select', options: [...PILL_BUTTON_TONES] },
    disabled: { control: 'boolean' },
  },
  parameters: {
    notes: NOTES,
  },
} satisfies Meta<typeof PillButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args) => (
    <PillButton {...args}>
      <PillButtonIcon as={Icons.Plus} />
      <PillButtonText>New document</PillButtonText>
    </PillButton>
  ),
};

export const Tones: Story = {
  render: () => {
    const tokens = useTokens();
    return (
      <View style={[styles.wrap, { gap: tokens.spacing['2'] }]}>
        <PillButton tone="cta">
          <PillButtonIcon as={Icons.Plus} />
          <PillButtonText>New document</PillButtonText>
        </PillButton>
        <PillButton tone="cta">
          <PillButtonText>Get started</PillButtonText>
        </PillButton>
        <PillButton tone="subtle">
          <PillButtonText>Learn more</PillButtonText>
        </PillButton>
        <PillButton tone="cta" disabled>
          <PillButtonText>Disabled</PillButtonText>
        </PillButton>
      </View>
    );
  },
};

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center' },
});
