import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import {
  COMPATIBILITY_COLOR_TOKENS,
  ENTITY_COLOR_TOKENS,
  LEGACY_ALIAS_COLOR_TOKENS,
  SEMANTIC_COLOR_TOKENS,
  THEME_COLOR_UTILITIES,
  UTILITY_COLOR_TOKENS,
  type DerivedColorEntry,
} from '../source/derived.ts';
import { ANIMATIONS, EASINGS } from '../source/motion.ts';
import {
  DARK_HUE_PALETTE,
  GRAY_PALETTE,
  LIGHT_HUE_PALETTE,
  PERIWINKLE_PALETTE,
} from '../source/palette.ts';
import {
  FONT_FAMILIES,
  MOBILE_CHROME,
  SHADOWS,
  SIDEBAR_GEOMETRY,
  TYPE_SCALE,
  Z_INDEX,
} from '../source/scale.ts';
import {
  THEME_EXTRAS,
  THEMES,
  type ColorExpr,
  type GlassThemeTokens,
  type ThemeRoleMap,
} from '../source/themes.ts';

function renderExpr(expr: ColorExpr): string {
  switch (expr.kind) {
    case 'palette':
      return `var(--${expr.token})`;
    case 'var':
      return `var(--${expr.name})`;
    case 'literal':
      return expr.css;
    case 'mix':
      return `color-mix(in ${expr.space}, ${renderExpr(expr.a)} ${expr.p}%, ${renderExpr(expr.b)})`;
    case 'relative': {
      const lPart =
        expr.l === 'l' || expr.l === undefined
          ? 'l'
          : typeof expr.l === 'number'
            ? String(expr.l)
            : `min(l, ${expr.l.minCap})`;
      const alphaPart = expr.alpha !== undefined ? ` / ${expr.alpha}` : '';
      return `oklch(from ${renderExpr(expr.from)} ${lPart} c h${alphaPart})`;
    }
  }
}

export function generatePaletteCss(): string {
  const renderGroup = (group: Record<string, string>) =>
    Object.entries(group)
      .map(([name, value]) => `  --${name}: ${value};`)
      .join('\n');

  return [
    '/* Step 1 of 3: the palette. Every raw color the system uses, and nothing else.',
    '   Components never read these; a theme (themes.css) assembles them into roles.',
    '',
    '   Gray and periwinkle steps name their OKLCH lightness in per-mille:',
    '   --gray-280 is oklch(0.28 0 0). Hues come in two sets: -750 sits on dark',
    '   surfaces (lightness 0.75, chroma 0.2, only the hue turns), -500 is',
    "   Tailwind's 500 step for light surfaces. */",
    ':root {',
    renderGroup(GRAY_PALETTE),
    '',
    renderGroup(PERIWINKLE_PALETTE),
    '',
    renderGroup(DARK_HUE_PALETTE),
    '',
    renderGroup(LIGHT_HUE_PALETTE),
    '}',
    '',
  ].join('\n');
}

function renderThemeBlock(roles: ThemeRoleMap): string {
  const keys = Object.keys(roles) as (keyof ThemeRoleMap)[];
  const groups: (keyof ThemeRoleMap)[][] = [
    [
      'surface-0',
      'surface-1',
      'surface-2',
      'surface-3',
      'surface-4',
      'content-0',
      'content-1',
      'content-2',
      'content-3',
      'content-4',
      'edge',
      'edge-muted',
    ],
    ['accent', 'accent-contrast'],
    [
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
    ],
    ['dialog', 'menu', 'composer', 'warning', 'chrome'],
  ];

  return groups
    .map((group) =>
      group
        .filter((k) => keys.includes(k))
        .map((k) => `  --${k}: ${renderExpr(roles[k])};`)
        .join('\n')
    )
    .join('\n\n');
}

export function generateThemesCss(): string {
  return [
    '/* Step 2 of 3: the themes. Each theme assigns palette colors to the roles',
    '   that differ between light and dark. tokens.css maps these roles to the',
    '   `--color-*` utilities and derives everything else (ink, hover, `-bg` tints).',
    '',
    '   The theme is set on <html>: `data-theme="dark"` (the default) or "light". */',
    ':root,',
    "[data-theme='dark'] {",
    '  color-scheme: dark;',
    '',
    renderThemeBlock(THEMES.dark),
    '}',
    '',
    "[data-theme='light'] {",
    '  color-scheme: light;',
    '',
    renderThemeBlock(THEMES.light),
    '}',
    '',
  ].join('\n');
}

