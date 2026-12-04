import { createContext, type ReactNode, useContext } from 'react';

export type StyledContextProviderProps<T> = {
  value: T;
  children?: ReactNode;
};

/**
 * Creates a typed, component-scoped style context following the gluestack-ui /
 * Tamagui parts pattern. Each component owns its own context so nested
 * components never inherit parent visual styles, and parts throw in dev when
 * rendered outside their root.
 */
export function createStyledContext<T>(componentName: string) {
  const Context = createContext<T | null>(null);

  function Provider({ value, children }: StyledContextProviderProps<T>) {
    return <Context value={value}>{children}</Context>;
  }

  function useStyle(): T {
    const value = useContext(Context);
    if (value === null) {
      throw new Error(`<${componentName}> part must be rendered inside <${componentName}>.`);
    }
    return value;
  }

  return [Provider, useStyle] as const;
}
