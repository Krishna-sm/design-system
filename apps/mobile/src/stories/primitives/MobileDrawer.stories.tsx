import type { Meta, StoryObj } from '@storybook/react-native';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, ButtonIcon, ButtonText } from '@base-ds/native/components/Button';
import { CONFIRM_VARIANTS, type ConfirmVariant } from '@base-ds/native/components/ConfirmDialog';
import { ConfirmDrawer, confirmDrawer } from '@base-ds/native/components/ConfirmDrawer';
import { Icons } from '@base-ds/native/components/Icons';
import {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerItem,
  DrawerItemIcon,
  DrawerItemText,
  DrawerLabel,
  DrawerSection,
  DrawerTitle,
  DrawerTrigger,
} from '@base-ds/native/components/MobileDrawer';
import { Text } from '@base-ds/native/components/Text';
import { useTokens } from '@base-ds/tokens/react-native';

const NOTES = `
# MobileDrawer & ConfirmDrawer

Bottom-sheet drawer backed by \`@gorhom/bottom-sheet\` (\`BottomSheetModal\`) with an \`expo-blur\` glass background (\`GlassSurface\`), pan-down dismissal, and backdrop tap dismissal. \`ConfirmDrawer\` and \`confirmDrawer()\` wrap \`Drawer\` for touch-friendly confirmations.

\`\`\`tsx
<Drawer>
  <DrawerTrigger>
    <Button variant="outlined"><ButtonText>Document actions</ButtonText></Button>
  </DrawerTrigger>
  <DrawerContent>
    <DrawerBody>
      <DrawerSection>
        <DrawerItem>
          <DrawerItemIcon as={Icons.ExternalLink} />
          <DrawerItemText>Open in new tab</DrawerItemText>
        </DrawerItem>
        <DrawerItem variant="danger">
          <DrawerItemIcon as={Icons.Trash} />
          <DrawerItemText>Move to Trash</DrawerItemText>
        </DrawerItem>
      </DrawerSection>
    </DrawerBody>
  </DrawerContent>
</Drawer>
\`\`\`

| Part | Reads from context | Props |
| --- | --- | --- |
| \`Drawer\` | provides \`open\`, \`setOpen\`, \`closeOnOutsidePress\`, \`closeOnBackGesture\` | \`open\`, \`defaultOpen\`, \`onOpenChange\`, \`closeOnOutsidePress\`, \`closeOnBackGesture\` |
| \`DrawerTrigger\` | \`open\`, \`setOpen\` | \`variant\`, \`size\`, \`disabled\`, \`children\` (or render-prop) |
| \`DrawerContent\` | all \`Drawer\` context fields | \`snapPoints\`, \`ViewProps\`, \`style\` |
| \`DrawerTitle\` | validates \`Drawer\` context | \`TextProps\` |
| \`DrawerDescription\` | validates \`Drawer\` context | \`TextProps\` |
| \`DrawerBody\` | validates \`Drawer\` context | \`scroll\`, \`contentContainerStyle\`, \`ViewProps\` |
| \`DrawerSection\` | validates \`Drawer\` context | \`ViewProps\` |
| \`DrawerLabel\` | validates \`Drawer\` context | \`TextProps\` |
| \`DrawerItem\` | \`Drawer\` (\`setOpen\`), provides \`DrawerItem\` context | \`variant\` (\`default\` | \`danger\`), \`disabled\`, \`closeOnSelect\`, \`PressableProps\` |
| \`DrawerItemIcon\` | \`variant\`, \`disabled\` | \`as\`, optional \`size\` / \`color\` |
| \`DrawerItemText\` | \`variant\`, \`disabled\` | \`TextProps\` |
| \`DrawerFooter\` | validates \`Drawer\` context | \`ViewProps\` |
| \`DrawerClose\` | \`setOpen\` | \`disabled\`, \`accessibilityLabel\`, optional child button |
| \`ConfirmDrawer\` | composes \`Drawer\` & \`Button\` | \`open\`, \`onOpenChange\`, \`onConfirm\`, \`title\`, \`description\`, \`variant\`, \`pending\`, \`snapPoints\` |
`;

/**
 * Bottom-sheet drawer (`Drawer`) and confirmation sheet (`ConfirmDrawer`)
 * backed by `@gorhom/bottom-sheet` with an `expo-blur` glass surface,
 * swipe-down gesture, and scrim dismissal.
 */
const meta = {
  title: 'Primitives/MobileDrawer',
  component: Drawer,
  args: {
    closeOnOutsidePress: true,
    closeOnBackGesture: true,
  },
  argTypes: {
    closeOnOutsidePress: { control: 'boolean' },
    closeOnBackGesture: { control: 'boolean' },
  },
  parameters: {
    notes: NOTES,
  },
} satisfies Meta<typeof Drawer>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <Drawer
      closeOnOutsidePress={args.closeOnOutsidePress}
      closeOnBackGesture={args.closeOnBackGesture}
    >
      <DrawerTrigger>
        <Button variant="outlined">
          <ButtonText>Open drawer</ButtonText>
        </Button>
      </DrawerTrigger>
      <DrawerContent>
        <View style={styles.headerRow}>
          <View style={styles.headerText}>
            <DrawerTitle>Rename lead</DrawerTitle>
            <DrawerDescription>Swipe down or tap the scrim to dismiss.</DrawerDescription>
          </View>
          <DrawerClose />
        </View>
        <DrawerBody>
          <Text variant="body" tone="ink-muted">
            Bottom sheets keep controls within thumb reach while preserving page context behind the
            glass blur.
          </Text>
        </DrawerBody>
        <DrawerFooter>
          <DrawerClose>
            <Button variant="ghost">
              <ButtonText>Cancel</ButtonText>
            </Button>
          </DrawerClose>
          <DrawerClose>
            <Button variant="accent">
              <ButtonText>Save</ButtonText>
            </Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  ),
};

