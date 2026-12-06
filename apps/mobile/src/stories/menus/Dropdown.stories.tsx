import type { Meta, StoryObj } from '@storybook/react-native';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, ButtonIcon, ButtonText } from '@base-ds/native/components/Button';
import {
  Dropdown,
  DropdownContent,
  DropdownItem,
  DropdownItemIcon,
  DropdownItemText,
  DropdownSeparator,
  DropdownTrigger,
  PLACEMENTS,
} from '@base-ds/native/components/Dropdown';
import { Icons } from '@base-ds/native/components/Icons';
import { Text } from '@base-ds/native/components/Text';
import { useTokens } from '@base-ds/tokens/react-native';

const NOTES = `
# Dropdown

Anchored action menu rendered on an \`expo-blur\` glass surface (\`GlassSurface\`) with a \`120ms\` \`menu-open\` Reanimated transition, viewport flip/clamping, and outside-tap / back-gesture dismissal.

\`\`\`tsx
<Dropdown>
  <DropdownTrigger>
    <Button size="icon-sm">
      <ButtonIcon as={Icons.Ellipsis} />
    </Button>
  </DropdownTrigger>
  <DropdownContent>
    <DropdownItem>
      <DropdownItemIcon as={Icons.Pencil} />
      <DropdownItemText>Edit</DropdownItemText>
    </DropdownItem>
    <DropdownSeparator />
    <DropdownItem variant="danger">
      <DropdownItemIcon as={Icons.Trash} />
      <DropdownItemText>Delete</DropdownItemText>
    </DropdownItem>
  </DropdownContent>
</Dropdown>
\`\`\`

| Part | Reads from context | Props |
| --- | --- | --- |
| \`Dropdown\` | provides \`open\`, \`setOpen\`, \`placement\`, \`gutter\`, \`shift\`, \`anchorRect\` | \`open\`, \`defaultOpen\`, \`onOpenChange\`, \`placement\`, \`gutter\`, \`shift\` |
| \`DropdownTrigger\` | \`open\`, \`setOpen\`, \`setAnchorRect\` | \`variant\`, \`size\`, \`disabled\`, \`children\` |
| \`DropdownContent\` | \`open\`, \`setOpen\`, \`placement\`, \`gutter\`, \`shift\`, \`anchorRect\` | \`ViewProps\`, \`style\` |
| \`DropdownItem\` | \`Dropdown\` (\`setOpen\`), provides \`DropdownItem\` context | \`variant\` (\`default\` | \`danger\`), \`disabled\`, \`onSelect\`, \`closeOnSelect\`, \`PressableProps\` |
| \`DropdownItemIcon\` | \`variant\`, \`disabled\` | \`as\`, optional \`size\` / \`color\` |
| \`DropdownItemText\` | \`variant\`, \`disabled\` | \`TextProps\` |
| \`DropdownSeparator\` | validates \`Dropdown\` context | \`SeparatorProps\` |
`;

/**
 * Anchored glass action menu (`Dropdown`) with context-tinted `danger` items,
 * Reanimated `menu-open` entry, and viewport-aware placement.
 */
