import type { Decorator, Preview } from '@storybook/react-native';
import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import { StatusBar } from 'expo-status-bar';
import { type ReactNode, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ImperativeDialogHost } from '@base-ds/native/components/ImperativeDialog';
import { Text } from '@base-ds/native/components/Text';
import { type ThemeName, ThemeProvider, useTokens } from '@base-ds/tokens/react-native';

const memoryStorage = new Map<string, string>();
export const storybookStorage = {
  getItem: (key: string) => memoryStorage.get(key) ?? null,
  setItem: (key: string, value: string) => {
    memoryStorage.set(key, value);
  },
};

function StorySurface({
  theme,
  onToggleTheme,
  children,
}: {
  theme: ThemeName;
  onToggleTheme: () => void;
  children: ReactNode;
}) {
  const tokens = useTokens();

  return (
    <View style={[styles.surface, { backgroundColor: tokens.colors.page }]}>
      <StatusBar style={tokens.theme === 'dark' ? 'light' : 'dark'} />
      <View
        style={[
          styles.toolbar,
          {
            borderBottomColor: tokens.colors.edgeMuted,
            borderBottomWidth: tokens.borderWidth.hairline,
            paddingHorizontal: tokens.spacing['4'],
            paddingVertical: tokens.spacing['2'],
          },
        ]}
      >
        <Text variant="caption" tone="ink-subtle">
          Theme: {theme}
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Toggle theme"
          onPress={onToggleTheme}
          style={[
            styles.toggleButton,
            {
              backgroundColor: tokens.surface(1),
              borderColor: tokens.colors.edgeMuted,
              borderWidth: tokens.borderWidth.ios,
              borderRadius: tokens.radius.md,
              paddingHorizontal: tokens.spacing['2'],
              paddingVertical: tokens.spacing['1'],
            },
          ]}
        >
          <Text variant="caption" weight="medium" tone="ink">
            Switch to {theme === 'dark' ? 'light' : 'dark'}
          </Text>
        </Pressable>
      </View>
      <KeyboardAvoidingView
        style={styles.root}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          automaticallyAdjustKeyboardInsets
          contentContainerStyle={{
            padding: tokens.spacing['4'],
            gap: tokens.spacing['4'],
          }}
        >
          {children}
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

function ThemedDecorator({
  initialTheme,
  children,
}: {
  initialTheme: ThemeName;
  children: ReactNode;
}) {
  const [override, setOverride] = useState<ThemeName | null>(null);
  const activeTheme = override ?? initialTheme;

  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <ThemeProvider theme={activeTheme}>
          <BottomSheetModalProvider>
            <StorySurface
              theme={activeTheme}
              onToggleTheme={() => setOverride(activeTheme === 'dark' ? 'light' : 'dark')}
            >
              {children}
            </StorySurface>
            <ImperativeDialogHost />
          </BottomSheetModalProvider>
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const withTheme: Decorator = (Story, context) => {
  const globalTheme: ThemeName = context.globals.theme === 'light' ? 'light' : 'dark';
  return (
    <ThemedDecorator initialTheme={globalTheme}>
      <Story />
    </ThemedDecorator>
  );
};

const preview: Preview = {
  decorators: [withTheme],
  globalTypes: {
    theme: {
      description: 'Theme',
      toolbar: {
        title: 'Theme',
        icon: 'paintbrush',
        items: [
          { value: 'dark', title: 'Dark' },
          { value: 'light', title: 'Light' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: {
    theme: 'dark',
  },
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/,
      },
    },
  },
};

export default preview;

const styles = StyleSheet.create({
  root: { flex: 1 },
  surface: { flex: 1 },
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  toggleButton: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
