/**
 * Non-color scales: typography, spacing, sidebar geometry, mobile chrome,
 * radii, border widths, z-index bands, and shadows.
 */

export const REM_BASE_PX = 16;

export const FONT_FAMILIES = {
  sans: '-apple-system, BlinkMacSystemFont, "Inter Variable", Roboto, "Helvetica Neue", Arial, "Noto Sans", sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", "Noto Color Emoji"',
  serif: '"Playfair Display Variable", ui-serif, Georgia, Cambria, "Times New Roman", Times, serif',
  mono: '"Roboto Mono Variable",  monospace',
} as const;

export const NATIVE_FONT_FAMILIES = {
  sans: 'System',
  serif: 'Georgia',
  mono: 'Menlo',
} as const;

export const TYPE_SCALE = {
  xxs: { rem: 0.625, fontSize: 10, lineHeight: 14 },
  xs: { rem: 0.75, fontSize: 12, lineHeight: 16 },
  sm: { rem: 0.875, fontSize: 14, lineHeight: 20, cssLineHeight: 'calc(1.25 / 0.875)' },
  base: { rem: 0.9375, fontSize: 15, lineHeight: 24, cssLineHeight: 'calc(1.5 / 0.9375)' },
  lg: { rem: 1.125, fontSize: 18, lineHeight: 28 },
  xl: { rem: 1.25, fontSize: 20, lineHeight: 28 },
  '2xl': { rem: 1.5, fontSize: 24, lineHeight: 32 },
} as const;

/** Tailwind 4px (`0.25rem`) steps used across the design system. */
export const SPACING = {
  '0.5': 2,
  '1': 4,
  '1.5': 6,
  '2': 8,
  '3': 12,
  '4': 16,
  '6': 24,
  '8': 32,
} as const;

export const SIDEBAR_GEOMETRY = {
  gutter: { cssVar: '--sidebar-gutter', rem: 0.5, px: 8 },
  itemInset: { cssVar: '--sidebar-item-inset', rem: 0.5, px: 8 },
  iconSlot: { cssVar: '--sidebar-icon-slot', rem: 1.25, px: 20 },
  iconSize: { cssVar: '--sidebar-icon-size', rem: 1, px: 16 },
  controlSize: { cssVar: '--sidebar-control-size', rem: 1.5, px: 24, touchRem: 2.25, touchPx: 36 },
  rowHeight: { cssVar: '--sidebar-row-height', rem: 2, px: 32 },
  rowGap: { cssVar: '--sidebar-row-gap', rem: 0.125, px: 2 },
  labelGap: { cssVar: '--sidebar-label-gap', rem: 0.375, px: 6 },
  sectionGap: { cssVar: '--sidebar-section-gap', rem: 1.5, px: 24 },
  sectionContentGap: { cssVar: '--sidebar-section-content-gap', rem: 0.25, px: 4 },
  sidepanelLabelWidth: { cssVar: '--sidepanel-label-width', rem: 5.5, px: 88 },
} as const;

export const MOBILE_CHROME = {
  gutter: 12,
  gap: 12,
  buttonSize: 46,
  iconSize: 27,
} as const;

export const RADIUS = {
  sm: 4,
  md: 6,
  lg: 8,
  xl: 12,
  full: 999,
} as const;

export const BORDER_WIDTH = {
  hairline: 0.5,
  ios: 1,
} as const;

export const Z_INDEX = {
  mainViewLayout: 0,
  userHighlight: 1,
  annotationLayer: 2,
  splitHeaderContent: 3,
  placeable: 4,
  highlightMenu: 5,
  viewerDefinitionLookup: 6,
  popupViewer: 7,
  simpleSearch: 8,
  signUpBanner: 18,
  viewerDocumentLoadingSpinner: 19,
  anchoredControls: 20,
  itemOptionsMenu: 22,
  mobileSearch: 23,
  mobileNavBar: 24,
  splitPanelChrome: 30,
  float: 90,
  modalOverlay: 100,
  modal: 110,
  modalContent: 120,
  drag: 130,
  actionMenu: 150,
  toolTip: 200,
  nestedActionMenu: 205,
  customCursorTooltip: 210,
  toastRegion: 250,
} as const;

export const SHADOWS = {
  menu: {
    css: '0 8px 24px -16px rgb(0 0 0 / 0.24), 0 2px 8px -6px rgb(0 0 0 / 0.18)',
    native: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.24,
      shadowRadius: 16,
      elevation: 6,
    },
  },
} as const;