function renderDerivedEntries(
  entries: readonly DerivedColorEntry[],
  opts?: { align?: number; suffixMap?: Record<string, string> }
): string {
  return entries
    .map((entry) => {
      const comment = entry.comment ? `  /* ${entry.comment} */\n` : '';
      const key = `--color-${entry.cssName}:`;
      const pad = opts?.align ? ' '.repeat(Math.max(1, opts.align - key.length)) : ' ';
      const suffix = opts?.suffixMap?.[entry.cssName] ?? '';
      return `${comment}  ${key}${pad}${renderExpr(entry.expr)};${suffix}`;
    })
    .join('\n');
}

function renderGlassBlock(glass: GlassThemeTokens, includeIsland: boolean): string {
  const lines = [
    `  --glass-tint: ${renderExpr(glass.tint)};`,
    `  --glass-shade-color: ${renderExpr(glass.shadeColor)};`,
    `  --glass-shadow-alpha: ${glass.shadowAlpha};`,
    `  --glass-highlight-base: ${glass.highlightBase}%;`,
    `  --glass-shade-base: ${glass.shadeBase}%;`,
    `  --glass-rim-strong-base: ${glass.rimStrongBase}%;`,
    `  --glass-rim-soft-base: ${glass.rimSoftBase}%;`,
    ...(glass.rimShadeBase === 0 && !includeIsland
      ? []
      : includeIsland && glass.rimShadeBase !== 0
        ? [
            `  /* A faint ink rim keeps white reflections legible on pale surfaces. */`,
            `  --glass-rim-shade-base: ${glass.rimShadeBase}%;`,
          ]
        : [`  --glass-rim-shade-base: ${glass.rimShadeBase}%;`]),
  ];

  if (includeIsland) {
    if (glass.rimShadeBase === 0) {
      lines.push('  /* Mobile chrome has a continuous rim with two diagonal reflections. */');
    }
    lines.push(
      `  --island-rim-strong: ${glass.islandRimStrong}%;`,
      `  --island-rim-soft: ${glass.islandRimSoft}%;`,
      `  --island-rim-faint: ${glass.islandRimFaint}%;`
    );
  }
  return lines.join('\n');
}

function renderCompatibilityBlock(): string {
  // Group into accent, 12 hues, then semantic status + alerts for exact parity.
  const lines: string[] = [];
  for (let i = 0; i < COMPATIBILITY_COLOR_TOKENS.length; i++) {
    const entry = COMPATIBILITY_COLOR_TOKENS[i]!;
    if (i === 3) lines.push('');
    if (i === 39) lines.push('');
    lines.push(`  --color-${entry.cssName}: ${renderExpr(entry.expr)};`);
  }
  return lines.join('\n');
}

function renderAnimationsBlock(): string {
  return ANIMATIONS.map((anim) => {
    const parts = [anim.keyframe, anim.cssDuration ?? `${anim.duration}ms`];
    if (anim.easing) parts.push(EASINGS[anim.easing].css);
    if (anim.infinite) parts.push('infinite');
    return `  --animate-${anim.cssName}: ${parts.join(' ')};`;
  }).join('\n');
}

