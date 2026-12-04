import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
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
  const { colors, typography, spacing, radius, borderWidth, hues } = tokens;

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
            <Text style={[typography.size.xl, styles.bold, { color: colors.ink }]}>
              base-ds tokens
            </Text>
            <Text style={[typography.size.xs, { color: colors.inkSubtle }]}>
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
                  <Text
                    style={[
                      typography.size.xs,
                      { color: active ? colors.accent : colors.inkMuted },
                    ]}
                  >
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
          <Text style={[typography.size.xs, styles.medium, { color: colors.inkSubtle }]}>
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
                <Text style={[typography.size.xs, { color: colors.inkMuted }]}>{depth}</Text>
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
          <Text style={[typography.size.xs, styles.medium, { color: colors.inkSubtle }]}>
            INK HIERARCHY
          </Text>
          <Text style={[typography.size.base, { color: colors.ink }]}>
            Primary ink — body copy and titles
          </Text>
          <Text style={[typography.size.sm, { color: colors.inkMuted }]}>
            Muted ink — supporting descriptions
          </Text>
          <Text style={[typography.size.xs, { color: colors.inkSubtle }]}>
            Subtle ink — labels and metadata
          </Text>
          <Text style={[typography.size.xs, { color: colors.inkDisabled }]}>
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
          <Text style={[typography.size.xs, styles.medium, { color: colors.inkSubtle }]}>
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
              <Text style={[typography.size.xs, styles.medium, { color: colors.accentInk }]}>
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
                <Text style={[typography.size.xs, styles.medium, { color: hues[hue].ink }]}>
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
  bold: { fontWeight: '600' },
  medium: { fontWeight: '500' },
});
