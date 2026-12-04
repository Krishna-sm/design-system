import type { HueName } from '@base-ds/tokens';
import type { ResolvedThemeTokens } from '@base-ds/tokens/react-native';

export const SEMANTIC_TEXT_TONES = [
  'ink',
  'ink-muted',
  'ink-subtle',
  'ink-extra-muted',
  'ink-placeholder',
  'ink-disabled',
  'accent',
  'success',
  'failure',
  'warning',
] as const;

export type SemanticTextTone = (typeof SEMANTIC_TEXT_TONES)[number];
export type TextTone = SemanticTextTone | HueName;

const TONE_COLOR_KEYS: Record<SemanticTextTone, keyof ResolvedThemeTokens['colors']> = {
  ink: 'ink',
  'ink-muted': 'inkMuted',
  'ink-subtle': 'inkSubtle',
  'ink-extra-muted': 'inkExtraMuted',
  'ink-placeholder': 'inkPlaceholder',
  'ink-disabled': 'inkDisabled',
  accent: 'accent',
  success: 'successInk',
  failure: 'failureInk',
  warning: 'warningInk',
};

/** Resolves a semantic or hue tone name to a theme-aware native color string. */
export function resolveToneColor(tokens: ResolvedThemeTokens, tone: TextTone = 'ink'): string {
  if (tone in TONE_COLOR_KEYS) {
    const key = TONE_COLOR_KEYS[tone as SemanticTextTone];
    return tokens.colors[key];
  }
  return tokens.hues[tone as HueName].ink;
}
