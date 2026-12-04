/**
 * Step 1 of 3: raw palette colors.
 *
 * Gray and periwinkle steps name their OKLCH lightness in per-mille (`gray-280`
 * is `oklch(0.28 0 0)`). Hues come in two sets: `-750` sits on dark surfaces
 * (lightness 0.75, chroma 0.2, only the hue turns), `-500` is Tailwind's 500
 * step for light surfaces.
 */

export const GRAY_PALETTE = {
  'gray-0': 'oklch(0 0 0)',
  'gray-160': 'oklch(0.16 0 0)',
  'gray-180': 'oklch(0.18 0 0)',
  'gray-230': 'oklch(0.23 0 0)',
  'gray-250': 'oklch(0.25 0 0)',
  'gray-280': 'oklch(0.28 0 0)',
  'gray-400': 'oklch(0.4 0 0)',
  'gray-450': 'oklch(0.45 0 0)',
  'gray-530': 'oklch(0.53 0 0)',
  'gray-550': 'oklch(0.55 0 0)',
  'gray-630': 'oklch(0.63 0 0)',
  'gray-700': 'oklch(0.7 0 0)',
  'gray-750': 'oklch(0.75 0 0)',
  'gray-830': 'oklch(0.83 0 0)',
  'gray-910': 'oklch(0.91 0 0)',
  'gray-920': 'oklch(0.92 0 0)',
  'gray-964': 'oklch(0.964 0 0)',
  'gray-970': 'oklch(0.97 0 0)',
  'gray-1000': 'oklch(1 0 0)',
} as const;

export const PERIWINKLE_PALETTE = {
  'periwinkle-480': 'oklch(0.48 0.15 255deg)',
  'periwinkle-700': 'oklch(0.7 0.15 255deg)',
} as const;

export const HUE_NAMES = [
  'red',
  'orange',
  'amber',
  'yellow',
  'lime',
  'green',
  'teal',
  'cyan',
  'blue',
  'violet',
  'purple',
  'pink',
] as const;

export type HueName = (typeof HUE_NAMES)[number];

export const DARK_HUE_PALETTE = {
  'red-750': 'oklch(0.75 0.2 25.331deg)',
  'orange-750': 'oklch(0.75 0.2 47.604deg)',
  'amber-750': 'oklch(0.75 0.2 70.08deg)',
  'yellow-750': 'oklch(0.75 0.2 86.047deg)',
  'lime-750': 'oklch(0.75 0.2 130.85deg)',
  'green-750': 'oklch(0.75 0.2 149.579deg)',
  'teal-750': 'oklch(0.75 0.2 182.503deg)',
  'cyan-750': 'oklch(0.75 0.2 215.221deg)',
  'blue-750': 'oklch(0.75 0.2 259.815deg)',
  'violet-750': 'oklch(0.75 0.2 292.717deg)',
  'purple-750': 'oklch(0.75 0.2 303.9deg)',
  'pink-750': 'oklch(0.75 0.2 354.308deg)',
} as const;

export const LIGHT_HUE_PALETTE = {
  'red-500': 'oklch(63.7% 0.237 25.331)',
  'orange-500': 'oklch(70.5% 0.213 47.604)',
  'amber-500': 'oklch(76.9% 0.188 70.08)',
  'yellow-500': 'oklch(79.5% 0.184 86.047)',
  'lime-500': 'oklch(76.8% 0.233 130.85)',
  'green-500': 'oklch(72.3% 0.219 149.579)',
  'teal-500': 'oklch(71.05% 0.1276 181.6)',
  'cyan-500': 'oklch(79.06% 0.1438 215.2)',
  'blue-500': 'oklch(62.3% 0.214 259.815)',
  'violet-500': 'oklch(60.6% 0.25 292.717)',
  'purple-500': 'oklch(62.7% 0.265 303.9)',
  'pink-500': 'oklch(65.6% 0.241 354.308)',
} as const;

export const PALETTE = {
  ...GRAY_PALETTE,
  ...PERIWINKLE_PALETTE,
  ...DARK_HUE_PALETTE,
  ...LIGHT_HUE_PALETTE,
} as const;

export type PaletteToken = keyof typeof PALETTE;