export function generateTokensThemeStatic(): string {
  const entityFirst = ENTITY_COLOR_TOKENS.slice(0, 3);
  const entityRest = ENTITY_COLOR_TOKENS.slice(3);

  return [
    '/* static: emit every token, so stories and consumers can read any var(). */',
    '@theme static {',
    '  /* Reading sizes at a 16px root; rem units preserve accessibility scaling. */',
    `  --text-base: ${TYPE_SCALE.base.rem}rem;`,
    `  --text-base--line-height: ${TYPE_SCALE.base.cssLineHeight};`,
    `  --text-sm: ${TYPE_SCALE.sm.rem}rem;`,
    `  --text-sm--line-height: ${TYPE_SCALE.sm.cssLineHeight};`,
    '',
    '  /* Disable default tailwind color palette */',
    '   --color-*: initial;',
    '',
    '  /* Match the hairline borders: make the default `ring` a 0.5px ring.',
    '     Explicit widths (ring, ring-2, …) are left untouched. */',
    '  --default-ring-width: var(--app-ring-width);',
    '',
    '  /* Theme roles (themes.css), exposed as utilities. */',
    renderDerivedEntries(THEME_COLOR_UTILITIES),
    '',
    '  /* Semantic roles shared by both themes. Surface and inset resolve through',
    '     the nearest Layer. */',
    renderDerivedEntries(SEMANTIC_COLOR_TOKENS),
    '',
    '  /* Generated compatibility tokens. */',
    renderCompatibilityBlock(),
    '',
    '  /* Utility outputs. */',
    renderDerivedEntries(UTILITY_COLOR_TOKENS),
    '',
    '  /* Temporary compatibility aliases while component classes migrate. */',
    renderDerivedEntries(LEGACY_ALIAS_COLOR_TOKENS),
    '',
    '  /* Entity colors are aliases of the authored named palette. */',
    renderDerivedEntries(entityFirst, {
      align: 21,
      suffixMap: { 'comment-ink': ' /* scuffed */' },
    }),
    '',
    renderDerivedEntries(entityRest, { align: 21 }),
    '',
    '  /* Font families */',
    '  /* Apple devices get the system font (SF): `-apple-system` and',
    '     `BlinkMacSystemFont` only resolve on Apple platforms, so everywhere else',
    '     falls straight through to the bundled Inter. `system-ui` and "Segoe UI"',
    '     are deliberately absent so Windows never renders text in Segoe; the Segoe',
    '     entries at the end are emoji/symbol fallbacks only. */',
    `  --font-sans: ${FONT_FAMILIES.sans};`,
    `  --font-serif: ${FONT_FAMILIES.serif};`,
    `  --font-mono: ${FONT_FAMILIES.mono};`,
    `  --text-xxs: ${TYPE_SCALE.xxs.rem}rem;`,
    '',
    '  /* Animations */',
    renderAnimationsBlock(),
    '',
    '  /* Z-index scale — the single source of truth for stacking. Classes come',
    '     from these tokens (`--z-index-foo` -> `z-foo`).',
    '',
    '     Bands:',
    '       0- 99  in-page — viewer internals (0-19), app chrome (20-30),',
    '              floating widgets (90)',
    '     100-199  modal stack, drag previews, menus',
    '     200-299  always on top — tooltips, toasts',
    '',
    '     Raw `z-{n}` classes are only for elements inside a local stacking',
    '     context (an ancestor with its own z-index/isolate/transform), where the',
    "     value is relative to siblings and can't leak into this scale. Anything",
    "     stacking at page scope must use a token; don't add new raw page-scope",
    '     values. For a component family with internal layering, wrap the family',
    '     in one positioned `z-<token>` container: the wrapper slots the whole',
    '     family into this scale, and the inner raw z-{n} values become contained,',
    '     local ordering. */',
    '',
    '  /* ---- 0-99: in-page --------------------------------------------------- */',
    `  --z-index-main-view-layout: ${Z_INDEX.mainViewLayout};`,
    `  --z-index-user-highlight:   ${Z_INDEX.userHighlight};`,
    `  --z-index-annotation-layer: ${Z_INDEX.annotationLayer};`,
    "  /* Split-view header title strip. Local to the header's own stacking",
    '     context (Panel.Header is `z-split-panel-chrome` + relative), so a small',
    '     value suffices. */',
    `  --z-index-split-header-content: ${Z_INDEX.splitHeaderContent};`,
    `  --z-index-placeable:        ${Z_INDEX.placeable};`,
    `  --z-index-highlight-menu:   ${Z_INDEX.highlightMenu};`,
    `  --z-index-viewer-definition-lookup: ${Z_INDEX.viewerDefinitionLookup};`,
    `  --z-index-popup-viewer:             ${Z_INDEX.popupViewer};`,
    `  --z-index-simple-search:    ${Z_INDEX.simpleSearch};`,
    `  --z-index-sign-up-banner:  ${Z_INDEX.signUpBanner};`,
    `  --z-index-viewer-document-loading-spinner: ${Z_INDEX.viewerDocumentLoadingSpinner};`,
    '',
    '  /* In-page app chrome (20-30). */',
    '  /* Content-anchored floating controls (markdown table handles/menus/bars):',
    '     above the content they annotate, below app chrome. They mount in the',
    "     editor's local portal so its scroll and overflow clipping carry them",
    '     under the split header with the content; the family layers internally',
    '     with raw z-{n}. */',
    `  --z-index-anchored-controls: ${Z_INDEX.anchoredControls};`,
    `  --z-index-item-options-menu: ${Z_INDEX.itemOptionsMenu};`,
    '  /* Full-frame mobile search results sit below the mobile nav bar / float',
    '     host, so the search input and category tabs float over them. */',
    `  --z-index-mobile-search:     ${Z_INDEX.mobileSearch};`,
    `  --z-index-mobile-nav-bar:    ${Z_INDEX.mobileNavBar};`,
    "  /* Split panel header/side-panel chrome: above the panel's content and the",
    '     rest of the in-page chrome, below floating widgets. */',
    `  --z-index-split-panel-chrome: ${Z_INDEX.splitPanelChrome};`,
    '',
    '  /* App-level floating widgets (`z-float`: draggable call controls, incoming',
    '     calls). Above all other in-page content, below the modal stack. */',
    `  --z-index-float:          ${Z_INDEX.float};`,
    '',
    '  /* ---- 100-199: modal stack, drag previews, menus ----------------------- */',
    '  /* Anchored at 100 so nothing in-page can ever cover a modal. */',
    `  --z-index-modal-overlay: ${Z_INDEX.modalOverlay};`,
    `  --z-index-modal:         ${Z_INDEX.modal};`,
    `  --z-index-modal-content: ${Z_INDEX.modalContent};`,
    '  /* Drag previews render above whatever surface the drag started from. */',
    `  --z-index-drag:          ${Z_INDEX.drag};`,
    '  /* Dropdowns/popovers (`z-action-menu`). Above modal content so menus opened',
    '     from inside a modal render on top of it, below tooltips. */',
    `  --z-index-action-menu:   ${Z_INDEX.actionMenu};`,
    '',
    '  /* ---- 200-299: always on top ------------------------------------------ */',
    `  --z-index-tool-tip:      ${Z_INDEX.toolTip};`,
    '  /* Portaled controls opened from a tooltip/hover card must stack above the',
    '     surface that owns them. */',
    `  --z-index-nested-action-menu: ${Z_INDEX.nestedActionMenu};`,
    '  /* The PDF custom cursor dot must never hide under a hover tooltip. */',
    `  --z-index-custom-cursor-tooltip: ${Z_INDEX.customCursorTooltip};`,
    '  /* Toasts sit above everything (incl. full-screen modals) so they stay visible. */',
    `  --z-index-toast-region:  ${Z_INDEX.toastRegion};`,
    '',
    '  /* Soft drop shadow for floating menus/popovers (use the `shadow-menu` utility). */',
    `  --shadow-menu: ${SHADOWS.menu.css};`,
    '',
    '  /* Shared label column width for side-panel two-column grids so labels line',
    '     up across sub-panels (Details, Properties, ...). Consumers should use',
    '     `grid-cols-[var(--sidepanel-label-width,auto)_1fr]` so the column falls',
    "     back to auto when the variable isn't set. */",
    `  ${SIDEBAR_GEOMETRY.sidepanelLabelWidth.cssVar}: ${SIDEBAR_GEOMETRY.sidepanelLabelWidth.rem}rem;`,
    '}',
  ].join('\n');
}

