import type { Meta, StoryObj } from '@storybook/react-native';
import { useState } from 'react';
import { View } from 'react-native';
import { Icons } from '@base-ds/native/components/Icons';
import {
  Select,
  SelectContent,
  SelectIcon,
  SelectItem,
  SelectItemText,
  SelectTrigger,
  SelectValue,
} from '@base-ds/native/components/Select';
import { Text } from '@base-ds/native/components/Text';
import { useTokens } from '@base-ds/tokens/react-native';

const STAGES = ['Lead', 'Qualified', 'Proposal', 'Negotiation', 'Closed Won'] as const;

const ROLES = [
  { value: 'owner', label: 'Owner', hint: 'Full access, including billing' },
  { value: 'admin', label: 'Admin', hint: 'Manage members and settings' },
  { value: 'member', label: 'Member', hint: 'Create and edit content' },
  { value: 'guest', label: 'Guest', hint: 'View shared items only' },
] as const;

const NOTES = `
# Select

Single-value picker whose options open in a \`@gorhom/bottom-sheet\` modal (\`SelectContent\`). Requires \`BottomSheetModalProvider\` at the app root.

\`\`\`tsx
<Select value={stage} onValueChange={setStage}>
  <SelectTrigger>
    <SelectValue placeholder="Stage" />
    <SelectIcon as={Icons.ChevronDown} />
  </SelectTrigger>
  <SelectContent>
    {stages.map((s) => (
      <SelectItem key={s} value={s}>
        <SelectItemText>{s}</SelectItemText>
      </SelectItem>
    ))}
  </SelectContent>
</Select>
\`\`\`

| Part | Reads from context | Props |
| --- | --- | --- |
| \`Select\` | \`Field\` (\`disabled\`, \`invalid\`, \`readOnly\`) | \`value\`, \`defaultValue\`, \`onValueChange\`, \`open\`, \`onOpenChange\`, \`disabled\`, \`invalid\`, \`formatValue\`, render-prop \`children\` |
| \`SelectTrigger\` | \`open\`, \`disabled\`, \`invalid\` | \`PressableProps\`, \`ref\` |
| \`SelectValue\` | \`value\`, \`label\`, \`disabled\` | \`placeholder\`, render-prop \`children\` |
| \`SelectIcon\` | \`disabled\` | \`as\` (default \`Icons.ChevronDown\`), \`size\`, \`color\` |
| \`SelectContent\` | \`open\`, \`setOpen\` | \`snapPoints\`, \`ViewProps\` |
| \`SelectItem\` | \`Select\` (\`value\`, \`onSelect\`) | \`value\`, \`label\`, \`disabled\`, render-prop \`children\` |
| \`SelectItemText\` | \`selected\`, \`disabled\` | \`TextProps\` |
`;

/**
 * Single-value selector presenting choices inside a `@gorhom/bottom-sheet`
 * modal (`SelectContent`).
 */
const meta = {
  title: 'Forms/Select',
  component: Select,
  args: {
    disabled: false,
    invalid: false,
  },
  argTypes: {
    disabled: { control: 'boolean' },
    invalid: { control: 'boolean' },
  },
  parameters: {
    notes: NOTES,
  },
} satisfies Meta<typeof Select>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: function Render(args) {
    const [stage, setStage] = useState<string | undefined>(undefined);
    return (
      <Select<string>
        disabled={args.disabled}
        invalid={args.invalid}
        value={stage}
        onValueChange={setStage}
      >
        <SelectTrigger>
          <SelectValue placeholder="Stage" />
          <SelectIcon as={Icons.ChevronDown} />
        </SelectTrigger>
        <SelectContent>
          {STAGES.map((item) => (
            <SelectItem key={item} value={item}>
              <SelectItemText>{item}</SelectItemText>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    );
  },
};

export const RichItems: Story = {
  render: function Render() {
    const tokens = useTokens();
    const [role, setRole] = useState<string>('member');
    return (
      <Select
        value={role}
        onValueChange={setRole}
        formatValue={(val) => ROLES.find((r) => r.value === val)?.label ?? val}
      >
        <SelectTrigger>
          <SelectValue placeholder="Select role" />
          <SelectIcon as={Icons.ChevronDown} />
        </SelectTrigger>
        <SelectContent>
          {ROLES.map((item) => (
            <SelectItem key={item.value} value={item.value} label={item.label}>
              <View style={{ gap: tokens.spacing['0.5'] }}>
                <SelectItemText>{item.label}</SelectItemText>
                <Text variant="caption" tone="ink-subtle">
                  {item.hint}
                </Text>
              </View>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    );
  },
};

export const States: Story = {
  render: () => {
    const tokens = useTokens();
    return (
      <View style={{ gap: tokens.spacing['3'] }}>
        <Select invalid defaultValue="Lead">
          <SelectTrigger>
            <SelectValue placeholder="Stage" />
            <SelectIcon as={Icons.ChevronDown} />
          </SelectTrigger>
          <SelectContent>
            {STAGES.map((item) => (
              <SelectItem key={item} value={item}>
                <SelectItemText>{item}</SelectItemText>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select disabled defaultValue="Qualified">
          <SelectTrigger>
            <SelectValue placeholder="Stage" />
            <SelectIcon as={Icons.ChevronDown} />
          </SelectTrigger>
          <SelectContent>
            {STAGES.map((item) => (
              <SelectItem key={item} value={item}>
                <SelectItemText>{item}</SelectItemText>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </View>
    );
  },
};
