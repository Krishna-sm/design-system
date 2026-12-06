import type { Meta, StoryObj } from '@storybook/react-vite';
import { type ComponentProps, type ReactNode, useState } from 'react';
import { Button } from '@base-ds/web/components/Button';
import { Dropdown } from '@base-ds/web/components/Dropdown';
import { Icons } from '@base-ds/web/components/Icons';
import { Toolbar } from '@base-ds/web/components/Toolbar';
import { EntityList } from '@base-ds/web/patterns/EntityList';
import { SwipableRow } from '@base-ds/web/patterns/SwipableRow';
import { ROWS } from './sample';

function Column({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-[32rem] w-[44rem] max-w-full flex-col rounded-xl bg-panel">
      {children}
    </div>
  );
}

const ACTIONS = (
  <>
    <Dropdown.Group>
      <Dropdown.Item>
        <Icons.Star className="size-3.5 text-ink-muted" />
        Star
      </Dropdown.Item>
      <Dropdown.Item>
        <Icons.Pencil className="size-3.5 text-ink-muted" />
        Rename
      </Dropdown.Item>
      <Dropdown.Item>
        <Icons.Folder className="size-3.5 text-ink-muted" />
        Move to…
      </Dropdown.Item>
    </Dropdown.Group>
    <Dropdown.Group>
      <Dropdown.Item className="text-failure-ink">
        <Icons.Trash className="size-3.5" />
        Delete
      </Dropdown.Item>
    </Dropdown.Group>
  </>
);

const BULK = (
  <>
    <Toolbar.Button label="Star">
      <Icons.Star />
    </Toolbar.Button>
    <Toolbar.Button label="Move to…">
      <Icons.Folder />
    </Toolbar.Button>
    <Toolbar.Button label="Delete">
      <Icons.Trash />
    </Toolbar.Button>
  </>
);

type ListArgs = Partial<ComponentProps<typeof EntityList>>;

function Demo({
  initialSelected = [],
  items: initialItems = ROWS,
  ...props
}: ListArgs & { initialSelected?: string[] }) {
  const [items, setItems] = useState(initialItems);
  const [active, setActive] = useState('contract');
  const [selected, setSelected] = useState<Set<string>>(new Set(initialSelected));
  const remove = (id: string) => setItems((prev) => prev.filter((item) => item.id !== id));
  return (
    <Column>
      <EntityList
        label="Recent files"
        items={items.map((item) => ({ ...item, actions: ACTIONS }))}
        renderRow={(item, row) => (
          <SwipableRow
            leading={{ label: 'Star', icon: <Icons.Star />, tone: 'accent', onAction: () => {} }}
            trailing={[
              {
                label: 'Delete',
                icon: <Icons.Trash />,
                tone: 'failure',
                dismiss: true,
                onAction: () => remove(item.id),
              },
            ]}
          >
            {row}
          </SwipableRow>
        )}
        activeId={active}
        onOpen={setActive}
        selected={selected}
        onSelectedChange={setSelected}
        selectionActions={BULK}
        {...props}
      />
    </Column>
  );
}

/**
 * A list of ListEntity rows under sticky group headers. Click a row to open
 * it. Hover a row and tick its checkbox, or Cmd-click, to select; a floating
 * bar then counts the selection and holds the bulk actions.
 *
 * The list is one tab stop. Arrow keys move focus, Home and End jump, Enter
 * opens, x toggles selection, Escape clears it, and Shift+F10 opens the
 * focused row's menu.
 *
 * In a phone viewport the rows swipe: right to star, left to delete.
 */
const meta = {
  title: 'Lists/EntityList',
  component: EntityList,
} satisfies Meta<typeof EntityList>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Rows grouped by day. Scroll the list: each header sticks until the next one pushes it off. */
export const Default: Story = {
  args: { label: 'Recent files', items: ROWS },
  render: () => <Demo />,
};

/** With rows selected, every checkbox shows and the bar floats over the list. */
export const WithSelection: Story = {
  args: { label: 'Recent files', items: ROWS },
  render: () => <Demo initialSelected={['faq', 'budget', 'hero']} />,
};

/** `md` density stacks each row's secondary line under its title. Without `group`, no headers. */
export const Roomy: Story = {
  args: { label: 'Recent files', items: ROWS },
  render: () => <Demo density="md" items={ROWS.map(({ group: _group, ...row }) => row)} />,
};

/** With nothing to show, the list shows an EmptyStatePanel with one way forward. */
export const Empty: Story = {
  args: { label: 'Recent files', items: [] },
  render: () => (
    <Demo
      items={[]}
      empty={{
        tone: 'neutral',
        title: 'No files yet',
        description: 'Files you create or upload show up here.',
        children: (
          <Button variant="outlined" size="sm">
            Upload a file
          </Button>
        ),
      }}
    />
  ),
};
