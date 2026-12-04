import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Text } from '@base-ds/native/components/Text';
import { HUE_NAMES } from '@base-ds/tokens';
import { ThemeProvider, type ThemeName, useTokens } from '@base-ds/tokens/react-native';

type SchemeChoice = 'system' | ThemeName;

const PREVIEW_HUES = ['blue', 'green', 'violet', 'amber', 'red', 'pink'] as const;
const DEPTHS = [0, 1, 2, 3, 4] as const;

function TokensPreview({
  choice,
  onSelectChoice,
}: {
  choice: SchemeChoice;
  onSelectChoice: (next: SchemeChoice) => void;
}) {
  const tokens = useTokens();
  const { colors, spacing, radius, borderWidth, hues } = tokens;

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.page }]}>
      <StatusBar style={tokens.theme === 'dark' ? 'light' : 'dark'} />
      <ScrollView
        contentContainerStyle={{
          padding: spacing['4'],
          gap: spacing['4'],
        }}
      >
        <View style={styles.header}>
          <View>
            <Text variant="heading" weight="semibold">
              base-ds tokens
            </Text>
            <Text variant="caption" tone="ink-subtle">
              Active scheme: {tokens.theme}
            </Text>
          </View>
          <View
            style={[
              styles.segmented,
              {
                backgroundColor: tokens.surface(1),
                borderColor: colors.edgeMuted,
                borderWidth: borderWidth.ios,
                borderRadius: radius.lg,
                padding: spacing['0.5'],
                gap: spacing['0.5'],
              },
            ]}
          >
            {(['system', 'dark', 'light'] as const).map((option) => {
              const active = choice === option;
              return (
                <Pressable
                  key={option}
                  onPress={() => onSelectChoice(option)}
                  style={{
                    paddingHorizontal: spacing['2'],
                    paddingVertical: spacing['1'],
                    borderRadius: radius.md,
                    backgroundColor: active ? colors.selected : 'transparent',
                  }}
                >
                  <Text variant="caption" tone={active ? 'accent' : 'ink-muted'}>
                    {option}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View
          style={{
            backgroundColor: tokens.surface(1),
            borderColor: colors.edgeMuted,
            borderWidth: borderWidth.ios,
            borderRadius: radius.xl,
            padding: spacing['3'],
            gap: spacing['2'],
          }}
        >
          <Text variant="caption" weight="medium" tone="ink-subtle">
            SURFACES (DEPTH 0–4)
          </Text>
          <View style={[styles.row, { gap: spacing['2'] }]}>
            {DEPTHS.map((depth) => (
              <View
                key={depth}
                style={[
                  styles.surfaceBox,
                  {
                    backgroundColor: tokens.surface(depth),
                    borderColor: colors.edge,
                    borderWidth: borderWidth.ios,
                    borderRadius: radius.md,
                    padding: spacing['2'],
                  },
                ]}
              >
                <Text variant="caption" tone="ink-muted">
                  {depth}
                </Text>
              </View>
            ))}
          </View>
        </View>

        <View
          style={{
            backgroundColor: tokens.surface(1),
            borderColor: colors.edgeMuted,
            borderWidth: borderWidth.ios,
            borderRadius: radius.xl,
            padding: spacing['3'],
            gap: spacing['1.5'],
          }}
        >
          <Text variant="caption" weight="medium" tone="ink-subtle">
            INK HIERARCHY
          </Text>
          <Text variant="body" tone="ink">
            Primary ink — body copy and titles
          </Text>
          <Text variant="label" weight="regular" tone="ink-muted">
            Muted ink — supporting descriptions
          </Text>
          <Text variant="caption" tone="ink-subtle">
            Subtle ink — labels and metadata
          </Text>
          <Text variant="caption" tone="ink-disabled">
            Disabled ink — unavailable controls
          </Text>
        </View>

        <View
          style={{
            backgroundColor: tokens.surface(2),
            borderColor: colors.edgeMuted,
            borderWidth: borderWidth.ios,
            borderRadius: radius.xl,
            padding: spacing['3'],
            gap: spacing['2'],
          }}
        >
          <Text variant="caption" weight="medium" tone="ink-subtle">
            ACCENT & HUES ({HUE_NAMES.length} SHARED)
          </Text>
          <View style={[styles.wrapRow, { gap: spacing['2'] }]}>
            <View
              style={{
                backgroundColor: colors.accentBg,
                borderRadius: radius.full,
                paddingHorizontal: spacing['3'],
                paddingVertical: spacing['1'],
              }}
            >
              <Text variant="caption" weight="medium" tone="accent">
                accent
              </Text>
            </View>
            {PREVIEW_HUES.map((hue) => (
              <View
                key={hue}
                style={{
                  backgroundColor: hues[hue].bg,
                  borderRadius: radius.full,
                  paddingHorizontal: spacing['3'],
                  paddingVertical: spacing['1'],
                }}
              >
                <Text variant="caption" weight="medium" tone={hue}>
                  {hue}
                </Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

export default function App() {
  const [choice, setChoice] = useState<SchemeChoice>('system');
  return (
    <SafeAreaProvider>
      <ThemeProvider theme={choice === 'system' ? undefined : choice}>
        <TokensPreview choice={choice} onSelectChoice={setChoice} />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  segmented: { flexDirection: 'row', alignItems: 'center' },
  row: { flexDirection: 'row' },
  wrapRow: { flexDirection: 'row', flexWrap: 'wrap' },
  surfaceBox: { flex: 1, alignItems: 'center', justifyContent: 'center', height: 48 },
});
