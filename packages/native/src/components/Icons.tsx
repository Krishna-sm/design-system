import type { ComponentType, ReactNode } from 'react';
import {
  ArrowRight,
  AudioLines,
  Ban,
  Bell,
  Box,
  BuildingComplex,
  Calendar,
  ChartBar,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  CircleExclamationPoint,
  CircleUser,
  Clock,
  Copy,
  Ellipsis,
  ExternalLink,
  Eye,
  EyeOff,
  File,
  FileText,
  Folder,
  Funnel,
  House,
  Image,
  Info,
  Italic,
  Keyboard,
  LayoutGrid,
  LetterB,
  Link,
  List,
  ListChecks,
  LoaderCircle,
  LogOut,
  type LucideIcon,
  type LucideProps,
  Mail,
  MailOpen,
  MessageCircle,
  MessageSquare,
  Minus,
  Pencil,
  Phone,
  Pin,
  Plus,
  RotateCcw,
  RotateCw,
  Search,
  Settings,
  Share,
  Share2,
  Sparkles,
  SquareCheck,
  Star,
  Table,
  Tag,
  Trash,
  TriangleExclamationPoint,
  Underline,
  User,
  Users,
  Video,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react-native';
import { type ResolvedThemeTokens, useTokens } from '@base-ds/tokens/react-native';
import { resolveToneColor, type TextTone } from '../lib/tones.ts';

export const DEFAULT_ICON_SIZE = 16;

export function resolveIconColor(
  tokens: ResolvedThemeTokens,
  { color, tone = 'ink' }: { color?: string; tone?: TextTone } = {}
): string {
  return color ?? resolveToneColor(tokens, tone);
}

export type IconComponent = ComponentType<LucideProps> | ComponentType<Omit<IconProps, 'as'>>;

export type IconProps = Omit<LucideProps, 'size' | 'color'> & {
  as: IconComponent;
  size?: number;
  color?: string;
  tone?: TextTone;
  accessibilityLabel?: string;
};

export function Icon({
  as: Component,
  size = DEFAULT_ICON_SIZE,
  color,
  tone = 'ink',
  accessibilityLabel,
  ...props
}: IconProps) {
  const tokens = useTokens();
  const resolvedColor = resolveIconColor(tokens, { color, tone });

  return (
    <Component
      size={size}
      color={resolvedColor}
      accessibilityLabel={accessibilityLabel}
      {...props}
    />
  );
}

type IconSpec = {
  glyph: LucideIcon;
  actions: readonly string[];
  description: string;
};

/**
 * Internal icon catalog with semantic metadata (kept unexported so consumers
 * only use `Icons.<Name>`).
 */
const ICON_SPECS = {
  ArrowRight: {
    glyph: ArrowRight,
    actions: ['next', 'submit', 'navigate', 'continue'],
    description: 'Forward navigation, submit trigger, or directional continuation.',
  },
  AudioLines: {
    glyph: AudioLines,
    actions: ['audio', 'voice', 'sound', 'recording'],
    description: 'Audio entity kind, voice clip, or sound recording.',
  },
  Ban: {
    glyph: Ban,
    actions: ['block', 'decline', 'disable', 'forbid'],
    description: 'Blocked, declined, or unavailable status indicator.',
  },
  Bell: {
    glyph: Bell,
    actions: ['notify', 'reminder', 'alert', 'subscribe'],
    description: 'Reminder entity kind or notification trigger.',
  },
  Box: {
    glyph: Box,
    actions: ['package', 'product', 'module', 'inventory'],
    description: 'Product, package, or inventory navigation item.',
  },
  BuildingComplex: {
    glyph: BuildingComplex,
    actions: ['company', 'organization', 'workspace', 'account'],
    description: 'Organization, company, or multi-unit account view.',
  },
  Calendar: {
    glyph: Calendar,
    actions: ['date', 'schedule', 'event', 'deadline'],
    description: 'Schedule view, date field, or due-date indicator.',
  },
  ChartBar: {
    glyph: ChartBar,
    actions: ['analytics', 'metrics', 'chart', 'report'],
    description: 'Analytics, metrics, or chart reporting tab.',
  },
  Check: {
    glyph: Check,
    actions: ['confirm', 'selected', 'complete', 'success'],
    description: 'Checked, selected, or completed state indicator.',
  },
  ChevronDown: {
    glyph: ChevronDown,
    actions: ['expand', 'select', 'dropdown', 'open'],
    description: 'Trigger affordance for selects, collapsibles, and dropdown menus.',
  },
  ChevronLeft: {
    glyph: ChevronLeft,
    actions: ['previous', 'back', 'collapse', 'paginate'],
    description: 'Previous page, back navigation, or left pagination control.',
  },
  ChevronRight: {
    glyph: ChevronRight,
    actions: ['next', 'submenu', 'expand', 'open'],
    description: 'Forward pagination, submenu trigger, or collapsed section toggle.',
  },
  CircleCheck: {
    glyph: CircleCheck,
    actions: ['valid', 'success', 'verified', 'resolved'],
    description: 'Success callout or verified input state.',
  },
  CircleExclamationPoint: {
    glyph: CircleExclamationPoint,
    actions: ['error', 'invalid', 'alert', 'failure'],
    description: 'Field validation error, failure toast, or danger notice.',
  },
  CircleUser: {
    glyph: CircleUser,
    actions: ['profile', 'account', 'avatar', 'person'],
    description: 'User profile or account navigation item.',
  },
  Clock: {
    glyph: Clock,
    actions: ['time', 'pending', 'followup', 'history'],
    description: 'Scheduled time, follow-up reminder, or pending duration.',
  },
  Copy: {
    glyph: Copy,
    actions: ['duplicate', 'clone', 'clipboard'],
    description: 'Duplicate item or copy content to clipboard.',
  },
  Ellipsis: {
    glyph: Ellipsis,
    actions: ['more', 'overflow', 'actions', 'menu'],
    description: 'Overflow menu trigger for secondary row or view actions.',
  },
  ExternalLink: {
    glyph: ExternalLink,
    actions: ['open-external', 'launch', 'outbound'],
    description: 'Open destination in a new tab or external application.',
  },
  Eye: {
    glyph: Eye,
    actions: ['show', 'reveal', 'view', 'visible'],
    description: 'Reveal masked value or toggle visibility on.',
  },
  EyeOff: {
    glyph: EyeOff,
    actions: ['hide', 'mask', 'obscure', 'private'],
    description: 'Hide revealed value or toggle visibility off.',
  },
  File: {
    glyph: File,
    actions: ['file', 'attachment', 'item'],
    description: 'Generic file entity kind.',
  },
  FileText: {
    glyph: FileText,
    actions: ['document', 'note', 'article', 'pdf'],
    description: 'Document, note, or PDF entity and detail view.',
  },
  Folder: {
    glyph: Folder,
    actions: ['directory', 'group', 'collection', 'organize'],
    description: 'Folder entity kind or project collection.',
  },
  Funnel: {
    glyph: Funnel,
    actions: ['filter', 'narrow', 'refine'],
    description: 'Filter popover or view-filtering menu action.',
  },
  House: {
    glyph: House,
    actions: ['home', 'overview', 'dashboard'],
    description: 'Home or top-level workspace view.',
  },
  Image: {
    glyph: Image,
    actions: ['photo', 'picture', 'media', 'graphic'],
    description: 'Image entity kind or visual media attachment.',
  },
  Info: {
    glyph: Info,
    actions: ['info', 'details', 'help', 'notice'],
    description: 'Informational callout or contextual guidance.',
  },
  Italic: {
    glyph: Italic,
    actions: ['italic', 'format', 'emphasis'],
    description: 'Italic text formatting toggle in editor toolbars.',
  },
  Keyboard: {
    glyph: Keyboard,
    actions: ['shortcuts', 'hotkeys', 'input'],
    description: 'Keyboard shortcuts reference or command help.',
  },
  LayoutGrid: {
    glyph: LayoutGrid,
    actions: ['grid', 'cards', 'view-mode'],
    description: 'Grid layout mode switch in view toolbars.',
  },
  LetterB: {
    glyph: LetterB,
    actions: ['bold', 'format', 'strong'],
    description: 'Bold text formatting toggle in editor toolbars.',
  },
  Link: {
    glyph: Link,
    actions: ['url', 'connect', 'copy-link', 'reference'],
    description: 'Hyperlink entity kind, URL attachment, or copy-link action.',
  },
  List: {
    glyph: List,
    actions: ['list', 'rows', 'view-mode'],
    description: 'List layout mode switch in view toolbars.',
  },
  ListChecks: {
    glyph: ListChecks,
    actions: ['tasks', 'checklist', 'todo'],
    description: 'Task list navigation item or checklist tab.',
  },
  LoaderCircle: {
    glyph: LoaderCircle,
    actions: ['loading', 'pending', 'spinner', 'progress'],
    description: 'Indeterminate loading spinner inside async buttons and toasts.',
  },
  LogOut: {
    glyph: LogOut,
    actions: ['sign-out', 'disconnect', 'exit'],
    description: 'Sign out of the active account session.',
  },
  Mail: {
    glyph: Mail,
    actions: ['email', 'inbox', 'message', 'unread'],
    description: 'Email address field, inbox item, or unread message.',
  },
  MailOpen: {
    glyph: MailOpen,
    actions: ['read', 'mark-read', 'opened'],
    description: 'Opened email or mark-as-read inbox action.',
  },
  MessageCircle: {
    glyph: MessageCircle,
    actions: ['chat', 'messages', 'conversation'],
    description: 'Chat or messaging navigation view.',
  },
  MessageSquare: {
    glyph: MessageSquare,
    actions: ['comment', 'note', 'feedback', 'thread'],
    description: 'Comment thread or inline discussion trigger.',
  },
  Minus: {
    glyph: Minus,
    actions: ['indeterminate', 'subtract', 'remove'],
    description: 'Indeterminate checkbox state or decrement control.',
  },
  Pencil: {
    glyph: Pencil,
    actions: ['edit', 'rename', 'compose'],
    description: 'Edit, rename, or inline modification action.',
  },
  Phone: {
    glyph: Phone,
    actions: ['call', 'telephone', 'dial'],
    description: 'Call entity kind or phone contact action.',
  },
  Pin: {
    glyph: Pin,
    actions: ['pin', 'sticky', 'bookmark'],
    description: 'Pin or unpin an item to keep it accessible.',
  },
  Plus: {
    glyph: Plus,
    actions: ['add', 'create', 'new'],
    description: 'Create new item or add entry action.',
  },
  RotateCcw: {
    glyph: RotateCcw,
    actions: ['undo', 'reset', 'revert'],
    description: 'Reset chart zoom or undo recent change.',
  },
  RotateCw: {
    glyph: RotateCw,
    actions: ['redo', 'refresh', 'repeat'],
    description: 'Redo previously undone action.',
  },
  Search: {
    glyph: Search,
    actions: ['search', 'find', 'lookup', 'query'],
    description: 'Search input adornment or command-palette lookup trigger.',
  },
  Settings: {
    glyph: Settings,
    actions: ['preferences', 'configure', 'options'],
    description: 'Workspace or application settings navigation.',
  },
  Share: {
    glyph: Share,
    actions: ['export', 'send', 'share'],
    description: 'System share sheet or export action.',
  },
  Share2: {
    glyph: Share2,
    actions: ['share', 'collaborate', 'invite'],
    description: 'Share resource or invite collaborators.',
  },
  Sparkles: {
    glyph: Sparkles,
    actions: ['ai', 'assist', 'smart', 'highlight'],
    description: 'Assistant feature or highlighted enhancement.',
  },
  SquareCheck: {
    glyph: SquareCheck,
    actions: ['task', 'done', 'todo', 'verify'],
    description: 'Task entity kind or completed checklist item.',
  },
  Star: {
    glyph: Star,
    actions: ['favorite', 'bookmark', 'feature'],
    description: 'Favorite or star an entity row.',
  },
  Table: {
    glyph: Table,
    actions: ['spreadsheet', 'grid', 'data'],
    description: 'Spreadsheet entity kind or tabular dataset.',
  },
  Tag: {
    glyph: Tag,
    actions: ['label', 'category', 'badge'],
    description: 'Tag, label, or categorization marker.',
  },
  Trash: {
    glyph: Trash,
    actions: ['delete', 'remove', 'discard'],
    description: 'Destructive delete or remove action.',
  },
  TriangleExclamationPoint: {
    glyph: TriangleExclamationPoint,
    actions: ['warning', 'caution', 'risk'],
    description: 'Warning callout or cautionary status indicator.',
  },
  Underline: {
    glyph: Underline,
    actions: ['underline', 'format'],
    description: 'Underline text formatting toggle in editor toolbars.',
  },
  User: {
    glyph: User,
    actions: ['person', 'assignee', 'owner'],
    description: 'Single user fallback avatar or assignee field.',
  },
  Users: {
    glyph: Users,
    actions: ['team', 'members', 'contacts', 'group'],
    description: 'Team, group, or multi-user contacts tab.',
  },
  Video: {
    glyph: Video,
    actions: ['video', 'recording', 'media'],
    description: 'Video entity kind or recorded media clip.',
  },
  X: {
    glyph: X,
    actions: ['close', 'dismiss', 'clear', 'cancel'],
    description: 'Close modal/chip, dismiss banner, or clear input value.',
  },
  ZoomIn: {
    glyph: ZoomIn,
    actions: ['zoom-in', 'magnify', 'enlarge'],
    description: 'Increase magnification in canvas or preview toolbars.',
  },
  ZoomOut: {
    glyph: ZoomOut,
    actions: ['zoom-out', 'shrink', 'reduce'],
    description: 'Decrease magnification in canvas or preview toolbars.',
  },
} as const satisfies Record<string, IconSpec>;

export type IconName = keyof typeof ICON_SPECS;

export type NativeIconProps = Omit<IconProps, 'as'>;

export type NativeIconComponent = ((props: NativeIconProps) => ReactNode) & {
  displayName?: string;
};

function createNativeIcon(name: IconName, Glyph: LucideIcon): NativeIconComponent {
  function RegistryIcon(props: NativeIconProps) {
    return <Icon as={Glyph} {...props} />;
  }
  RegistryIcon.displayName = `Icons.${name}`;
  return RegistryIcon;
}

function buildNativeIcons(): { readonly [K in IconName]: NativeIconComponent } {
  const registry = {} as Record<IconName, NativeIconComponent>;
  for (const name of Object.keys(ICON_SPECS) as IconName[]) {
    registry[name] = createNativeIcon(name, ICON_SPECS[name].glyph);
  }
  return Object.freeze(registry);
}

/** Centralized React Native icon registry (`<Icons.* />`). */
export const Icons = buildNativeIcons();
