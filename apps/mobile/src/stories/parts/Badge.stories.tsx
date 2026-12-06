import type { Meta, StoryObj } from '@storybook/react-native';
import { StyleSheet, View } from 'react-native';
import {
  Badge,
  BADGE_SIZES,
  BADGE_STATUS_HUES,
  BADGE_VARIANTS,
  BadgeIcon,
  BadgeText,
} from '@base-ds/native/components/Badge';
import { Button, ButtonText } from '@base-ds/native/components/Button';
import { Icons } from '@base-ds/native/components/Icons';
import { TagDot } from '@base-ds/native/components/TagDot';
import { Text } from '@base-ds/native/components/Text';
import { useTokens } from '@base-ds/tokens/react-native';

const NOTES = `### Usage
\`\`\`tsx
<Badge hue="green">
  <BadgeIcon as={Icons.Check} />
  <BadgeText>Won</BadgeText>
</Badge>
<Badge variant="outlined" size="sm">
  <TagDot size="sm" fill={tokens.hues.blue.base} />
  <BadgeText>design</BadgeText>
</Badge>
\`\`\`

### Parts
| Part | Reads from context | Props |
|---|---|---|
| \`Badge\` | — | \`variant\`, \`size\`, \`hue\` |
| \`BadgeText\` | \`variant\`, \`size\`, \`hue\` | \`TextProps\` |
| \`BadgeIcon\` | \`variant\`, \`size\`, \`hue\` | \`as\`, optional \`size\` / \`color\` |
`;

/**
 * A short, non-interactive pill label for status, counts, and tags, sharing
 * `Button`'s `sm` and `md` heights so badges and buttons align cleanly.
 */
const meta = {
  title: 'Parts/Badge',
  component: Badge,
  args: {
    variant: 'outlined',
    size: 'md',
  },
  argTypes: {
    variant: { control: 'select', options: [...BADGE_VARIANTS] },
    size: { control: 'select', options: [...BADGE_SIZES] },
    hue: {
      control: 'select',
      options: [undefined, ...BADGE_STATUS_HUES, 'blue', 'green', 'violet'],
    },
  },
  parameters: {
    notes: NOTES,
  },
} satisfies Meta<typeof Badge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args) => (
    <Badge {...args}>
      <BadgeIcon as={Icons.Check} />
      <BadgeText>Won</BadgeText>
    </Badge>
  ),
};

export const Variants: Story = {
  render: () => {
    const tokens = useTokens();
    return (
      <View style={{ gap: tokens.spacing['3'] }}>
        {BADGE_VARIANTS.map((variant) => (
          <View key={variant} style={[styles.row, { gap: tokens.spacing['3'] }]}>
            <Text variant="mono" tone="ink-subtle" style={{ width: 64 }}>
              {variant}
            </Text>
            <Badge variant={variant}>
              <BadgeText>Badge</BadgeText>
            </Badge>
            <Badge variant={variant}>
              <BadgeIcon as={Icons.Check} />
              <BadgeText>With icon</BadgeText>
            </Badge>
          </View>
        ))}
      </View>
    );
  },
};

export const Hues: Story = {
  render: () => {
    const tokens = useTokens();
    return (
      <View style={[styles.wrap, { gap: tokens.spacing['2'] }]}>
        <Badge hue="green">
          <BadgeIcon as={Icons.Check} />
          <BadgeText>Won</BadgeText>
        </Badge>
        <Badge hue="blue">
          <BadgeText>Qualification</BadgeText>
        </Badge>
        <Badge hue="warning">
          <BadgeText>Overdue</BadgeText>
        </Badge>
        <Badge hue="failure">
          <BadgeText>Lost</BadgeText>
        </Badge>
        <Badge hue="accent" size="sm">
          <BadgeText>New</BadgeText>
        </Badge>
      </View>
    );
  },
};

export const Sizes: Story = {
  render: () => {
    const tokens = useTokens();
    return (
      <View style={[styles.row, { gap: tokens.spacing['4'] }]}>
        {BADGE_SIZES.map((size) => (
          <View key={size} style={{ gap: tokens.spacing['1.5'] }}>
            <Text variant="mono" tone="ink-subtle">
              {size}
            </Text>
            <View style={[styles.row, { gap: tokens.spacing['2'] }]}>
              <Badge variant="outlined" size={size}>
                <BadgeText>Badge</BadgeText>
              </Badge>
              <Button variant="outlined" size={size}>
                <ButtonText>Button</ButtonText>
              </Button>
            </View>
          </View>
        ))}
      </View>
    );
  },
};

export const ComposedContent: Story = {
  render: () => {
    const tokens = useTokens();
    return (
      <View style={[styles.wrap, { gap: tokens.spacing['2'] }]}>
        <Badge variant="outlined" size="sm">
          <TagDot size="sm" fill={tokens.hues.blue.base} />
          <BadgeText>design</BadgeText>
        </Badge>
        <Badge variant="outlined" size="sm">
          <TagDot size="sm" fill={tokens.hues.pink.base} />
          <BadgeText>tags-ux</BadgeText>
        </Badge>
        <Badge variant="outlined" size="sm">
          <BadgeIcon as={Icons.Check} color={tokens.hues.green.ink} />
          <BadgeText>Completed</BadgeText>
          <BadgeIcon as={Icons.ChevronDown} />
        </Badge>
      </View>
    );
  },
};

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center' },
});
