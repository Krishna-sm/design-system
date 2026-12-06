import type { Meta, StoryObj } from '@storybook/react-native';
import { useState } from 'react';
import { View } from 'react-native';
import { Button, ButtonIcon, ButtonText } from '@base-ds/native/components/Button';
import { Icons } from '@base-ds/native/components/Icons';
import { Input, INPUT_SIZES, INPUT_VARIANTS, InputField } from '@base-ds/native/components/Input';
import { InputGroup, InputGroupAddon, InputGroupText } from '@base-ds/native/components/InputGroup';
import { Text } from '@base-ds/native/components/Text';
import { useTokens } from '@base-ds/tokens/react-native';

const NOTES = `
# InputGroup

Shared input frame for prefix/suffix text (\`InputGroupText\`), icons, and inline \`Button\` actions around a nested \`Input\`.

\`\`\`tsx
<InputGroup>
  <InputGroupAddon align="inline-start">
    <InputGroupText>https://</InputGroupText>
  </InputGroupAddon>
  <Input>
    <InputField value={domain} onChangeText={setDomain} placeholder="acme.dev" />
  </Input>
  <InputGroupAddon align="inline-end">
    <InputGroupText>.app</InputGroupText>
  </InputGroupAddon>
</InputGroup>
\`\`\`

| Part | Reads from context | Props |
| --- | --- | --- |
| \`InputGroup\` | \`Field\` (\`invalid\`, \`disabled\`) | \`size\`, \`variant\`, \`invalid\`, \`disabled\`, render-prop \`children\` |
| \`InputGroupAddon\` | \`size\` | \`align\` (\`inline-start\` \\| \`inline-end\`) |
| \`InputGroupText\` | \`size\`, \`disabled\`, \`invalid\` | \`TextProps\` |
`;

/**
 * Composite input frame pairing `Input` with start/end addons (`InputGroupAddon`,
 * `InputGroupText`) and inline action buttons.
 */
const meta = {
  title: 'Forms/InputGroup',
  component: InputGroup,
  args: {
    variant: 'outlined',
    size: 'md',
    invalid: false,
    disabled: false,
  },
  argTypes: {
    variant: { control: 'select', options: [...INPUT_VARIANTS] },
    size: { control: 'select', options: [...INPUT_SIZES] },
    invalid: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
  parameters: {
    notes: NOTES,
  },
} satisfies Meta<typeof InputGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: function Render(args) {
    const [domain, setDomain] = useState('base-ds');
    return (
      <InputGroup {...args}>
        <InputGroupAddon align="inline-start">
          <InputGroupText>https://</InputGroupText>
        </InputGroupAddon>
        <Input>
          <InputField value={domain} onChangeText={setDomain} placeholder="workspace" />
        </Input>
        <InputGroupAddon align="inline-end">
          <InputGroupText>.app</InputGroupText>
        </InputGroupAddon>
      </InputGroup>
    );
  },
};

export const Sizes: Story = {
  render: () => {
    const tokens = useTokens();
    return (
      <View style={{ gap: tokens.spacing['3'] }}>
        {INPUT_SIZES.map((size) => (
          <View key={size} style={{ gap: tokens.spacing['1'] }}>
            <Text variant="caption" tone="ink-subtle">
              {size}
            </Text>
            <InputGroup size={size}>
              <InputGroupAddon align="inline-start">
                <InputGroupText>$</InputGroupText>
              </InputGroupAddon>
              <Input>
                <InputField placeholder="0.00" keyboardType="decimal-pad" />
              </Input>
              <InputGroupAddon align="inline-end">
                <InputGroupText>USD</InputGroupText>
              </InputGroupAddon>
            </InputGroup>
          </View>
        ))}
      </View>
    );
  },
};

export const AddonsAndActions: Story = {
  render: function Render() {
    const tokens = useTokens();
    const [query, setQuery] = useState('Quarterly');
    return (
      <View style={{ gap: tokens.spacing['3'] }}>
        <InputGroup>
          <InputGroupAddon align="inline-start">
            <Icons.Search size={14} color={tokens.colors.inkSubtle} />
          </InputGroupAddon>
          <Input>
            <InputField value={query} onChangeText={setQuery} placeholder="Search…" />
          </Input>
          {query.length > 0 ? (
            <InputGroupAddon align="inline-end">
              <Button
                size="icon-sm"
                variant="ghost"
                accessibilityLabel="Clear search"
                onPress={() => setQuery('')}
              >
                <ButtonIcon as={Icons.X} />
              </Button>
            </InputGroupAddon>
          ) : null}
        </InputGroup>

        <InputGroup>
          <Input>
            <InputField placeholder="Invite by email" keyboardType="email-address" />
          </Input>
          <InputGroupAddon align="inline-end">
            <Button size="sm" variant="accent">
              <ButtonText>Send</ButtonText>
            </Button>
          </InputGroupAddon>
        </InputGroup>
      </View>
    );
  },
};

export const States: Story = {
  render: () => {
    const tokens = useTokens();
    return (
      <View style={{ gap: tokens.spacing['3'] }}>
        <InputGroup invalid>
          <InputGroupAddon align="inline-start">
            <InputGroupText>@</InputGroupText>
          </InputGroupAddon>
          <Input>
            <InputField defaultValue="bad handle" />
          </Input>
        </InputGroup>

        <InputGroup disabled>
          <InputGroupAddon align="inline-start">
            <InputGroupText>https://</InputGroupText>
          </InputGroupAddon>
          <Input>
            <InputField defaultValue="locked-workspace" />
          </Input>
        </InputGroup>
      </View>
    );
  },
};
