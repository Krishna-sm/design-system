import { createContext, type ReactNode, useContext } from 'react';
import { useColorScheme } from 'react-native';
import {
  getTokensForTheme,
  type ResolvedThemeTokens,
  type ThemeName,
} from '../generated/tokens.native.ts';

export type { ResolvedThemeTokens, ThemeName };
export { getTokensForTheme, nativeTokens } from '../generated/tokens.native.ts';

export type Depth = 0 | 1 | 2 | 3 | 4;

type ThemeContextValue = ResolvedThemeTokens & {
  /** Returns the surface color at a Layer depth (0..4, clamped). */
  surface: (depth?: Depth) => string;
  /** Returns the inset surface color below a Layer depth (0..4, clamped). */
  inset: (depth?: Depth) => string;
};

const clampDepth = (depth: number): Depth => Math.min(4, Math.max(0, depth)) as Depth;

const makeValue = (theme: ThemeName): ThemeContextValue => {
  const base = getTokensForTheme(theme);
  return {
    ...base,
    surface: (depth: Depth = 0) => base.surfaces[clampDepth(depth)],
    inset: (depth: Depth = 0) => base.surfaces[clampDepth(depth - 1)],
  };
};

const TokensContext = createContext<ThemeContextValue>(makeValue('dark'));

export type ThemeProviderProps = {
  /** Override OS color scheme (`useColorScheme()`). */
  theme?: ThemeName;
  children?: ReactNode;
};

/**
 * Provides resolved `@base-ds/tokens` values keyed on React Native's `useColorScheme()`.
 */
export function ThemeProvider({ theme, children }: ThemeProviderProps) {
  const systemScheme = useColorScheme();
  const resolvedTheme: ThemeName = theme ?? (systemScheme === 'light' ? 'light' : 'dark');
  return <TokensContext value={makeValue(resolvedTheme)}>{children}</TokensContext>;
}

/** Reads the active theme's resolved design tokens inside a `ThemeProvider`. */
export function useTokens(): ThemeContextValue {
  return useContext(TokensContext);
}
