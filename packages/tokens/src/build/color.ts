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

  // Zero-alpha inputs have powerless channels in CSS Color 4, so carry the opaque side's color.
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

  const l = (wA * alphaA * a.l + wB * alphaB * b.l) / outAlpha;
  const c = (wA * alphaA * a.c + wB * alphaB * b.c) / outAlpha;

  const hueA = a.c > 1e-5 && a.h !== undefined ? a.h : undefined;
  const hueB = b.c > 1e-5 && b.h !== undefined ? b.h : undefined;

  let h: number | undefined;
  if (hueA === undefined && hueB === undefined) {
    h = undefined;
  } else if (hueA !== undefined && hueB === undefined) {
    h = hueA;
  } else if (hueA === undefined && hueB !== undefined) {
    h = hueB;
  } else if (hueA !== undefined && hueB !== undefined) {
    const h1 = ((hueA % 360) + 360) % 360;
    const h2 = ((hueB % 360) + 360) % 360;
    let diff = h2 - h1;
    if (diff > 180) diff -= 360;
    if (diff < -180) diff += 360;
    h = (h1 + wB * diff + 360) % 360;
  }

  return { mode: 'oklch', l, c, h, alpha: outAlpha };
}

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
