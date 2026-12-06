import type { FollowUp } from './data';
import { Badge } from '@base-ds/web/components/Badge';
import { Button } from '@base-ds/web/components/Button';
import { Dropdown } from '@base-ds/web/components/Dropdown';
import { Icons } from '@base-ds/web/components/Icons';
import { TintRow } from './TintRow';

const MOVE_OPTIONS = ['Tomorrow, 10:00 am', 'Sep 21, 4:30 pm', 'Sep 25, 11:00 am'];

/**
 * The next follow-up, under the lead's name: `accent` when due, `warning`
 * once missed. Its Done is the page's one `cta`; Move offers the next slots.
 */
export function FollowUpRow({
  followUp,
  onDone,
  onMove,
}: {
  followUp: FollowUp;
  onDone: () => void;
  onMove: (when: string) => void;
}) {
  const missed = followUp.state === 'missed';
  return (
    <TintRow
      tone={missed ? 'warning' : 'accent'}
      icon={missed ? <Icons.CircleExclamationPoint /> : <Icons.Clock />}
      label={missed ? 'Follow-up missed' : 'Follow-up'}
      aria-label={missed ? 'Missed follow-up' : 'Next follow-up'}
      actions={
        <>
          <Dropdown placement="bottom-end">
            <Dropdown.Trigger variant="ghost" size="sm">
              Move
            </Dropdown.Trigger>
            <Dropdown.Content>
              <Dropdown.Group>
                <Dropdown.GroupLabel>Move to</Dropdown.GroupLabel>
                {MOVE_OPTIONS.map((when) => (
                  <Dropdown.Item key={when} onClick={() => onMove(when)}>
                    {when}
                  </Dropdown.Item>
                ))}
              </Dropdown.Group>
            </Dropdown.Content>
          </Dropdown>
          <Button variant="cta" size="sm" onClick={onDone}>
            <Icons.Check />
            Done
          </Button>
        </>
      }
    >
      {followUp.when}
      <span className="text-ink-muted"> · {followUp.remarks}</span>
    </TintRow>
  );
}

const STATE: Record<FollowUp['state'], { label: string; className: string }> = {
  due: { label: 'Due', className: 'border-transparent bg-accent-bg text-accent-ink' },
  missed: { label: 'Missed', className: 'border-transparent bg-warning-bg text-warning-ink' },
  done: { label: 'Done', className: 'border-transparent bg-success-bg text-success-ink' },
};

/** Every follow-up on the lead, newest first, each with its state. */
export function FollowUpList({ followUps }: { followUps: FollowUp[] }) {
  return (
    <ul className="flex flex-col divide-y divide-edge-muted">
      {followUps.map((followUp) => (
        <li key={followUp.id} className="flex items-center gap-3 py-2.5 first:pt-0">
          <Badge className={`w-16 ${STATE[followUp.state].className}`}>
            {STATE[followUp.state].label}
          </Badge>
          <span className="min-w-0 flex-1 truncate text-sm text-ink">
            {followUp.when}
            <span className="text-ink-muted"> · {followUp.remarks}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}
