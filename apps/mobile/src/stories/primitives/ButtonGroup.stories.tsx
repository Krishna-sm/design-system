import type { Meta, StoryObj } from '@storybook/react-native';
import { StyleSheet, View } from 'react-native';
import {
  Button,
  BUTTON_SIZES,
  BUTTON_VARIANTS,
  ButtonIcon,
  ButtonText,
} from '@base-ds/native/components/Button';
import { ButtonGroup, ButtonGroupDivider } from '@base-ds/native/components/ButtonGroup';
import { Icons as DsIcons } from '@base-ds/native/components/Icons';
import { useTokens } from '@base-ds/tokens/react-native';

const NOTES = `### Usage
\`\`\`tsx
<ButtonGroup variant="outlined" size="sm" accessibilityLabel="Range">
  <Button><ButtonText>Day</ButtonText></Button>
  <ButtonGroupDivider />
  <Button><ButtonText>Week</ButtonText></Button>
  <ButtonGroupDivider />
  <Button><ButtonText>Month</ButtonText></Button>
</ButtonGroup>
\`\`\`

### Parts
| Part | Reads from context | Props |
|---|---|---|
| \`ButtonGroup\` | — | \`variant\`, \`size\`, \`orientation\`, \`accessibilityLabel\` |
| \`ButtonGroupDivider\` | \`variant\`, \`orientation\` | \`ViewProps\` |
| \`Button\` | \`variant\`, \`size\`, \`orientation\` | \`ButtonProps\` |
`;

/**
 * Joins related `Button` controls into one shared frame. The group owns the
 * outer border and corner radius; child buttons inherit its `variant` and
 * `size`. `ButtonGroupDivider` draws the hairline rule between buttons.
 */
const meta = {
  title: 'Primitives/ButtonGroup',
  component: ButtonGroup,
  args: {
    variant: 'outlined',
    size: 'md',
    orientation: 'horizontal',
  },
  argTypes: {
    variant: { control: 'select', options: [...BUTTON_VARIANTS] },
    size: { control: 'select', options: [...BUTTON_SIZES] },
    orientation: { control: 'select', options: ['horizontal', 'vertical'] },
  },
  parameters: {
    notes: NOTES,
  },
} satisfies Meta<typeof ButtonGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Text: Story = {
  render: (args) => (
    <ButtonGroup {...args} accessibilityLabel="Range">
      <Button>
        <ButtonText>Day</ButtonText>
      </Button>
      <ButtonGroupDivider />
      <Button>
        <ButtonText>Week</ButtonText>
      </Button>
      <ButtonGroupDivider />
      <Button>
        <ButtonText>Month</ButtonText>
      </Button>
    </ButtonGroup>
  ),
};

export const Icons: Story = {
  render: () => {
    const tokens = useTokens();
    return (
      <View style={[styles.row, { gap: tokens.spacing['4'] }]}>
        <ButtonGroup variant="outlined" size="icon-md" accessibilityLabel="Pages">
          <Button accessibilityLabel="Previous">
            <ButtonIcon as={DsIcons.ChevronLeft} />
          </Button>
          <ButtonGroupDivider />
          <Button accessibilityLabel="Next">
            <ButtonIcon as={DsIcons.ChevronRight} />
          </Button>
        </ButtonGroup>
        <ButtonGroup variant="outlined" size="icon-sm" accessibilityLabel="Layout">
          <Button accessibilityLabel="List">
            <ButtonIcon as={DsIcons.List} />
          </Button>
          <ButtonGroupDivider />
          <Button accessibilityLabel="Grid">
            <ButtonIcon as={DsIcons.LayoutGrid} />
          </Button>
        </ButtonGroup>
      </View>
    );
  },
};

export const Vertical: Story = {
  render: () => (
    <ButtonGroup
      variant="outlined"
      size="icon-md"
      orientation="vertical"
      accessibilityLabel="Pages"
    >
      <Button accessibilityLabel="Previous">
        <ButtonIcon as={DsIcons.ChevronLeft} />
      </Button>
      <ButtonGroupDivider />
      <Button accessibilityLabel="Next">
        <ButtonIcon as={DsIcons.ChevronRight} />
      </Button>
    </ButtonGroup>
  ),
};

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
});
