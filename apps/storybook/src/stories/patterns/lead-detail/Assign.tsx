import { Check } from 'lucide-react';
import { X } from 'lucide-react';
import { useState } from 'react';
import { Avatar } from '@base-ds/web/components/Avatar';
import { Badge } from '@base-ds/web/components/Badge';
import { Button } from '@base-ds/web/components/Button';
import { Icons } from '@base-ds/web/components/Icons';
import { Popover } from '@base-ds/web/components/Popover';
import { cn } from '@base-ds/web/lib/cn';
import { HUE_CLASSES } from '@base-ds/web/lib/hue';
import { PEOPLE, type Person, SOURCE_HUE, type Source } from './data';
const initials = (name: string) =>
  name
    .split(' ')
    .slice(0, 2)
    .map((word) => word[0])
    .join('');

/** A lead source on its own hue. */
export function SourceBadge({ source }: { source: Source }) {
  return (
    <Badge
      size="sm"
      className={cn('w-fit border-transparent', HUE_CLASSES[SOURCE_HUE[source]].tint)}
    >
      {source}
    </Badge>
  );
}

/** A person on one line: avatar, then name. */
export function PersonLine({ person }: { person: Person }) {
  return (
    <span className="flex items-center gap-1.5">
      <Avatar size="sm" aria-hidden>
        <Avatar.Fallback>{initials(person.name)}</Avatar.Fallback>
      </Avatar>
      {person.name}
    </span>
  );
}

/** Who owns the lead. Opens a short list of the team; each enquiry keeps its own owner. */
export function AssignPopover({
  person,
  onAssign,
}: {
  person: Person;
  onAssign: (person: Person) => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen} placement="bottom-start" gutter={6}>
      <Popover.Trigger
        render={
          <Button
            variant="ghost"
            size="sm"
            className="-mx-1.5 w-fit text-sm font-normal text-ink"
          />
        }
      >
        <PersonLine person={person} />
      </Popover.Trigger>
      <Popover.Content className="flex w-60 flex-col gap-2 p-1.5">
        <Popover.Title className="px-1.5 pt-1 text-xs text-ink-muted">Assign lead</Popover.Title>
        <div className="flex flex-col">
          {PEOPLE.map((candidate) => {
            const current = candidate.name === person.name;
            return (
              <button
                key={candidate.name}
                type="button"
                aria-current={current || undefined}
                onClick={() => {
                  onAssign(candidate);
                  setOpen(false);
                }}
                className="flex items-center gap-2 rounded-md px-1.5 py-1.5 text-left text-sm hover:bg-hover focus-visible:outline-2 focus-visible:outline-accent touch:min-h-11"
              >
                <Avatar size="md" aria-hidden>
                  <Avatar.Fallback>{initials(candidate.name)}</Avatar.Fallback>
                </Avatar>
                <span className="flex min-w-0 flex-1 flex-col leading-tight">
                  <span className="text-ink">{candidate.name}</span>
                  <span className="text-xs text-ink-subtle">{candidate.role}</span>
                </span>
                {current && <Check className="size-3.5 text-accent" />}
                {current && <Icons.Check className="size-3.5 text-accent" />}
              </button>
            );
          })}
        </div>
      </Popover.Content>
    </Popover>
  );
}
