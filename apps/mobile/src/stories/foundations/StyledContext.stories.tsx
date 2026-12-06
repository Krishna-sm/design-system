import type { HueName } from '@base-ds/tokens';
import type { Meta, StoryObj } from '@storybook/react-native';
import type { LucideProps } from 'lucide-react-native';
import { Check, Sparkles, Tag, TriangleExclamationPoint } from 'lucide-react-native';
import { Component, type ComponentType, type ReactNode, useState } from 'react';
import { LogBox, StyleSheet, View } from 'react-native';
import { Icon } from '@base-ds/native/components/Icon';
import { Text, type TextProps } from '@base-ds/native/components/Text';
import { createStyledContext } from '@base-ds/native/lib/styled-context';
import { useTokens } from '@base-ds/tokens/react-native';

type ChipSize = 'sm' | 'md';

type ChipStyleContext = {
  hue: HueName;
  size: ChipSize;
  onTruncate?: () => void;
};

const [ChipProvider, useChipStyle] = createStyledContext<ChipStyleContext>('Chip');

function Chip({
  hue,
  size = 'md',
  onTruncate,
  children,
}: {
  hue: HueName;
  size?: ChipSize;
  onTruncate?: () => void;
  children?: ReactNode;
}) {
  const tokens = useTokens();
  return (
    <ChipProvider value={{ hue, size, onTruncate }}>
      <View
        style={[
          styles.chip,
          {
            backgroundColor: tokens.hues[hue].bg,
            borderRadius: tokens.radius.full,
            paddingHorizontal: size === 'sm' ? tokens.spacing['2'] : tokens.spacing['3'],
            paddingVertical: size === 'sm' ? tokens.spacing['0.5'] : tokens.spacing['1'],
            gap: size === 'sm' ? tokens.spacing['1'] : tokens.spacing['1.5'],
          },
        ]}
      >
        {children}
      </View>
    </ChipProvider>
  );
}

function ChipIcon({ as }: { as: ComponentType<LucideProps> }) {
  const { hue, size } = useChipStyle();
  const tokens = useTokens();
  return <Icon as={as} size={size === 'sm' ? 'xs' : 'sm'} color={tokens.hues[hue].ink} />;
}

function ChipText({ style, onTextLayout, ...props }: TextProps) {
  const { hue, size, onTruncate } = useChipStyle();
  const tokens = useTokens();
  return (
    <Text
      {...props}
      variant={size === 'sm' ? 'caption' : 'label'}
      style={[{ color: tokens.hues[hue].ink }, style]}
      onTextLayout={(event) => {
        onTextLayout?.(event);
        if (props.numberOfLines && event.nativeEvent.lines.length > props.numberOfLines) {
          onTruncate?.();
        }
      }}
    />
  );
}

const [BannerProvider, useBannerStyle] = createStyledContext<{ tone: 'warning' | 'failure' }>(
  'Banner'
);

function Banner({ tone, children }: { tone: 'warning' | 'failure'; children?: ReactNode }) {
  const tokens = useTokens();
  const bg = tone === 'warning' ? tokens.colors.warningBg : tokens.colors.failureBg;
  return (
    <BannerProvider value={{ tone }}>
      <View
        style={{
          backgroundColor: bg,
          borderRadius: tokens.radius.lg,
          padding: tokens.spacing['3'],
          gap: tokens.spacing['2'],
        }}
      >
        {children}
      </View>
    </BannerProvider>
  );
}

function BannerText(props: TextProps) {
  const { tone } = useBannerStyle();
  return <Text {...props} tone={tone} />;
}

const NOTES = `
# StyledContext

\`createStyledContext<T>(componentName)\` returns \`[Provider, useStyle]\` for a single component so root state flows down to named parts (\`<Component>Text\`, \`<Component>Icon\`, or role-named parts such as \`TextFieldLabel\`, \`DialogTitle\`).

## Rules
1. **Parent → child only:** Parts read their own context and throw in dev when rendered outside their root.
2. **Nesting isolation:** Each component has its own context, so a \`Chip\` (or \`Badge\`) inside a \`Banner\` (or \`Callout\`) keeps its own colors.
3. **Child → parent via callbacks:** State lives in the root; children report upward via callbacks passed through context (e.g. \`onTruncate\`, \`registerError\`), never by reading parent styles.
4. **No string auto-wrap:** Labels are always written explicitly as \`<ChipText>...</ChipText>\`; never branch on \`typeof children === 'string'\`.
`;

