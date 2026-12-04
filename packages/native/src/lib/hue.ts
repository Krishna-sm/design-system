import { HUE_NAMES, type HueName } from '@base-ds/tokens';

export { HUE_NAMES as HUES, type HueName as Hue };

/**
 * A stable hue for a string (FNV-1a over its char codes): the same name gets
 * the same color everywhere, with nothing stored.
 */
export function getHashedPaletteColor(value: string): HueName;
export function getHashedPaletteColor<const Color extends string>(
  value: string,
  options: { palette: readonly [Color, ...Color[]] }
): Color;
export function getHashedPaletteColor(
  value: string,
  options?: { palette: readonly string[] }
): string {
  const palette = options?.palette ?? HUE_NAMES;
  let hash = 0x811c9dc5;
  for (let i = 0; i < value.length; i++) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return palette[(hash >>> 0) % palette.length] as string;
}

export const hashHue = (seed: string): HueName => getHashedPaletteColor(seed);
