import type { Meta, StoryObj } from '@storybook/react-native';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, ButtonText } from '@base-ds/native/components/Button';
import {
  DIALOG_POSITIONS,
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from '@base-ds/native/components/Dialog';
import { Input, InputField } from '@base-ds/native/components/Input';
import { Text } from '@base-ds/native/components/Text';
import { useTokens } from '@base-ds/tokens/react-native';

const NOTES = `
# Dialog

Modal dialog backed by React Native \`Modal\`, an \`expo-blur\` glass surface (\`GlassSurface\`), an accent-tinted scrim (\`OverlayScrim\`), and Reanimated open transitions (\`160ms\` content, \`120ms\` scrim). Supports scrim tap and hardware back-gesture dismissal.

\`\`\`tsx
<Dialog open={open} onOpenChange={setOpen}>
  <DialogContent>
    <DialogTitle>Rename lead</DialogTitle>
    <DialogBody>
      <Input defaultValue="Acme Corp" />
    </DialogBody>
    <DialogFooter>
      <DialogClose>
        <Button variant="ghost"><ButtonText>Cancel</ButtonText></Button>
      </DialogClose>
      <Button variant="accent" onPress={() => setOpen(false)}>
        <ButtonText>Save</ButtonText>
      </Button>
    </DialogFooter>
  </DialogContent>
</Dialog>
\`\`\`

| Part | Reads from context | Props |
| --- | --- | --- |
| \`Dialog\` | provides \`open\`, \`onOpenChange\`, \`position\`, \`fullscreen\`, \`closeOnOutsidePress\`, \`closeOnBackGesture\` | \`open\`, \`onOpenChange\`, \`position\`, \`fullscreen\`, \`closeOnOutsidePress\`, \`closeOnBackGesture\` |
| \`DialogContent\` | all \`Dialog\` context fields | \`ViewProps\`, \`style\` |
| \`DialogTitle\` | validates \`Dialog\` context | \`TextProps\` |
| \`DialogDescription\` | validates \`Dialog\` context | \`TextProps\` |
| \`DialogBody\` | validates \`Dialog\` context | \`scroll\`, \`contentContainerStyle\`, \`ViewProps\` |
| \`DialogFooter\` | validates \`Dialog\` context | \`ViewProps\` |
| \`DialogClose\` | \`onOpenChange\` | \`PressableProps\`, optional child button |
`;

/**
 * Modal dialog with an `expo-blur` glass pane over an accent-tinted scrim.
 * Supports centered, top-aligned, and fullscreen layouts with Reanimated open
 * animations and scrim/back-gesture dismissal.
 */
const meta = {
  title: 'Primitives/Dialog',
  component: Dialog,
  args: {
    open: false,
    position: 'center',
    fullscreen: false,
    closeOnOutsidePress: true,
    closeOnBackGesture: true,
  },
  argTypes: {
    position: { control: 'select', options: [...DIALOG_POSITIONS] },
    fullscreen: { control: 'boolean' },
    closeOnOutsidePress: { control: 'boolean' },
    closeOnBackGesture: { control: 'boolean' },
  },
  parameters: {
    notes: NOTES,
  },
} satisfies Meta<typeof Dialog>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: function Render(args) {
    const [open, setOpen] = useState(false);
    const [name, setName] = useState('Acme Corp');

    return (
      <>
        <Button variant="outlined" onPress={() => setOpen(true)}>
          <ButtonText>Rename lead</ButtonText>
        </Button>
        <Dialog
          open={open}
          onOpenChange={setOpen}
          position={args.position}
          fullscreen={args.fullscreen}
          closeOnOutsidePress={args.closeOnOutsidePress}
          closeOnBackGesture={args.closeOnBackGesture}
        >
          <DialogContent>
            <View style={styles.headerRow}>
              <View style={styles.headerText}>
                <DialogTitle>Rename lead</DialogTitle>
                <DialogDescription>
                  Everyone in the workspace sees the updated name.
                </DialogDescription>
              </View>
              <DialogClose />
            </View>
            <DialogBody>
              <Input>
                <InputField value={name} onChangeText={setName} placeholder="Lead name" />
              </Input>
            </DialogBody>
            <DialogFooter>
              <DialogClose>
                <Button variant="ghost">
                  <ButtonText>Cancel</ButtonText>
                </Button>
              </DialogClose>
              <Button variant="accent" onPress={() => setOpen(false)}>
                <ButtonText>Save</ButtonText>
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </>
    );
  },
};