/**
 * Demonstrates the `createStyledContext` parts pattern with a sample `Chip`
 * (`Chip`, `ChipIcon`, `ChipText`): parent → child styling, nesting isolation,
 * child → parent callbacks, and dev-mode missing-provider guards.
 */
const meta = {
  title: 'Foundations/StyledContext',
  parameters: {
    notes: NOTES,
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const ChipDemo: Story = {
  render: () => {
    const tokens = useTokens();
    return (
      <View style={{ gap: tokens.spacing['3'] }}>
        <View style={[styles.wrap, { gap: tokens.spacing['2'] }]}>
          <Chip hue="green" size="sm">
            <ChipIcon as={Check} />
            <ChipText>Won</ChipText>
          </Chip>
          <Chip hue="blue" size="sm">
            <ChipIcon as={Tag} />
            <ChipText>Facebook</ChipText>
          </Chip>
          <Chip hue="violet" size="sm">
            <ChipIcon as={Sparkles} />
            <ChipText>Priority</ChipText>
          </Chip>
        </View>
        <View style={[styles.wrap, { gap: tokens.spacing['2'] }]}>
          <Chip hue="amber" size="md">
            <ChipIcon as={TriangleExclamationPoint} />
            <ChipText>Follow-up due</ChipText>
          </Chip>
          <Chip hue="red" size="md">
            <ChipText>Not interested</ChipText>
          </Chip>
        </View>
      </View>
    );
  },
};

export const NestingIsolation: Story = {
  render: () => {
    const tokens = useTokens();
    return (
      <Banner tone="warning">
        <BannerText variant="label">
          Banner reads Banner context (warning), while nested Chip reads Chip context (green):
        </BannerText>
        <View style={[styles.wrap, { gap: tokens.spacing['2'] }]}>
          <Chip hue="green" size="md">
            <ChipIcon as={Check} />
            <ChipText>Synced</ChipText>
          </Chip>
          <Chip hue="blue" size="sm">
            <ChipIcon as={Tag} />
            <ChipText>CRM</ChipText>
          </Chip>
        </View>
      </Banner>
    );
  },
};

export const ChildToParentCallback: Story = {
  render: () => {
    const [truncated, setTruncated] = useState(false);
    const tokens = useTokens();
    return (
      <View style={{ gap: tokens.spacing['2'] }}>
        <View style={{ maxWidth: 160 }}>
          <Chip hue="cyan" size="md" onTruncate={() => setTruncated(true)}>
            <ChipIcon as={Tag} />
            <ChipText numberOfLines={1}>Very long enterprise account tag</ChipText>
          </Chip>
        </View>
        <Text variant="caption" tone="ink-subtle">
          onTruncate reported to root: {truncated ? 'yes' : 'no'}
        </Text>
        <Text variant="caption" style={{ color: tokens.colors.inkMuted }}>
          Child parts report events up via context callbacks rather than reading parent styles.
        </Text>
      </View>
    );
  },
};

class GuardBoundary extends Component<{ children?: ReactNode }, { errorMessage: string | null }> {
  state: { errorMessage: string | null } = { errorMessage: null };

  static getDerivedStateFromError(error: unknown) {
    return { errorMessage: error instanceof Error ? error.message : String(error) };
  }

  render() {
    if (this.state.errorMessage !== null) {
      return (
        <Text variant="mono" tone="failure">
          Caught dev guard: {this.state.errorMessage}
        </Text>
      );
    }
    return this.props.children;
  }
}

export const MissingProviderGuard: Story = {
  render: () => {
    // Suppress the RedBox for this intentional error-boundary demonstration.
    LogBox?.ignoreLogs?.(['<Chip> part must be rendered inside <Chip>.']);
    return (
      <View style={{ gap: 8 }}>
        <Text variant="caption" tone="ink-muted">
          Rendering ChipText outside Chip throws immediately:
        </Text>
        <GuardBoundary>
          <ChipText>Outside root</ChipText>
        </GuardBoundary>
      </View>
    );
  },
};

const styles = StyleSheet.create({
  chip: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start' },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center' },
});