export function generateTokensCss(templateCss: string): string {
  const sidebarVars = [
    `  ${SIDEBAR_GEOMETRY.gutter.cssVar}: ${SIDEBAR_GEOMETRY.gutter.rem}rem;`,
    `  ${SIDEBAR_GEOMETRY.itemInset.cssVar}: ${SIDEBAR_GEOMETRY.itemInset.rem}rem;`,
    `  ${SIDEBAR_GEOMETRY.iconSlot.cssVar}: ${SIDEBAR_GEOMETRY.iconSlot.rem}rem;`,
    `  ${SIDEBAR_GEOMETRY.iconSize.cssVar}: ${SIDEBAR_GEOMETRY.iconSize.rem}rem;`,
    `  ${SIDEBAR_GEOMETRY.controlSize.cssVar}: ${SIDEBAR_GEOMETRY.controlSize.rem}rem;`,
    `  ${SIDEBAR_GEOMETRY.rowHeight.cssVar}: ${SIDEBAR_GEOMETRY.rowHeight.rem}rem;`,
    `  ${SIDEBAR_GEOMETRY.rowGap.cssVar}: ${SIDEBAR_GEOMETRY.rowGap.rem}rem;`,
    `  ${SIDEBAR_GEOMETRY.labelGap.cssVar}: ${SIDEBAR_GEOMETRY.labelGap.rem}rem;`,
    `  ${SIDEBAR_GEOMETRY.sectionGap.cssVar}: ${SIDEBAR_GEOMETRY.sectionGap.rem}rem;`,
    `  ${SIDEBAR_GEOMETRY.sectionContentGap.cssVar}: ${SIDEBAR_GEOMETRY.sectionContentGap.rem}rem;`,
  ].join('\n');

  const mobileChromeVars = [
    `  /* Gutter shared by the full-frame mobile chrome: the dock row, header`,
    `     island strip, and accessory-region contributions all pad with this so`,
    `     their edges line up, and the bottom-chrome stack reuses it for its gap`,
    `     and bottom inset. Use \`px-(--mobile-chrome-gutter)\`. */`,
    `  --mobile-chrome-gutter: ${MOBILE_CHROME.gutter}px;`,
    `  /* Gap within the dock row: between its islands and between the buttons`,
    `     inside the compact dock island. */`,
    `  --mobile-chrome-gap: ${MOBILE_CHROME.gap}px;`,
    `  /* Dock buttons and touch-menu triggers; the compact dock island matches`,
    `     its height to this. */`,
    `  --mobile-chrome-button-size: ${MOBILE_CHROME.buttonSize}px;`,
    `  /* Icon inside a dock button / touch-menu trigger. */`,
    `  --mobile-chrome-icon-size: ${MOBILE_CHROME.iconSize}px;`,
  ].join('\n');

  const glassDark = renderGlassBlock(THEME_EXTRAS.dark.glass, true);
  const glassLight = renderGlassBlock(THEME_EXTRAS.light.glass, true);

  const touchControlSize = `  ${SIDEBAR_GEOMETRY.controlSize.cssVar}: ${SIDEBAR_GEOMETRY.controlSize.touchRem}rem;`;

  const darkThreadRail = [
    "html[data-theme='dark'] {",
    `  --color-thread-rail: color-mix(in oklch, var(--color-surface) ${THEME_EXTRAS.dark.threadRailSurfaceWeight}%, var(--color-ink));`,
    '}',
  ].join('\n');

  const avatarEdgeOverrides = [
    "[data-theme='dark'] {",
    `  --color-avatar-edge: ${renderExpr(THEME_EXTRAS.dark.avatarEdge)};`,
    '}',
    '',
    "[data-theme='light'] {",
    `  --color-avatar-edge: ${renderExpr(THEME_EXTRAS.light.avatarEdge)};`,
    '}',
  ].join('\n');

  return templateCss
    .replace('  /* {{SIDEBAR_VARS}} */', sidebarVars)
    .replace('  /* {{MOBILE_CHROME_VARS}} */', mobileChromeVars)
    .replace('  /* {{GLASS_DARK_VARS}} */', glassDark)
    .replace('  /* {{GLASS_LIGHT_VARS}} */', glassLight)
    .replace('/* {{THEME_STATIC}} */', generateTokensThemeStatic())
    .replace('  /* {{TOUCH_SIDEBAR_CONTROL_SIZE}} */', touchControlSize)
    .replace('/* {{DARK_THREAD_RAIL}} */', darkThreadRail)
    .replace('/* {{AVATAR_EDGE_OVERRIDES}} */', avatarEdgeOverrides);
}

export async function buildWebCss(options: {
  webStylesDir: string;
  templatePath: string;
}): Promise<void> {
  const { readFile } = await import('node:fs/promises');
  const templateCss = await readFile(options.templatePath, 'utf8');
  await mkdir(options.webStylesDir, { recursive: true });

  await Promise.all([
    writeFile(resolve(options.webStylesDir, 'palette.css'), generatePaletteCss(), 'utf8'),
    writeFile(resolve(options.webStylesDir, 'themes.css'), generateThemesCss(), 'utf8'),
    writeFile(resolve(options.webStylesDir, 'tokens.css'), generateTokensCss(templateCss), 'utf8'),
  ]);
}
