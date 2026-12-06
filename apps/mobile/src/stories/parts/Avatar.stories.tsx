import type { Meta, StoryObj } from '@storybook/react-native';
import { StyleSheet, View } from 'react-native';
import {
  Avatar,
  AVATAR_GROUP_SIZES,
  AVATAR_SHAPES,
  AVATAR_SIZES,
  AvatarFallbackIcon,
  AvatarFallbackText,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
} from '@base-ds/native/components/Avatar';
import { Icons } from '@base-ds/native/components/Icons';
import { Text } from '@base-ds/native/components/Text';
import { getHashedPaletteColor } from '@base-ds/native/lib/hue';
import { useTokens } from '@base-ds/tokens/react-native';

const TEO =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAIAAABLbSncAAAAEUlEQVR4nGPo3/wAK2IYWhIAQaOIgXz1eVsAAAAASUVORK5CYII=';
const ADA =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAIAAABLbSncAAAAEUlEQVR4nGN4sKIfK2IYWhIAVxSFwS7iw6oAAAAASUVORK5CYII=';
const MIRA =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAIAAABLbSncAAAAEUlEQVR4nGNYem05VsQwtCQAVWOIgY/EV8kAAAAASUVORK5CYII=';
const BROKEN = 'data:image/png;base64,broken';

const PEOPLE = ['Teo Chen', 'Ada Okafor', 'Mira Sato', 'Jonas Berg', 'Lena Ruiz'];

const initials = (name: string) =>
  name
    .split(' ')
    .map((part) => part[0])
    .join('');

const NOTES = `### Usage
\`\`\`tsx
<Avatar size="md">
  <AvatarImage source={{ uri }} accessibilityLabel="Asha Rao" />
  <AvatarFallbackText>AR</AvatarFallbackText>
</Avatar>
<AvatarGroup size="sm">
  <Avatar size="sm"><AvatarFallbackText>TC</AvatarFallbackText></Avatar>
  <AvatarGroupCount>+3</AvatarGroupCount>
</AvatarGroup>
\`\`\`

### Parts
| Part | Reads from context | Props |
|---|---|---|
| \`Avatar\` | \`AvatarGroup\` \`size\`, \`separatorColor\` | \`size\`, \`shape\`, \`highlightEdge\`, \`backgroundColor\` |
| \`AvatarImage\` | \`size\`, \`shape\`, image load state | \`ImageProps\`, optional \`size\`, \`shape\` |
| \`AvatarFallbackText\` | \`size\`, \`shape\` | \`TextProps\`, optional \`size\` |
| \`AvatarFallbackIcon\` | \`size\`, \`shape\` | \`as\`, optional \`size\`, \`color\` |
| \`AvatarGroup\` | — | \`size\`, \`separatorColor\` |
| \`AvatarGroupCount\` | \`AvatarGroup\` \`size\`, \`separatorColor\` | \`size\`, \`children\` |
`;

/**
 * A person: an image, initials (`AvatarFallbackText`), or an icon
 * (`AvatarFallbackIcon`). Set `size` and `shape` on `Avatar`; child parts
 * inherit them and keep the fallback visible while loading or on failure.
 */
const meta = {
  title: 'Parts/Avatar',
  component: Avatar,
  args: {
    size: 'lg',
    shape: 'rounded',
    highlightEdge: true,
  },
  argTypes: {
    size: { control: 'select', options: [...AVATAR_SIZES] },
    shape: { control: 'select', options: [...AVATAR_SHAPES] },
    highlightEdge: { control: 'boolean' },
  },
  parameters: {
    notes: NOTES,
  },
} satisfies Meta<typeof Avatar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args) => (
    <Avatar {...args}>
      <AvatarImage source={{ uri: TEO }} accessibilityLabel="Teo Chen" />
      <AvatarFallbackText>TC</AvatarFallbackText>
    </Avatar>
  ),
};

export const Sizes: Story = {
  render: () => {
    const tokens = useTokens();
    return (
      <View style={[styles.rowEnd, { gap: tokens.spacing['4'] }]}>
        {(['sm', 'md', 'lg'] as const).map((size) => (
          <View key={size} style={[styles.colCenter, { gap: tokens.spacing['1.5'] }]}>
            <Avatar size={size}>
              <AvatarFallbackText>TC</AvatarFallbackText>
            </Avatar>
            <Text variant="mono" tone="ink-subtle">
              {size}
            </Text>
          </View>
        ))}
        <View style={[styles.colCenter, { gap: tokens.spacing['1.5'] }]}>
          <View style={{ width: 64, height: 64 }}>
            <Avatar size="fill">
              <AvatarFallbackText>TC</AvatarFallbackText>
            </Avatar>
          </View>
          <Text variant="mono" tone="ink-subtle">
            fill
          </Text>
        </View>
      </View>
    );
  },
};