export const Positions: Story = {
  render: function Render() {
    const tokens = useTokens();
    const [position, setPosition] = useState<'center' | 'top' | null>(null);

    return (
      <View style={[styles.row, { gap: tokens.spacing['2'] }]}>
        {DIALOG_POSITIONS.map((pos) => (
          <Button key={pos} variant="outlined" onPress={() => setPosition(pos)}>
            <ButtonText>Open {pos}</ButtonText>
          </Button>
        ))}
        <Dialog
          open={position !== null}
          onOpenChange={(next) => !next && setPosition(null)}
          position={position ?? 'center'}
        >
          <DialogContent>
            <DialogTitle>Position: {position}</DialogTitle>
            <DialogDescription>
              Tap the scrim or press the close button to dismiss.
            </DialogDescription>
            <DialogFooter>
              <DialogClose>
                <Button variant="accent">
                  <ButtonText>Done</ButtonText>
                </Button>
              </DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </View>
    );
  },
};

export const Fullscreen: Story = {
  render: function Render() {
    const [open, setOpen] = useState(false);

    return (
      <>
        <Button variant="outlined" onPress={() => setOpen(true)}>
          <ButtonText>Open fullscreen</ButtonText>
        </Button>
        <Dialog open={open} onOpenChange={setOpen} fullscreen>
          <DialogContent>
            <View style={styles.headerRow}>
              <DialogTitle>Edit notes</DialogTitle>
              <DialogClose />
            </View>
            <DialogDescription>
              Fullscreen dialogs drop glass blur and fill the viewport edge-to-edge.
            </DialogDescription>
            <DialogBody scroll>
              <Input>
                <InputField multiline placeholder="Write detailed notes…" />
              </Input>
            </DialogBody>
            <DialogFooter>
              <DialogClose>
                <Button variant="ghost">
                  <ButtonText>Cancel</ButtonText>
                </Button>
              </DialogClose>
              <Button variant="cta" onPress={() => setOpen(false)}>
                <ButtonText>Save</ButtonText>
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </>
    );
  },
};

export const ScrollableBody: Story = {
  render: function Render() {
    const [open, setOpen] = useState(false);

    return (
      <>
        <Button variant="outlined" onPress={() => setOpen(true)}>
          <ButtonText>Terms & conditions</ButtonText>
        </Button>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent>
            <DialogTitle>Workspace agreement</DialogTitle>
            <DialogDescription>Review the summary before continuing.</DialogDescription>
            <DialogBody scroll style={styles.scrollBody}>
              {Array.from({ length: 12 }, (_, index) => (
                <Text key={index} variant="body" tone="ink-muted">
                  Section {index + 1}: Shared records, notes, and files remain synced across devices
                  while your workspace membership is active.
                </Text>
              ))}
            </DialogBody>
            <DialogFooter>
              <DialogClose>
                <Button variant="accent">
                  <ButtonText>Acknowledge</ButtonText>
                </Button>
              </DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </>
    );
  },
};

export const NonDismissible: Story = {
  render: function Render() {
    const [open, setOpen] = useState(false);

    return (
      <>
        <Button variant="outlined" onPress={() => setOpen(true)}>
          <ButtonText>Require explicit action</ButtonText>
        </Button>
        <Dialog
          open={open}
          onOpenChange={setOpen}
          closeOnOutsidePress={false}
          closeOnBackGesture={false}
        >
          <DialogContent>
            <DialogTitle>Unsaved changes</DialogTitle>
            <DialogDescription>
              Scrim taps and back gestures are disabled; choose an explicit action below.
            </DialogDescription>
            <DialogFooter>
              <DialogClose>
                <Button variant="ghost">
                  <ButtonText>Discard</ButtonText>
                </Button>
              </DialogClose>
              <Button variant="cta" onPress={() => setOpen(false)}>
                <ButtonText>Keep editing</ButtonText>
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </>
    );
  },
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  headerText: {
    flex: 1,
    gap: 4,
  },
  scrollBody: {
    maxHeight: 240,
  },
});
