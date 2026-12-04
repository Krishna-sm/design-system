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

const INSET_DEPTH: Record<Depth, Depth> = {
  0: 0,
  1: 0,
  2: 1,
  3: 2,
  4: 3,
};

type ThemeContextValue = ResolvedThemeTokens & {
  surface: (depth?: Depth) => string;
  inset: (depth?: Depth) => string;
};

const makeValue = (theme: ThemeName): ThemeContextValue => {
  const base = getTokensForTheme(theme);
  return {
    ...base,
    surface: (depth: Depth = 0) => base.surfaces[depth],
    inset: (depth: Depth = 0) => base.surfaces[INSET_DEPTH[depth]],
  };
};

const THEME_VALUES: Record<ThemeName, ThemeContextValue> = {
  dark: makeValue('dark'),
  light: makeValue('light'),
};

const TokensContext = createContext<ThemeContextValue>(THEME_VALUES.dark);

export type ThemeProviderProps = {
  theme?: ThemeName;
  children?: ReactNode;
};

export function ThemeProvider({ theme, children }: ThemeProviderProps) {
  const systemScheme = useColorScheme();
  const resolvedTheme: ThemeName = theme ?? (systemScheme === 'light' ? 'light' : 'dark');
  return <TokensContext value={THEME_VALUES[resolvedTheme]}>{children}</TokensContext>;
}

export function useTokens(): ThemeContextValue {
  return useContext(TokensContext);
}
