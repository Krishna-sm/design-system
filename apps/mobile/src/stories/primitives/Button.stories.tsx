import type { Meta, StoryObj } from '@storybook/react-native';
import { StyleSheet, View } from 'react-native';
import {
  Button,
  BUTTON_SIZES,
  BUTTON_VARIANTS,
  ButtonIcon,
  ButtonSpinner,
  ButtonText,
} from '@base-ds/native/components/Button';
import { Icons } from '@base-ds/native/components/Icons';
import { Text } from '@base-ds/native/components/Text';
import { useTokens } from '@base-ds/tokens/react-native';

const NOTES = `
# Button

Triggers an action using \`createStyledContext\` so \`ButtonText\`, \`ButtonIcon\`, and \`ButtonSpinner\` read variant, size, and press/disabled state directly from \`Button\`.

\`\`\`tsx
<Button variant="danger" size="md">
  <ButtonIcon as={Icons.Trash} />
  <ButtonText>Delete</ButtonText>
</Button>
\`\`\`

| Part | Reads from context | Props |
| --- | --- | --- |
| \`Button\` | provides \`variant\`, \`size\`, \`pressed\`, \`disabled\`, \`loading\` | \`variant\`, \`size\`, \`fullWidth\`, \`loading\`, \`disabled\`, \`Pressable\` props |
| \`ButtonText\` | \`variant\`, \`size\`, \`pressed\`, \`disabled\` | \`TextProps\` |
| \`ButtonIcon\` | \`variant\`, \`size\`, \`pressed\`, \`disabled\` | \`as\`, optional \`size\` / \`color\` / \`weight\` |
| \`ButtonSpinner\` | \`variant\`, \`pressed\`, \`disabled\` | \`ActivityIndicatorProps\` |
`;

/**
 * Triggers an action. `variant` carries emphasis and `size` carries density;
 * child parts (`ButtonText`, `ButtonIcon`, `ButtonSpinner`) read the active
 * look from `Button`'s styled context.
 */
const meta = {
  title: 'Primitives/Button',
  component: Button,
  args: {
    variant: 'outlined',
    size: 'md',
    disabled: false,
    loading: false,
    fullWidth: false,
  },
  argTypes: {
    variant: { control: 'select', options: [...BUTTON_VARIANTS] },
    size: { control: 'select', options: [...BUTTON_SIZES] },
    disabled: { control: 'boolean' },
    loading: { control: 'boolean' },
    fullWidth: { control: 'boolean' },
  },
  parameters: {
    notes: NOTES,
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args) => (
    <Button {...args}>
      <ButtonIcon as={Icons.Plus} />
      <ButtonText>New document</ButtonText>
    </Button>
  ),
};

export const Variants: Story = {
  render: () => {
    const tokens = useTokens();
    return (
      <View style={[styles.wrap, { gap: tokens.spacing['2'] }]}>
        <Button variant="ghost">
          <ButtonIcon as={Icons.Plus} />
          <ButtonText>ghost</ButtonText>
        </Button>
        <Button variant="outlined">
          <ButtonIcon as={Icons.Plus} />
          <ButtonText>outlined</ButtonText>
        </Button>
        <Button variant="accent">
          <ButtonIcon as={Icons.Plus} />
          <ButtonText>accent</ButtonText>
        </Button>
        <Button variant="danger">
          <ButtonIcon as={Icons.Trash} />
          <ButtonText>danger</ButtonText>
        </Button>
        <Button variant="cta">
          <ButtonIcon as={Icons.Plus} />
          <ButtonText>cta</ButtonText>
        </Button>
      </View>
    );
  },
};

export const Sizes: Story = {
  render: () => {
    const tokens = useTokens();
    return (
      <View style={[styles.row, { gap: tokens.spacing['2'] }]}>
        {(['sm', 'md'] as const).map((size) => (
          <Button key={size} variant="outlined" size={size}>
            <ButtonIcon as={Icons.Plus} />
            <ButtonText>{size}</ButtonText>
          </Button>
        ))}
      </View>
    );
  },
};

export const IconOnly: Story = {
  render: () => {
    const tokens = useTokens();
    return (
      <View style={[styles.row, { gap: tokens.spacing['2'] }]}>
        <Button size="icon-sm" variant="ghost" accessibilityLabel="Search">
          <ButtonIcon as={Icons.Search} />
        </Button>
        <Button size="icon-md" variant="outlined" accessibilityLabel="Create">
          <ButtonIcon as={Icons.Plus} />
        </Button>
        <Button size="icon-md" variant="danger" accessibilityLabel="Delete">
          <ButtonIcon as={Icons.Trash} />
        </Button>
      </View>
    );
  },
};

export const States: Story = {
  render: () => {
    const tokens = useTokens();
    return (
      <View style={{ gap: tokens.spacing['3'] }}>
        <View style={{ gap: tokens.spacing['1.5'] }}>
          <Text variant="caption" tone="ink-subtle">
            Disabled
          </Text>
          <View style={[styles.wrap, { gap: tokens.spacing['2'] }]}>
            <Button variant="outlined" disabled>
              <ButtonIcon as={Icons.Plus} />
              <ButtonText>Outlined</ButtonText>
            </Button>
            <Button variant="cta" disabled>
              <ButtonText>Continue</ButtonText>
            </Button>
            <Button variant="danger" disabled>
              <ButtonIcon as={Icons.Trash} />
              <ButtonText>Delete</ButtonText>
            </Button>
          </View>
        </View>
        <View style={{ gap: tokens.spacing['1.5'] }}>
          <Text variant="caption" tone="ink-subtle">
            Loading
          </Text>
          <View style={[styles.wrap, { gap: tokens.spacing['2'] }]}>
            <Button variant="accent" loading>
              <ButtonSpinner />
              <ButtonText>Saving</ButtonText>
            </Button>
            <Button variant="cta" loading>
              <ButtonSpinner />
              <ButtonText>Submitting</ButtonText>
            </Button>
          </View>
        </View>
        <View style={{ gap: tokens.spacing['1.5'] }}>
          <Text variant="caption" tone="ink-subtle">
            Full width
          </Text>
          <Button variant="cta" fullWidth>
            <ButtonText>Continue</ButtonText>
          </Button>
        </View>
      </View>
    );
  },
};

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center' },
});
