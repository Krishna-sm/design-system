import type { Meta, StoryObj } from '@storybook/react-native';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, ButtonText } from '@base-ds/native/components/Button';
import {
  CONFIRM_VARIANTS,
  ConfirmDialog,
  type ConfirmVariant,
  confirm,
} from '@base-ds/native/components/ConfirmDialog';
import { Text } from '@base-ds/native/components/Text';
import { useTokens } from '@base-ds/tokens/react-native';

const NOTES = `
# ConfirmDialog & ImperativeDialog

Shared yes-or-no confirmation dialog built on \`Dialog\` and \`Button\`, plus a promise-based \`confirm()\` helper backed by \`ImperativeDialogHost\`.

\`\`\`tsx
const ok = await confirm({
  title: 'Delete lead?',
  description: "This can't be undone.",
  variant: 'danger',
});
\`\`\`

| Part / Export | Reads from context | Props / Signature |
| --- | --- | --- |
| \`ConfirmDialog\` | composes \`Dialog\` & \`Button\` contexts | \`open\`, \`onOpenChange\`, \`onConfirm\`, \`title\`, \`description\`, \`variant\`, \`confirmLabel\`, \`cancelLabel\`, \`pending\` |
| \`confirm(options)\` | — | \`{ title, description, variant, confirmLabel, cancelLabel }\` → \`Promise<boolean>\` |
| \`ImperativeDialogHost\` | subscribes to imperative store | mounts active dialogs once at app root |
| \`openDialog\` / \`useImperativeDialog\` | — | opens any controlled dialog component imperatively |
`;

/**
 * Shared confirmation dialog (`ConfirmDialog`) and promise-based `confirm()`
 * API on top of `Dialog` and `ImperativeDialogHost`. Supports `default`,
 * `danger`, and `success` variants plus a `pending` state that disables
 * actions and locks dismissal until async work completes.
 */
const meta = {
  title: 'Menus/ConfirmDialog',
  component: ConfirmDialog,
  args: {
    open: false,
    onOpenChange: () => {},
    onConfirm: () => {},
    title: 'Archive 3 tasks?',
    description: 'They leave your active list and move to Archive.',
    variant: 'default',
    confirmLabel: 'Archive',
    cancelLabel: 'Cancel',
    pending: false,
  },
  argTypes: {
    variant: { control: 'select', options: [...CONFIRM_VARIANTS] },
    pending: { control: 'boolean' },
  },
  parameters: {
    notes: NOTES,
  },
} satisfies Meta<typeof ConfirmDialog>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: function Render(args) {
    const [open, setOpen] = useState(false);

    return (
      <>
        <Button variant="outlined" onPress={() => setOpen(true)}>
          <ButtonText>Open confirmation</ButtonText>
        </Button>
        <ConfirmDialog
          {...args}
          open={open}
          onOpenChange={setOpen}
          onConfirm={() => setOpen(false)}
        />
      </>
    );
  },
};

export const Variants: Story = {
  render: function Render() {
    const tokens = useTokens();
    const [active, setActive] = useState<ConfirmVariant | null>(null);

    const copy: Record<
      ConfirmVariant,
      { title: string; description: string; confirmLabel: string }
    > = {
      default: {
        title: 'Leave workspace?',
        description: 'You lose access to its documents until someone invites you back.',
        confirmLabel: 'Leave',
      },
      danger: {
        title: 'Delete lead?',
        description: "This can't be undone.",
        confirmLabel: 'Delete',
      },
      success: {
        title: 'Publish to the web?',
        description: 'Anyone with the link can read it.',
        confirmLabel: 'Publish',
      },
    };

    const current = active ? copy[active] : copy.default;

    return (
      <View style={[styles.row, { gap: tokens.spacing['2'] }]}>
        {CONFIRM_VARIANTS.map((variant) => (
          <Button key={variant} variant="outlined" onPress={() => setActive(variant)}>
            <ButtonText>{variant}</ButtonText>
          </Button>
        ))}
        <ConfirmDialog
          open={active !== null}
          onOpenChange={(next) => !next && setActive(null)}
          onConfirm={() => setActive(null)}
          variant={active ?? 'default'}
          title={current.title}
          description={current.description}
          confirmLabel={current.confirmLabel}
        />
      </View>
    );
  },
};

export const Pending: Story = {
  render: function Render() {
    const [open, setOpen] = useState(false);
    const [pending, setPending] = useState(false);
    const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

    useEffect(() => () => clearTimeout(timer.current), []);

    const handleConfirm = () => {
      setPending(true);
      timer.current = setTimeout(() => {
        setPending(false);
        setOpen(false);
      }, 1500);
    };

    return (
      <>
        <Button variant="outlined" onPress={() => setOpen(true)}>
          <ButtonText>Publish (1.5s pending)</ButtonText>
        </Button>
        <ConfirmDialog
          open={open}
          onOpenChange={setOpen}
          onConfirm={handleConfirm}
          pending={pending}
          variant="success"
          title="Publish to the web?"
          description="While pending, buttons show a spinner and scrim/back dismissal is locked."
          confirmLabel="Publish"
        />
      </>
    );
  },
};

export const Imperative: Story = {
  render: function Render() {
    const tokens = useTokens();
    const [result, setResult] = useState<string>('No decision yet');

    const ask = async () => {
      const ok = await confirm({
        title: 'Delete lead?',
        description: "This can't be undone.",
        variant: 'danger',
        confirmLabel: 'Delete',
      });
      setResult(ok ? 'Deleted' : 'Cancelled');
    };

    return (
      <View style={[styles.row, { gap: tokens.spacing['3'], alignItems: 'center' }]}>
        <Button variant="danger" onPress={ask}>
          <ButtonText>Delete lead</ButtonText>
        </Button>
        <Text variant="label" tone="ink-muted">
          Result: {result}
        </Text>
      </View>
    );
  },
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
});