export const ActionSheet: Story = {
  render: () => (
    <Drawer>
      <DrawerTrigger>
        <Button variant="outlined">
          <ButtonIcon as={Icons.Ellipsis} />
          <ButtonText>Document actions</ButtonText>
        </Button>
      </DrawerTrigger>
      <DrawerContent>
        <DrawerTitle>Launch plan</DrawerTitle>
        <DrawerBody>
          <DrawerSection>
            <DrawerItem>
              <DrawerItemIcon as={Icons.ExternalLink} />
              <DrawerItemText>Open in new tab</DrawerItemText>
            </DrawerItem>
            <DrawerItem>
              <DrawerItemIcon as={Icons.Copy} />
              <DrawerItemText>Copy link</DrawerItemText>
            </DrawerItem>
            <DrawerItem>
              <DrawerItemIcon as={Icons.Pin} />
              <DrawerItemText>Pin to sidebar</DrawerItemText>
            </DrawerItem>
          </DrawerSection>
          <View>
            <DrawerLabel>Edit</DrawerLabel>
            <DrawerSection>
              <DrawerItem>
                <DrawerItemIcon as={Icons.Pencil} />
                <DrawerItemText>Rename</DrawerItemText>
              </DrawerItem>
              <DrawerItem variant="danger">
                <DrawerItemIcon as={Icons.Trash} />
                <DrawerItemText>Move to Trash</DrawerItemText>
              </DrawerItem>
            </DrawerSection>
          </View>
        </DrawerBody>
      </DrawerContent>
    </Drawer>
  ),
};

export const Scrollable: Story = {
  render: () => (
    <Drawer>
      <DrawerTrigger>
        <Button variant="outlined">
          <ButtonText>Activity log (scrollable)</ButtonText>
        </Button>
      </DrawerTrigger>
      <DrawerContent snapPoints={['50%', '85%']}>
        <DrawerTitle>Activity history</DrawerTitle>
        <DrawerDescription>Drag the handle up to expand to 85%.</DrawerDescription>
        <DrawerBody scroll>
          {Array.from({ length: 16 }, (_, index) => (
            <Text key={index} variant="body" tone="ink-muted">
              Event {index + 1}: Updated deal stage and logged follow-up call.
            </Text>
          ))}
        </DrawerBody>
      </DrawerContent>
    </Drawer>
  ),
};

export const ConfirmSheet: Story = {
  render: function Render() {
    const tokens = useTokens();
    const [activeVariant, setActiveVariant] = useState<ConfirmVariant | null>(null);
    const [pendingOpen, setPendingOpen] = useState(false);
    const [pending, setPending] = useState(false);
    const [imperativeResult, setImperativeResult] = useState('No decision yet');
    const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

    useEffect(() => () => clearTimeout(timer.current), []);

    const handlePendingConfirm = () => {
      setPending(true);
      timer.current = setTimeout(() => {
        setPending(false);
        setPendingOpen(false);
      }, 1500);
    };

    const runImperative = async () => {
      const ok = await confirmDrawer({
        title: 'Delete lead?',
        description: "This can't be undone.",
        variant: 'danger',
        confirmLabel: 'Delete',
      });
      setImperativeResult(ok ? 'Deleted' : 'Cancelled');
    };

    return (
      <View style={{ gap: tokens.spacing['3'] }}>
        <View style={[styles.row, { gap: tokens.spacing['2'] }]}>
          {CONFIRM_VARIANTS.map((variant) => (
            <Button key={variant} variant="outlined" onPress={() => setActiveVariant(variant)}>
              <ButtonText>Confirm ({variant})</ButtonText>
            </Button>
          ))}
          <Button variant="outlined" onPress={() => setPendingOpen(true)}>
            <ButtonText>Pending sheet</ButtonText>
          </Button>
        </View>
        <View style={[styles.row, { gap: tokens.spacing['3'], alignItems: 'center' }]}>
          <Button variant="danger" onPress={runImperative}>
            <ButtonText>Imperative confirmDrawer</ButtonText>
          </Button>
          <Text variant="label" tone="ink-muted">
            Result: {imperativeResult}
          </Text>
        </View>

        <ConfirmDrawer
          open={activeVariant !== null}
          onOpenChange={(next) => !next && setActiveVariant(null)}
          onConfirm={() => setActiveVariant(null)}
          variant={activeVariant ?? 'default'}
          title={activeVariant === 'danger' ? 'Delete lead?' : 'Save changes?'}
          description="Bottom confirmation sheet with full-width pill actions."
          confirmLabel={activeVariant === 'danger' ? 'Delete' : 'Confirm'}
        />

        <ConfirmDrawer
          open={pendingOpen}
          onOpenChange={setPendingOpen}
          onConfirm={handlePendingConfirm}
          pending={pending}
          variant="success"
          title="Publish update?"
          description="While pending, backdrop tap and swipe-down dismissal are locked."
          confirmLabel="Publish"
        />
      </View>
    );
  },
};

export const NonDismissible: Story = {
  render: () => (
    <Drawer closeOnOutsidePress={false} closeOnBackGesture={false}>
      <DrawerTrigger>
        <Button variant="outlined">
          <ButtonText>Locked sheet</ButtonText>
        </Button>
      </DrawerTrigger>
      <DrawerContent>
        <DrawerTitle>Required step</DrawerTitle>
        <DrawerDescription>
          Backdrop taps and pan-down gestures are disabled until you confirm or close.
        </DrawerDescription>
        <DrawerFooter>
          <DrawerClose>
            <Button variant="cta">
              <ButtonText>Acknowledge</ButtonText>
            </Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  ),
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
});
