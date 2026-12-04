import { createContext, type ReactNode, useContext } from 'react';

type StyledContextProviderProps<T> = {
  value: T;
  children?: ReactNode;
};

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
