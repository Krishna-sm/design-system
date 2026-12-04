import type { Meta, StoryObj } from '@storybook/react-native';
import { StyleSheet, View } from 'react-native';
import { Hotkey, HOTKEY_VARIANTS, hotkeyText } from '@base-ds/native/components/Hotkey';
import { Surface } from '@base-ds/native/components/Surface';
import { Text } from '@base-ds/native/components/Text';
import { useTokens } from '@base-ds/tokens/react-native';

const SHORTCUTS = [
  'mod+k',
  'mod+shift+p',
  'alt+n',
  'shift+enter',
  'escape',
  'arrowup',
  'backspace',
  '⌘K',
];

const NOTES = `### Usage
\`\`\`tsx
<Hotkey shortcut="mod+k" />
<Hotkey shortcut="mod+n" variant="inline" showOnTouch />
\`\`\`

### Parts
| Part | Reads from context | Props |
|---|---|---|
| \`Hotkey\` | — | \`shortcut\`, \`variant\`, \`showOnTouch\` (hidden on touch by default) |
`;

/**
 * A keyboard shortcut indicator (`mod+shift+k`). Hidden by default on touch
 * platforms (`ios` / `android`); pass `showOnTouch` in Storybook or
 * hardware-keyboard contexts.
 */
const meta = {
  title: 'Parts/Hotkey',
  component: Hotkey,
  args: {
    shortcut: 'mod+shift+k',
    variant: 'keycap',
    showOnTouch: true,
  },
  argTypes: {
    variant: { control: 'select', options: [...HOTKEY_VARIANTS] },
    showOnTouch: { control: 'boolean' },
  },
  parameters: {
    notes: NOTES,
  },
} satisfies Meta<typeof Hotkey>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Keys: Story = {
  render: () => {
    const tokens = useTokens();
    return (
      <View style={{ gap: tokens.spacing['2'] }}>
        {SHORTCUTS.map((shortcut) => (
          <View key={shortcut} style={[styles.row, { gap: tokens.spacing['3'] }]}>
            <Text variant="mono" tone="ink-subtle" style={{ width: 100 }}>
              {shortcut}
            </Text>
            <Hotkey shortcut={shortcut} showOnTouch />
            <Text variant="mono" tone="ink-muted">
              {`"${hotkeyText(shortcut)}"`}
            </Text>
          </View>
        ))}
      </View>
    );
  },
};

export const Inline: Story = {
  render: () => {
    const tokens = useTokens();
    return (
      <Surface
        depth={1}
        style={{ padding: tokens.spacing['1.5'], gap: tokens.spacing['1'], width: 260 }}
      >
        {(
          [
            ['New document', 'mod+n'],
            ['Search', 'mod+k'],
            ['Close', 'escape'],
          ] as const
        ).map(([label, shortcut]) => (
          <View
            key={label}
            style={[
              styles.rowBetween,
              {
                paddingHorizontal: tokens.spacing['2'],
                paddingVertical: tokens.spacing['1'],
              },
            ]}
          >
            <Text variant="label">{label}</Text>
            <Hotkey variant="inline" shortcut={shortcut} showOnTouch />
          </View>
        ))}
      </Surface>
    );
  },
};

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
});