const meta = {
  title: 'Menus/Dropdown',
  component: Dropdown,
  args: {
    placement: 'bottom-start',
    gutter: 4,
    shift: 0,
  },
  argTypes: {
    placement: { control: 'select', options: [...PLACEMENTS] },
    gutter: { control: 'number' },
    shift: { control: 'number' },
  },
  parameters: {
    notes: NOTES,
  },
} satisfies Meta<typeof Dropdown>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: function Render(args) {
    const tokens = useTokens();
    const [lastAction, setLastAction] = useState('None');

    return (
      <View style={[styles.row, { gap: tokens.spacing['3'], alignItems: 'center' }]}>
        <Dropdown placement={args.placement} gutter={args.gutter} shift={args.shift}>
          <DropdownTrigger>
            <Button variant="outlined" size="icon-sm" accessibilityLabel="More actions">
              <ButtonIcon as={Icons.Ellipsis} />
            </Button>
          </DropdownTrigger>
          <DropdownContent>
            <DropdownItem onSelect={() => setLastAction('Edit')}>
              <DropdownItemIcon as={Icons.Pencil} />
              <DropdownItemText>Edit</DropdownItemText>
            </DropdownItem>
            <DropdownItem onSelect={() => setLastAction('Duplicate')}>
              <DropdownItemIcon as={Icons.Copy} />
              <DropdownItemText>Duplicate</DropdownItemText>
            </DropdownItem>
            <DropdownItem onSelect={() => setLastAction('Copy link')}>
              <DropdownItemIcon as={Icons.Link} />
              <DropdownItemText>Copy link</DropdownItemText>
            </DropdownItem>
            <DropdownSeparator />
            <DropdownItem variant="danger" onSelect={() => setLastAction('Delete')}>
              <DropdownItemIcon as={Icons.Trash} />
              <DropdownItemText>Delete</DropdownItemText>
            </DropdownItem>
          </DropdownContent>
        </Dropdown>
        <Text variant="label" tone="ink-muted">
          Selected: {lastAction}
        </Text>
      </View>
    );
  },
};

export const Placements: Story = {
  render: () => {
    const tokens = useTokens();
    return (
      <View style={[styles.row, { gap: tokens.spacing['2'] }]}>
        {(['bottom-start', 'bottom-end', 'top-start', 'right-start'] as const).map((placement) => (
          <Dropdown key={placement} placement={placement}>
            <DropdownTrigger>
              <Button variant="outlined">
                <ButtonText>{placement}</ButtonText>
                <ButtonIcon as={Icons.ChevronDown} />
              </Button>
            </DropdownTrigger>
            <DropdownContent>
              <DropdownItem>
                <DropdownItemIcon as={Icons.Pencil} />
                <DropdownItemText>Rename</DropdownItemText>
              </DropdownItem>
              <DropdownItem>
                <DropdownItemIcon as={Icons.Pin} />
                <DropdownItemText>Pin to top</DropdownItemText>
              </DropdownItem>
              <DropdownSeparator />
              <DropdownItem variant="danger">
                <DropdownItemIcon as={Icons.Trash} />
                <DropdownItemText>Delete</DropdownItemText>
              </DropdownItem>
            </DropdownContent>
          </Dropdown>
        ))}
      </View>
    );
  },
};

export const States: Story = {
  render: () => {
    const tokens = useTokens();
    return (
      <View style={[styles.row, { gap: tokens.spacing['2'] }]}>
        <Dropdown>
          <DropdownTrigger>
            <Button variant="outlined">
              <ButtonText>With disabled item</ButtonText>
              <ButtonIcon as={Icons.ChevronDown} />
            </Button>
          </DropdownTrigger>
          <DropdownContent>
            <DropdownItem>
              <DropdownItemIcon as={Icons.Share} />
              <DropdownItemText>Share</DropdownItemText>
            </DropdownItem>
            <DropdownItem disabled>
              <DropdownItemIcon as={Icons.Ban} />
              <DropdownItemText>Archive (disabled)</DropdownItemText>
            </DropdownItem>
            <DropdownSeparator />
            <DropdownItem variant="danger">
              <DropdownItemIcon as={Icons.Trash} />
              <DropdownItemText>Delete</DropdownItemText>
            </DropdownItem>
          </DropdownContent>
        </Dropdown>

        <Dropdown>
          <DropdownTrigger disabled>
            <Button variant="outlined" disabled>
              <ButtonText>Disabled trigger</ButtonText>
            </Button>
          </DropdownTrigger>
          <DropdownContent>
            <DropdownItem>
              <DropdownItemText>Unreachable</DropdownItemText>
            </DropdownItem>
          </DropdownContent>
        </Dropdown>
      </View>
    );
  },
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
});
