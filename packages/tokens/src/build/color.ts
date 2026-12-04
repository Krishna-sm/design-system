import { converter, parse, toGamut, type Oklch, type Rgb } from 'culori';

const toOklch = converter('oklch');
const toRgbRaw = converter('rgb');
const gamutMapToRgb = toGamut('rgb', 'oklch');

export type ColorValue = {
  mode: 'oklch';
  l: number;
  c: number;
  h: number | undefined;
  alpha: number;
};

export const TRANSPARENT_COLOR: ColorValue = {
  mode: 'oklch',
  l: 0,
  c: 0,
  h: undefined,
  alpha: 0,
};

/** Parse a CSS color literal (`oklch(...)`, `white`, `transparent`, etc.) into ColorValue. */
export function parseCssColor(css: string): ColorValue {
  const trimmed = css.trim();
  if (trimmed === 'transparent') return TRANSPARENT_COLOR;
  const parsed = parse(trimmed);
  if (!parsed) {
    throw new Error(`Unable to parse CSS color: ${css}`);
  }
  const ok = toOklch(parsed) as Oklch;
  return {
    mode: 'oklch',
    l: ok.l ?? 0,
    c: ok.c ?? 0,
    h: ok.h,
    alpha: ok.alpha ?? 1,
  };
}

/**
 * Mix two colors according to CSS Color 4 `color-mix(in <space>, a p%, b)`.
 * - Handles `transparent` (alpha === 0) without darkening toward black.
 * - Handles achromatic hues (`c ~ 0` or `h === undefined`) as powerless/missing.
 * - Interpolates polar hue along the shorter arc in `oklch`.
 */
export function mixColors(
  space: 'oklch' | 'srgb',
  a: ColorValue,
  p: number,
  b: ColorValue
): ColorValue {
  const wA = p / 100;
  const wB = 1 - wA;
  const alphaA = a.alpha;
  const alphaB = b.alpha;
  const outAlpha = wA * alphaA + wB * alphaB;

  if (outAlpha <= 1e-6) {
    return TRANSPARENT_COLOR;
  }

  // When one side is fully transparent, its color channels are powerless per CSS Color 4.
  if (alphaA <= 1e-6) {
    return { ...b, alpha: outAlpha };
  }
  if (alphaB <= 1e-6) {
    return { ...a, alpha: outAlpha };
  }

  if (space === 'srgb') {
    const rgbA = toRgbRaw(a) as Rgb;
    const rgbB = toRgbRaw(b) as Rgb;
    const r = (wA * alphaA * rgbA.r + wB * alphaB * rgbB.r) / outAlpha;
    const g = (wA * alphaA * rgbA.g + wB * alphaB * rgbB.g) / outAlpha;
    const bl = (wA * alphaA * rgbA.b + wB * alphaB * rgbB.b) / outAlpha;
    const mixedOk = toOklch({ mode: 'rgb', r, g, b: bl, alpha: outAlpha }) as Oklch;
    return {
      mode: 'oklch',
      l: mixedOk.l ?? 0,
      c: mixedOk.c ?? 0,
      h: mixedOk.h,
      alpha: outAlpha,
    };
  }

  // OKLCH premultiplied interpolation
  const l = (wA * alphaA * a.l + wB * alphaB * b.l) / outAlpha;
  const c = (wA * alphaA * a.c + wB * alphaB * b.c) / outAlpha;

  const aChromatic = a.c > 1e-5 && a.h !== undefined;
  const bChromatic = b.c > 1e-5 && b.h !== undefined;

  let h: number | undefined;
  if (!aChromatic && !bChromatic) {
    h = undefined;
  } else if (aChromatic && !bChromatic) {
    h = a.h;
  } else if (!aChromatic && bChromatic) {
    h = b.h;
  } else {
    let h1 = a.h! % 360;
    let h2 = b.h! % 360;
    if (h1 < 0) h1 += 360;
    if (h2 < 0) h2 += 360;
    let diff = h2 - h1;
    if (diff > 180) diff -= 360;
    if (diff < -180) diff += 360;
    h = (h1 + wB * diff + 360) % 360;
  }

  return { mode: 'oklch', l, c, h, alpha: outAlpha };
}

/** Apply relative OKLCH transform (`l` override/cap and/or `alpha` override). */
export function applyRelativeOklch(
  base: ColorValue,
  opts: { l?: 'l' | number | { minCap: number }; alpha?: number }
): ColorValue {
  let nextL = base.l;
  if (typeof opts.l === 'number') {
    nextL = opts.l;
  } else if (typeof opts.l === 'object') {
    nextL = Math.min(base.l, opts.l.minCap);
  }
  const nextAlpha = opts.alpha !== undefined ? opts.alpha : base.alpha;
  return {
    mode: 'oklch',
    l: nextL,
    c: base.c,
    h: base.h,
    alpha: nextAlpha,
  };
}

const clampByte = (v: number) => Math.max(0, Math.min(255, Math.round(v * 255)));
const toHexByte = (n: number) => n.toString(16).padStart(2, '0');

/**
 * Format a resolved ColorValue into `#rrggbb` (when opaque) or `rgba(r, g, b, a)`.
 * Maps out-of-gamut OKLCH colors into sRGB via CSS Color 4 OKLCH chroma reduction.
 */
export function formatNativeColor(color: ColorValue): string {
  if (color.alpha <= 1e-6) {
    return 'rgba(0, 0, 0, 0)';
  }
  const rgb = gamutMapToRgb({
    mode: 'oklch',
    l: color.l,
    c: color.c,
    h: color.h ?? 0,
    alpha: color.alpha,
  }) as Rgb;

  const r = clampByte(rgb.r);
  const g = clampByte(rgb.g);
  const b = clampByte(rgb.b);
  const alpha = Math.max(0, Math.min(1, color.alpha));

  if (alpha >= 0.9995) {
    return `#${toHexByte(r)}${toHexByte(g)}${toHexByte(b)}`;
  }

  const roundedAlpha = Number(alpha.toFixed(4));
  return `rgba(${r}, ${g}, ${b}, ${roundedAlpha})`;
}
