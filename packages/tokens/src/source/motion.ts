/**
 * Motion durations (ms) and cubic-bezier easing 4-tuples (`[x1, y1, x2, y2]`).
 * Covers `tokens.css` animations, `base-ui.css` drawer motion, and `chart/motion.ts`.
 */

export type CubicBezierTuple = readonly [number, number, number, number];

export const EASINGS = {
  standard: {
    css: 'cubic-bezier(0.16, 1, 0.3, 1)',
    tuple: [0.16, 1, 0.3, 1] as CubicBezierTuple,
  },
  easeOut: {
    css: 'ease-out',
    tuple: [0, 0, 0.58, 1] as CubicBezierTuple,
  },
  easeInOut: {
    css: 'ease-in-out',
    tuple: [0.42, 0, 0.58, 1] as CubicBezierTuple,
  },
  drawer: {
    css: 'cubic-bezier(0.32, 0.72, 0, 1)',
    tuple: [0.32, 0.72, 0, 1] as CubicBezierTuple,
  },
  mobileSheet: {
    css: 'cubic-bezier(0.22, 1, 0.36, 1)',
    tuple: [0.22, 1, 0.36, 1] as CubicBezierTuple,
  },
} as const;

export const DURATIONS_MS = {
  hover: 0,
  swipeOut: 100,
  menuOpen: 120,
  dialogOverlayOpen: 120,
  chartToggle: 120,
  collapse: 140,
  slideIn: 150,
  accordion: 150,
  dialogContentOpen: 160,
  dialogFullscreenOpen: 160,
  sheet: 200,
  chartChange: 240,
  mobileSheet: 340,
  chartEnter: 420,
  typingDot: 1000,
  indeterminateBar: 1100,
  todoPulse: 1600,
} as const;

export type AnimationTokenSpec = {
  cssName: string;
  keyframe: string;
  duration: number;
  cssDuration?: string;
  easing: keyof typeof EASINGS | null;
  infinite?: boolean;
};

export const ANIMATIONS: readonly AnimationTokenSpec[] = [
  { cssName: 'slide-in', keyframe: 'slideIn', duration: DURATIONS_MS.slideIn, easing: 'standard' },
  {
    cssName: 'menu-open',
    keyframe: 'menu-open',
    duration: DURATIONS_MS.menuOpen,
    easing: 'standard',
  },
  {
    cssName: 'dialog-overlay-open',
    keyframe: 'dialog-overlay-open',
    duration: DURATIONS_MS.dialogOverlayOpen,
    easing: 'easeOut',
  },
  {
    cssName: 'dialog-content-open',
    keyframe: 'dialog-content-open',
    duration: DURATIONS_MS.dialogContentOpen,
    easing: 'standard',
  },
  {
    cssName: 'dialog-fullscreen-open',
    keyframe: 'dialog-fullscreen-open',
    duration: DURATIONS_MS.dialogFullscreenOpen,
    easing: 'standard',
  },
  {
    cssName: 'typing-dot',
    keyframe: 'typing-dot',
    duration: DURATIONS_MS.typingDot,
    cssDuration: '1s',
    easing: null,
    infinite: true,
  },
  {
    cssName: 'swipe-out',
    keyframe: 'swipeOut',
    duration: DURATIONS_MS.swipeOut,
    easing: 'easeOut',
  },
  {
    cssName: 'swipe-out-left',
    keyframe: 'swipeOutLeft',
    duration: DURATIONS_MS.swipeOut,
    easing: 'easeOut',
  },
  {
    cssName: 'indeterminate-bar',
    keyframe: 'indeterminate-bar',
    duration: DURATIONS_MS.indeterminateBar,
    cssDuration: '1.1s',
    easing: 'easeInOut',
    infinite: true,
  },
  {
    cssName: 'todo-pulse',
    keyframe: 'todo-pulse',
    duration: DURATIONS_MS.todoPulse,
    cssDuration: '1.6s',
    easing: 'easeInOut',
    infinite: true,
  },
  {
    cssName: 'accordion-down',
    keyframe: 'accordion-down',
    duration: DURATIONS_MS.accordion,
    easing: 'easeOut',
  },
  {
    cssName: 'accordion-up',
    keyframe: 'accordion-up',
    duration: DURATIONS_MS.accordion,
    easing: 'easeOut',
  },
];
