import type { Meta, StoryObj } from '@storybook/react-native';
import { useState } from 'react';
import { View } from 'react-native';
import { Icons } from '@base-ds/native/components/Icons';
import {
  Input,
  INPUT_SIZES,
  INPUT_VARIANTS,
  InputField,
  InputIcon,
} from '@base-ds/native/components/Input';
import { Text } from '@base-ds/native/components/Text';
import { useTokens } from '@base-ds/tokens/react-native';

const NOTES = `
# Input

Framed text-entry container providing \`variant\`, \`size\`, focus, and validation state to \`InputField\` and \`InputIcon\`.

\`\`\`tsx
<Input variant="outlined" size="md">
  <InputIcon as={Icons.Mail} />
  <InputField value={email} onChangeText={setEmail} placeholder="Email" />
</Input>
\`\`\`

| Part | Reads from context | Props |
| --- | --- | --- |
| \`Input\` | \`Field\` (\`invalid\`, \`disabled\`, \`readOnly\`), \`InputGroup\` (\`size\`, \`variant\`) | \`variant\`, \`size\`, \`invalid\`, \`disabled\`, \`readOnly\`, render-prop \`children\` |
| \`InputField\` | \`size\`, \`invalid\`, \`disabled\`, \`readOnly\` | \`TextInputProps\`, \`ref\` |
| \`InputIcon\` | \`size\`, \`focused\`, \`invalid\`, \`disabled\` | \`as\`, optional \`size\` / \`color\` |
`;

/**
 * Text input frame with `outlined` and `ghost` variants, `sm` and `md` sizes,
 * icon support (`InputIcon`), and automatic keyboard/validation integration.
 */
const meta = {
  title: 'Forms/Input',
  component: Input,
  args: {
    variant: 'outlined',
    size: 'md',
    invalid: false,
    disabled: false,
    readOnly: false,
  },
  argTypes: {
    variant: { control: 'select', options: [...INPUT_VARIANTS] },
    size: { control: 'select', options: [...INPUT_SIZES] },
    invalid: { control: 'boolean' },
    disabled: { control: 'boolean' },
    readOnly: { control: 'boolean' },
  },
  parameters: {
    notes: NOTES,
  },
} satisfies Meta<typeof Input>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: function Render(args) {
    const [value, setValue] = useState('');
    return (
      <Input {...args}>
        <InputIcon as={Icons.Search} />
        <InputField value={value} onChangeText={setValue} placeholder="Search leads…" />
      </Input>
    );
  },
};

export const Variants: Story = {
  render: () => {
    const tokens = useTokens();
    return (
      <View style={{ gap: tokens.spacing['3'] }}>
        {INPUT_VARIANTS.map((variant) => (
          <View key={variant} style={{ gap: tokens.spacing['1'] }}>
            <Text variant="caption" tone="ink-subtle">
              {variant}
            </Text>
            <Input variant={variant}>
              <InputIcon as={Icons.Mail} />
              <InputField placeholder={`${variant} input`} />
            </Input>
          </View>
        ))}
      </View>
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
            <Input size={size}>
              <InputIcon as={Icons.Search} />
              <InputField placeholder={`Size ${size}`} />
            </Input>
          </View>
        ))}
      </View>
    );
  },
};

export const States: Story = {
  render: () => {
    const tokens = useTokens();
    return (
      <View style={{ gap: tokens.spacing['3'] }}>
        <Input>
          <InputIcon as={Icons.Mail} />
          <InputField placeholder="Default" />
        </Input>
        <Input invalid>
          <InputIcon as={Icons.Mail} />
          <InputField defaultValue="invalid@" placeholder="Invalid" />
        </Input>
        <Input disabled>
          <InputIcon as={Icons.Mail} />
          <InputField defaultValue="disabled@acme.dev" placeholder="Disabled" />
        </Input>
        <Input>
          {({ focused }) => (
            <>
              <InputIcon as={Icons.Search} />
              <InputField placeholder={focused ? 'Focused!' : 'Tap to test focus render-prop'} />
            </>
          )}
        </Input>
        <Input>
          <InputField multiline placeholder="Multiline notes…" />
        </Input>
      </View>
    );
  },
};
