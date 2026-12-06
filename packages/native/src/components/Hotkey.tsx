import { Platform, StyleSheet, View, type ViewProps } from 'react-native';
import { useTokens } from '@base-ds/tokens/react-native';
import { Text } from './Text.tsx';

export const HOTKEY_VARIANTS = ['keycap', 'inline'] as const;
export type HotkeyVariant = (typeof HOTKEY_VARIANTS)[number];

const MODIFIER_GLYPHS = '⌘⇧⌥⌃';

const MAC: Record<string, string> = {
  mod: '⌘',
  meta: '⌘',
  cmd: '⌘',
  ctrl: '⌃',
  alt: '⌥',
  opt: '⌥',
  shift: '⇧',
};

const OTHER: Record<string, string> = {
  mod: 'Ctrl',
  meta: 'Win',
  cmd: 'Ctrl',
  ctrl: 'Ctrl',
  alt: 'Alt',
  opt: 'Alt',
  shift: 'Shift',
};

const NAMED: Record<string, string> = {
  enter: '↵',
  return: '↵',
  escape: 'Esc',
  esc: 'Esc',
  backspace: '⌫',
  delete: '⌦',
  tab: '⇥',
  space: 'Space',
  arrowup: '↑',
  arrowdown: '↓',
  arrowleft: '←',
  arrowright: '→',
};

function isApplePlatform() {
  return Platform.OS === 'ios' || Platform.OS === 'macos';
}

/**
 * Splits a shortcut into the keys a person presses, for this platform.
 * Accepts `mod+shift+k` (`mod` resolves to `⌘` on Apple platforms and `Ctrl`
 * elsewhere) or glyph strings such as `⌘K`.
 */
export function hotkeyKeys(shortcut: string): string[] {
  const names = isApplePlatform() ? MAC : OTHER;
  const tokens = shortcut.length > 1 && shortcut.includes('+') ? shortcut.split('+') : [shortcut];
  return tokens.flatMap((token) => {
    const key = token.trim().toLowerCase();
    const named = names[key] ?? NAMED[key];
    if (named) return [named];
    const glyphs = Array.from(token.trim());
    const split = glyphs.findIndex((char) => !MODIFIER_GLYPHS.includes(char));
    if (split <= 0) return [key.length === 1 ? key.toUpperCase() : token.trim()];
    return [...glyphs.slice(0, split), glyphs.slice(split).join('').toUpperCase()];
  });
}

/** The shortcut formatted as one string for accessible labels. */
export function hotkeyText(shortcut: string): string {
  return hotkeyKeys(shortcut).join(isApplePlatform() ? '' : '+');
}

export type HotkeyProps = Omit<ViewProps, 'children'> & {
  shortcut: string;
  /** `keycap` draws each key in a small cap; `inline` renders bare glyphs. */
  variant?: HotkeyVariant;
  /**
   * Hidden on touch platforms (`ios` / `android`) by default. Pass `true` to
   * render in hardware-keyboard or Storybook preview contexts.
   */
  showOnTouch?: boolean;
};

/**
 * A keyboard shortcut indicator. Hidden by default on touch devices unless
 * `showOnTouch` is set.
 */
export function Hotkey({
  shortcut,
  variant = 'keycap',
  showOnTouch = false,
  style,
  ...props
}: HotkeyProps) {
  const tokens = useTokens();
  const isTouchPlatform = Platform.OS === 'ios' || Platform.OS === 'android';

  if (isTouchPlatform && !showOnTouch) {
    return null;
  }

  const keys = hotkeyKeys(shortcut);

  return (
    <View
      accessible
      accessibilityLabel={hotkeyText(shortcut)}
      {...props}
      style={[styles.row, { gap: tokens.spacing['0.5'] }, style]}
    >
      {keys.map((key, index) =>
        variant === 'keycap' ? (
          <View
            key={`${key}-${index}`}
            style={[
              styles.keycap,
              {
                borderColor: tokens.colors.edge,
                borderWidth: tokens.borderWidth.ios,
                borderRadius: tokens.radius.sm,
                backgroundColor: tokens.colors.surface,
                paddingHorizontal: tokens.spacing['1'],
              },
            ]}
          >
            <Text
              variant="caption"
              weight="medium"
              tone="ink-muted"
              style={{
                fontSize: tokens.typography.size.xxs.fontSize,
                lineHeight: tokens.typography.size.xxs.lineHeight,
              }}
            >
              {key}
            </Text>
          </View>
        ) : (
          <Text key={`${key}-${index}`} variant="caption" tone="ink-subtle">
            {key}
          </Text>
        )
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 0,
  },
  keycap: {
    height: 18,
    minWidth: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
