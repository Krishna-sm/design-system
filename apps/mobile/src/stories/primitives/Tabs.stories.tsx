import type { Meta, StoryObj } from '@storybook/react-native';
import { useState } from 'react';
import { View } from 'react-native';
import { Icons } from '@base-ds/native/components/Icons';
import {
  Tabs,
  TabsList,
  TabsPanel,
  TabsTab,
  TabsTabIcon,
  TabsTabText,
} from '@base-ds/native/components/Tabs';
import { Text } from '@base-ds/native/components/Text';
import { useTokens } from '@base-ds/tokens/react-native';

const NOTES = `
# Tabs

Borderless switcher with an animated sliding pill indicator and matching \`TabsPanel\` content regions.

\`\`\`tsx
<Tabs value={tab} onValueChange={setTab}>
  <TabsList>
    <TabsTab value="all"><TabsTabText>All</TabsTabText></TabsTab>
    <TabsTab value="open"><TabsTabText>Open</TabsTabText></TabsTab>
  </TabsList>
  <TabsPanel value="all"><Text>All leads</Text></TabsPanel>
  <TabsPanel value="open"><Text>Open leads</Text></TabsPanel>
</Tabs>
\`\`\`

| Part | Reads from context | Props |
| --- | --- | --- |
| \`Tabs\` | provides \`value\`, \`disabled\`, \`fullWidth\` | \`value\`, \`defaultValue\`, \`onValueChange\`, \`disabled\`, \`fullWidth\`, render-prop \`children\` |
| \`TabsList\` | \`Tabs\` (\`value\`, \`fullWidth\`, \`layouts\`) | \`ViewProps\` |
| \`TabsTab\` | \`Tabs\` (\`value\`, \`disabled\`, \`fullWidth\`) | \`value\`, \`disabled\`, \`ref\`, render-prop \`children\` |
| \`TabsTabText\` | \`active\`, \`disabled\`, \`pressed\` | \`TextProps\` |
| \`TabsTabIcon\` | \`active\`, \`disabled\`, \`pressed\` | \`as\`, optional \`size\` / \`color\` |
| \`TabsPanel\` | \`Tabs\` (\`value\`) | \`value\`, \`keepMounted\`, render-prop \`children\` |
`;

/**
 * Borderless tab switcher with an animated sliding pill indicator and
 * conditional `TabsPanel` regions.
 */
const meta = {
  title: 'Primitives/Tabs',
  component: Tabs,
  args: {
    disabled: false,
    fullWidth: false,
  },
  argTypes: {
    disabled: { control: 'boolean' },
    fullWidth: { control: 'boolean' },
  },
  parameters: {
    notes: NOTES,
  },
} satisfies Meta<typeof Tabs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: function Render(args) {
    const tokens = useTokens();
    const [tab, setTab] = useState('all');
    return (
      <Tabs {...args} value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTab value="all">
            <TabsTabText>All</TabsTabText>
          </TabsTab>
          <TabsTab value="active">
            <TabsTabText>Active</TabsTabText>
          </TabsTab>
          <TabsTab value="won">
            <TabsTabText>Won</TabsTabText>
          </TabsTab>
        </TabsList>
        <View
          style={{
            padding: tokens.spacing['3'],
            borderRadius: tokens.radius.lg,
            backgroundColor: tokens.surfaces[1],
            borderWidth: tokens.borderWidth.hairline,
            borderColor: tokens.colors.edgeMuted,
          }}
        >
          <TabsPanel value="all">
            <Text variant="body">Showing all 24 leads.</Text>
          </TabsPanel>
          <TabsPanel value="active">
            <Text variant="body">Showing 14 active leads.</Text>
          </TabsPanel>
          <TabsPanel value="won">
            <Text variant="body">Showing 6 won deals.</Text>
          </TabsPanel>
        </View>
      </Tabs>
    );
  },
};

export const WithIcons: Story = {
  render: function Render() {
    const [tab, setTab] = useState('overview');
    return (
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTab value="overview">
            <TabsTabIcon as={Icons.ChartBar} />
            <TabsTabText>Overview</TabsTabText>
          </TabsTab>
          <TabsTab value="tasks">
            <TabsTabIcon as={Icons.ListChecks} />
            <TabsTabText>Tasks</TabsTabText>
          </TabsTab>
          <TabsTab value="team">
            <TabsTabIcon as={Icons.Users} />
            <TabsTabText>Team</TabsTabText>
          </TabsTab>
        </TabsList>
        <TabsPanel value="overview">
          <Text variant="caption" tone="ink-muted">
            Pipeline velocity and conversion metrics.
          </Text>
        </TabsPanel>
        <TabsPanel value="tasks">
          <Text variant="caption" tone="ink-muted">
            Follow-ups scheduled for this week.
          </Text>
        </TabsPanel>
        <TabsPanel value="team">
          <Text variant="caption" tone="ink-muted">
            Collaborators assigned to this account.
          </Text>
        </TabsPanel>
      </Tabs>
    );
  },
};

export const FullWidth: Story = {
  render: function Render() {
    const [tab, setTab] = useState('day');
    return (
      <Tabs fullWidth value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTab value="day">
            <TabsTabText>Day</TabsTabText>
          </TabsTab>
          <TabsTab value="week">
            <TabsTabText>Week</TabsTabText>
          </TabsTab>
          <TabsTab value="month">
            <TabsTabText>Month</TabsTabText>
          </TabsTab>
        </TabsList>
      </Tabs>
    );
  },
};

export const Disabled: Story = {
  render: () => (
    <Tabs defaultValue="first">
      <TabsList>
        <TabsTab value="first">
          <TabsTabText>Enabled</TabsTabText>
        </TabsTab>
        <TabsTab value="second" disabled>
          <TabsTabText>Disabled tab</TabsTabText>
        </TabsTab>
      </TabsList>
    </Tabs>
  ),
};
