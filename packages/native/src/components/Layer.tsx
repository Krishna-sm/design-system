import type { Depth } from '@base-ds/tokens/react-native';
import { createContext, type ReactNode, useContext } from 'react';

export type { Depth };

const LayerContext = createContext<Depth>(0);

export function clampDepth(depth: number): Depth {
  return Math.min(4, Math.max(0, Math.round(depth))) as Depth;
}

export function useLayerDepth(): Depth {
  return useContext(LayerContext);
}

export type LayerProps = {
  children?: ReactNode;
  /** An absolute depth (`0..4`). Omit to inherit the parent's depth. */
  depth?: Depth;
  /** Steps added to the resolved depth, such as `1` to sit one step above the parent. */
  offset?: number;
};

/**
 * Marks a subtree with an absolute or parent-relative surface depth (`0..4`).
 * Renders no layout box of its own; descendant `Surface` and `Panel`
 * components read the active depth to step their background color.
 */
export function Layer({ depth, offset = 0, children }: LayerProps) {
  const parent = useContext(LayerContext);
  const resolved = clampDepth((depth ?? parent) + offset);
  return <LayerContext value={resolved}>{children}</LayerContext>;
}
