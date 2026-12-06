import type { Meta, StoryObj } from '@storybook/react-native';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { type IconName, Icons } from '@base-ds/native/components/Icons';
import { Input, InputField, InputIcon } from '@base-ds/native/components/Input';
import { Surface } from '@base-ds/native/components/Surface';
import { Text } from '@base-ds/native/components/Text';
import { useTokens } from '@base-ds/tokens/react-native';

const ICON_NAMES = Object.keys(Icons) as IconName[];

const NOTES = `
# Icons

Centralized icon registry exported from \`@base-ds/native/components/Icons\`.

\`\`\`tsx
import { Icons } from '@base-ds/native/components/Icons';

<Icons.Mail size={16} tone="ink-subtle" />
<InputIcon as={Icons.Mail} />
\`\`\`

Direct imports from \`lucide-react-native\` outside \`packages/native/src/components/Icons.tsx\` fail \`bun run lint\`.
`;

/**
 * Catalog of all approved icons in `@base-ds/native/components/Icons` (`<Icons.[Name] />`).
 */
const meta = {
  title: 'Foundations/Icons',
  parameters: {
    notes: NOTES,
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Catalog: Story = {
  render: function Render() {
    const tokens = useTokens();
    const [query, setQuery] = useState('');
    const term = query.trim().toLowerCase();
    const visible = term
      ? ICON_NAMES.filter((name) => name.toLowerCase().includes(term))
      : ICON_NAMES;

    return (
      <ScrollView contentContainerStyle={{ gap: tokens.spacing['3'], paddingBottom: 24 }}>
        <View style={{ gap: tokens.spacing['2'] }}>
          <Input>
            <InputIcon as={Icons.Search} />
            <InputField
              value={query}
              onChangeText={setQuery}
              placeholder="Filter icons…"
              accessibilityLabel="Filter icons"
            />
          </Input>
          <Text variant="mono" tone="ink-subtle">
            {visible.length} of {ICON_NAMES.length} icons
          </Text>
        </View>

        <View style={[styles.grid, { gap: tokens.spacing['2'] }]}>
          {visible.map((name) => {
            const Glyph = Icons[name];
            return (
              <Surface
                key={name}
                depth={1}
                style={[
                  styles.card,
                  {
                    borderColor: tokens.colors.edgeMuted,
                    borderWidth: tokens.borderWidth.hairline,
                    borderRadius: tokens.radius.lg,
                    padding: tokens.spacing['3'],
                    gap: tokens.spacing['1.5'],
                  },
                ]}
              >
                <Glyph size={20} tone="ink" />
                <Text variant="mono" tone="ink-muted" numberOfLines={2} style={styles.cardLabel}>
                  {name}
                </Text>
              </Surface>
            );
          })}
        </View>
      </ScrollView>
    );
  },
};

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  card: {
    width: '48%',
    minWidth: 120,
    alignItems: 'center',
  },
  cardLabel: {
    textAlign: 'center',
  },
});
