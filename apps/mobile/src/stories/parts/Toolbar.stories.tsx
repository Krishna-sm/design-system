import type { Meta, StoryObj } from '@storybook/react-native';
import {
  ArrowClockwise,
  ArrowCounterClockwise,
  Copy,
  Link,
  MagnifyingGlassMinus,
  MagnifyingGlassPlus,
  TextB,
  TextItalic,
  TextUnderline,
  Trash,
} from 'phosphor-react-native';
import { useState } from 'react';
import { View } from 'react-native';
import { ButtonIcon, ButtonText } from '@base-ds/native/components/Button';
import {
  Toolbar,
  TOOLBAR_ORIENTATIONS,
  ToolbarButton,
  ToolbarDivider,
  ToolbarGroup,
  ToolbarSpacer,
  ToolbarText,
} from '@base-ds/native/components/Toolbar';
import { useTokens } from '@base-ds/tokens/react-native';

const NOTES = `### Usage
\`\`\`tsx
<Toolbar size="icon-sm">
  <ToolbarGroup>
    <ToolbarButton accessibilityLabel="Undo">
      <ButtonIcon as={ArrowCounterClockwise} />
    </ToolbarButton>
  </ToolbarGroup>
  <ToolbarDivider />
  <ToolbarText>2 selected</ToolbarText>
  <ToolbarSpacer />
  <ToolbarButton size="sm" variant="outlined">
    <ButtonText>Done</ButtonText>
  </ToolbarButton>
</Toolbar>
\`\`\`

### Parts
| Part | Reads from context | Props |
|---|---|---|
| \`Toolbar\` | — | \`depth\`, \`orientation\`, \`size\`, \`variant\` |
| \`ToolbarButton\` | \`size\`, \`variant\` | \`ButtonProps\` |
| \`ToolbarGroup\` | \`orientation\` | \`ViewProps\` |
| \`ToolbarDivider\` | \`orientation\` | \`ViewProps\` |
| \`ToolbarSpacer\` | context presence | \`ViewProps\` |
| \`ToolbarText\` | context presence | \`TextProps\` |
`;

/**
 * A floating surface for compact actions. Owns its container chrome and sets
 * default `size`, `variant`, and `orientation` for its child parts.
 */
const meta = {
  title: 'Parts/Toolbar',
  component: Toolbar,
  args: {
    depth: 2,
    orientation: 'horizontal',
  },
  argTypes: {
    depth: { control: 'select', options: [0, 1, 2, 3, 4] },
    orientation: { control: 'select', options: [...TOOLBAR_ORIENTATIONS] },
  },
  parameters: {
    notes: NOTES,
  },
} satisfies Meta<typeof Toolbar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Basic: Story = {
  render: (args) => {
    const tokens = useTokens();
    return (
      <Toolbar {...args} size="icon-sm">
        <ToolbarGroup>
          <ToolbarButton accessibilityLabel="Undo">
            <ButtonIcon as={ArrowCounterClockwise} />
          </ToolbarButton>
        </ToolbarGroup>
        <ToolbarDivider />
        <ToolbarGroup>
          <ToolbarButton accessibilityLabel="Copy">
            <ButtonIcon as={Copy} />
          </ToolbarButton>
          <ToolbarButton accessibilityLabel="Copy link">
            <ButtonIcon as={Link} />
          </ToolbarButton>
        </ToolbarGroup>
        <ToolbarDivider />
        <ToolbarButton accessibilityLabel="Delete">
          <ButtonIcon as={Trash} color={tokens.colors.failureInk} />
        </ToolbarButton>
      </Toolbar>
    );
  },
};

function ZoomToolbarPreview() {
  const [zoom, setZoom] = useState(100);
  return (
    <Toolbar size="md">
      <ToolbarButton onPress={() => setZoom(100)}>
        <ButtonText>Fit</ButtonText>
      </ToolbarButton>
      <ToolbarDivider />
      <ToolbarGroup>
        <ToolbarButton
          size="icon-md"
          accessibilityLabel="Zoom out"
          onPress={() => setZoom((value) => Math.max(25, value - 25))}
        >
          <ButtonIcon as={MagnifyingGlassMinus} />
        </ToolbarButton>
        <ToolbarText>{zoom}%</ToolbarText>
        <ToolbarButton
          size="icon-md"
          accessibilityLabel="Zoom in"
          onPress={() => setZoom((value) => Math.min(200, value + 25))}
        >
          <ButtonIcon as={MagnifyingGlassPlus} />
        </ToolbarButton>
      </ToolbarGroup>
    </Toolbar>
  );
}

export const MediumWithText: Story = {
  render: () => <ZoomToolbarPreview />,
};

export const Vertical: Story = {
  render: () => {
    const tokens = useTokens();
    return (
      <Toolbar size="icon-sm" orientation="vertical">
        <ToolbarGroup>
          <ToolbarButton accessibilityLabel="Bold">
            <ButtonIcon as={TextB} />
          </ToolbarButton>
          <ToolbarButton accessibilityLabel="Italic">
            <ButtonIcon as={TextItalic} />
          </ToolbarButton>
          <ToolbarButton accessibilityLabel="Underline">
            <ButtonIcon as={TextUnderline} />
          </ToolbarButton>
        </ToolbarGroup>
        <ToolbarDivider />
        <ToolbarButton accessibilityLabel="Delete">
          <ButtonIcon as={Trash} color={tokens.colors.failureInk} />
        </ToolbarButton>
      </Toolbar>
    );
  },
};

export const WithSpacer: Story = {
  render: () => (
    <View style={{ width: '100%' }}>
      <Toolbar size="icon-sm" style={{ width: '100%' }}>
        <ToolbarGroup>
          <ToolbarButton accessibilityLabel="Undo">
            <ButtonIcon as={ArrowCounterClockwise} />
          </ToolbarButton>
          <ToolbarButton accessibilityLabel="Redo">
            <ButtonIcon as={ArrowClockwise} />
          </ToolbarButton>
        </ToolbarGroup>
        <ToolbarText>2 selected</ToolbarText>
        <ToolbarSpacer />
        <ToolbarButton size="sm" variant="outlined">
          <ButtonText>Done</ButtonText>
        </ToolbarButton>
      </Toolbar>
    </View>
  ),
};
