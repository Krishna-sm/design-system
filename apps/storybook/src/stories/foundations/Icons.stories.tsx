import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { type IconName, Icons } from '@base-ds/web/components/Icons';
import { InputGroup } from '@base-ds/web/components/InputGroup';

const ICON_NAMES = Object.keys(Icons) as IconName[];

/**
 * Every approved icon in `@base-ds/web/components/Icons`, exposed as `<Icons.[Name] />`.
 * Direct imports from `lucide-react` outside `packages/web/src/components/Icons.tsx`
 * are blocked by `oxlint` (`icons/no-direct-icon-import`).
 */
const meta = {
  title: 'Foundations/Icons',
  parameters: { layout: 'padded' },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/** Full registry catalog with live filtering by icon name. */
export const Catalog: Story = {
  render: function Render() {
    const [query, setQuery] = useState('');
    const term = query.trim().toLowerCase();
    const visible = term
      ? ICON_NAMES.filter((name) => name.toLowerCase().includes(term))
      : ICON_NAMES;

    return (
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <InputGroup className="w-full max-w-xs">
            <InputGroup.Input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.currentTarget.value)}
              placeholder="Filter icons…"
              aria-label="Filter icons"
            />
            <InputGroup.Addon align="inline-start">
              <Icons.Search aria-hidden="true" />
            </InputGroup.Addon>
            <InputGroup.Addon align="inline-end">
              <InputGroup.ClearButton />
            </InputGroup.Addon>
          </InputGroup>
          <span className="font-mono text-xs text-ink-subtle">
            {visible.length} of {ICON_NAMES.length} icons
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 md:grid-cols-6">
          {visible.map((name) => {
            const Glyph = Icons[name];
            return (
              <div
                key={name}
                className="flex flex-col items-center gap-2 rounded-lg border border-edge-muted bg-panel p-3 text-center"
              >
                <div className="flex size-9 items-center justify-center rounded-md bg-surface text-ink">
                  <Glyph size={20} aria-hidden="true" />
                </div>
                <span className="max-w-full truncate font-mono text-xs text-ink-muted">{name}</span>
              </div>
            );
          })}
        </div>
      </div>
    );
  },
};