export const ImageAndFallback: Story = {
  render: () => {
    const tokens = useTokens();
    return (
      <View style={[styles.rowEnd, { gap: tokens.spacing['4'] }]}>
        <View style={[styles.colCenter, { gap: tokens.spacing['1.5'] }]}>
          <Avatar size="lg">
            <AvatarImage source={{ uri: TEO }} accessibilityLabel="Teo" />
            <AvatarFallbackText>TC</AvatarFallbackText>
          </Avatar>
          <Text variant="caption" tone="ink-subtle">
            Image loads
          </Text>
        </View>
        <View style={[styles.colCenter, { gap: tokens.spacing['1.5'] }]}>
          <Avatar size="lg">
            <AvatarFallbackText>TC</AvatarFallbackText>
          </Avatar>
          <Text variant="caption" tone="ink-subtle">
            No image
          </Text>
        </View>
        <View style={[styles.colCenter, { gap: tokens.spacing['1.5'] }]}>
          <Avatar size="lg">
            <AvatarImage source={{ uri: BROKEN }} accessibilityLabel="Teo" />
            <AvatarFallbackText>TC</AvatarFallbackText>
          </Avatar>
          <Text variant="caption" tone="ink-subtle">
            Image fails
          </Text>
        </View>
        <View style={[styles.colCenter, { gap: tokens.spacing['1.5'] }]}>
          <Avatar size="lg">
            <AvatarFallbackIcon as={Icons.User} />
          </Avatar>
          <Text variant="caption" tone="ink-subtle">
            Icon
          </Text>
        </View>
      </View>
    );
  },
};

export const EdgeHairline: Story = {
  render: () => {
    const tokens = useTokens();
    return (
      <View style={[styles.rowEnd, { gap: tokens.spacing['6'] }]}>
        {[true, false].map((edge) => (
          <View key={String(edge)} style={[styles.colCenter, { gap: tokens.spacing['1.5'] }]}>
            <View style={{ width: 64, height: 64 }}>
              <Avatar size="fill" highlightEdge={edge}>
                <AvatarImage source={{ uri: TEO }} accessibilityLabel="Teo" />
                <AvatarFallbackText>TC</AvatarFallbackText>
              </Avatar>
            </View>
            <Text variant="caption" tone="ink-subtle">
              {edge ? 'With hairline' : 'Without'}
            </Text>
          </View>
        ))}
      </View>
    );
  },
};

export const Shape: Story = {
  render: () => {
    const tokens = useTokens();
    return (
      <View style={{ gap: tokens.spacing['4'] }}>
        {AVATAR_SHAPES.map((shape) => (
          <View key={shape} style={[styles.rowEnd, { gap: tokens.spacing['4'] }]}>
            <Text variant="mono" tone="ink-subtle" style={{ width: 64 }}>
              {shape}
            </Text>
            {(['sm', 'md', 'lg'] as const).map((size) => (
              <View key={size} style={[styles.colCenter, { gap: tokens.spacing['1'] }]}>
                <Avatar size={size} shape={shape} highlightEdge>
                  <AvatarFallbackText>TC</AvatarFallbackText>
                </Avatar>
                <Text variant="mono" tone="ink-subtle">
                  {size}
                </Text>
              </View>
            ))}
          </View>
        ))}
      </View>
    );
  },
};

export const HashedColors: Story = {
  render: () => {
    const tokens = useTokens();
    return (
      <View style={{ gap: tokens.spacing['2'] }}>
        {PEOPLE.map((name) => {
          const hue = getHashedPaletteColor(name);
          return (
            <View key={name} style={[styles.rowCenter, { gap: tokens.spacing['2'] }]}>
              <Avatar size="md" backgroundColor={tokens.hues[hue].base}>
                <AvatarFallbackText>{initials(name)}</AvatarFallbackText>
              </Avatar>
              <Text variant="body">{name}</Text>
              <Text variant="mono" tone="ink-subtle">
                {hue}
              </Text>
            </View>
          );
        })}
      </View>
    );
  },
};

export const Group: Story = {
  render: () => {
    const tokens = useTokens();
    return (
      <View style={{ gap: tokens.spacing['4'] }}>
        {AVATAR_GROUP_SIZES.map((size) => (
          <View key={size} style={[styles.rowCenter, { gap: tokens.spacing['3'] }]}>
            <Text variant="mono" tone="ink-subtle" style={{ width: 32 }}>
              {size}
            </Text>
            <AvatarGroup size={size}>
              {[
                { uri: TEO, initials: 'TC' },
                { uri: ADA, initials: 'AO' },
                { uri: MIRA, initials: 'MS' },
              ].map((person) => (
                <Avatar key={person.initials} size={size}>
                  <AvatarImage source={{ uri: person.uri }} accessibilityLabel={person.initials} />
                  <AvatarFallbackText>{person.initials}</AvatarFallbackText>
                </Avatar>
              ))}
              <AvatarGroupCount size={size}>+3</AvatarGroupCount>
            </AvatarGroup>
          </View>
        ))}
      </View>
    );
  },
};

const styles = StyleSheet.create({
  rowCenter: { flexDirection: 'row', alignItems: 'center' },
  rowEnd: { flexDirection: 'row', alignItems: 'flex-end', flexWrap: 'wrap' },
  colCenter: { alignItems: 'center' },
});
