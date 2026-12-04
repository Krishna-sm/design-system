import { useState } from 'react';
import { StyleSheet, View, type ViewProps } from 'react-native';
import { useTokens } from '@base-ds/tokens/react-native';
import { Text } from './Text.tsx';

export const PROGRESS_COMPACT_BREAKPOINT = 560;

export type ProgressStep = {
  value: string;
  label: string;
};

export type ProgressStepState = 'done' | 'current' | 'pending';

export type ResolvedProgressStep = ProgressStep & {
  index: number;
  state: ProgressStepState;
};

export function resolveProgressSteps(
  steps: readonly ProgressStep[],
  value: string
): { currentIndex: number; resolved: ResolvedProgressStep[] } {
  const currentIndex = steps.findIndex((step) => step.value === value);
  const resolved = steps.map((step, index) => {
    const state: ProgressStepState =
      currentIndex >= 0 && index < currentIndex
        ? 'done'
        : index === currentIndex
          ? 'current'
          : 'pending';
    return { ...step, index, state };
  });
  return { currentIndex, resolved };
}

export type ProgressProps = Omit<ViewProps, 'children'> & {
  steps: readonly ProgressStep[];
  /** The active step's `value`. Steps before it render as done. */
  value: string;
  /** Accessible name for the stage rail. Defaults to `"Progress"`. */
  label?: string;
  /** Override responsive label collapsing (normally hides non-current labels below 560px). */
  showAllLabels?: boolean;
};

/**
 * Steps as non-interactive dots along one hairline. Current steps carry
 * `accent` fill with a soft ring; done steps carry `accentBg` with an
 * `accent` border; pending steps use `edge`. Below 560px wide only the
 * current label shows.
 */
export function Progress({
  steps,
  value,
  label = 'Progress',
  showAllLabels,
  style,
  onLayout,
  ...props
}: ProgressProps) {
  const tokens = useTokens();
  const [width, setWidth] = useState<number | null>(null);
  const { currentIndex, resolved } = resolveProgressSteps(steps, value);
  const currentStep = currentIndex >= 0 ? steps[currentIndex] : undefined;
  const showEveryLabel = showAllLabels ?? (width !== null && width >= PROGRESS_COMPACT_BREAKPOINT);

  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{
        min: 0,
        max: steps.length,
        now: currentIndex >= 0 ? currentIndex + 1 : 0,
        text: currentStep?.label,
      }}
      {...props}
      onLayout={(event) => {
        setWidth(event.nativeEvent.layout.width);
        onLayout?.(event);
      }}
      style={[styles.root, style]}
    >
      {resolved.map((step, index) => {
        const isCurrent = step.state === 'current';
        const isDone = step.state === 'done';
        const isLast = index === resolved.length - 1;
        const showLabel = isCurrent || showEveryLabel;

        return (
          <View key={step.value} style={styles.stepColumn}>
            <View style={styles.trackRow}>
              <View style={styles.dotSlot}>
                {isCurrent && (
                  <View
                    pointerEvents="none"
                    style={[styles.currentHalo, { backgroundColor: tokens.colors.accentHover }]}
                  />
                )}
                <View
                  style={[
                    styles.dot,
                    {
                      borderColor: isCurrent || isDone ? tokens.colors.accent : tokens.colors.edge,
                      backgroundColor: isCurrent
                        ? tokens.colors.accent
                        : isDone
                          ? tokens.colors.accentBg
                          : 'transparent',
                    },
                  ]}
                />
              </View>
              {!isLast && (
                <View
                  style={[
                    styles.connector,
                    {
                      height: tokens.borderWidth.ios,
                      backgroundColor: isDone ? tokens.colors.accent : tokens.colors.edgeMuted,
                    },
                  ]}
                />
              )}
            </View>
            {showLabel && (
              <Text
                variant="caption"
                weight={isCurrent ? 'medium' : 'regular'}
                tone={isCurrent ? 'ink' : 'ink-subtle'}
                numberOfLines={1}
                style={{ marginTop: tokens.spacing['1.5'] }}
              >
                {step.label}
              </Text>
            )}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    width: '100%',
  },
  stepColumn: {
    flex: 1,
    minWidth: 0,
    alignItems: 'flex-start',
  },
  trackRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    height: 16,
  },
  dotSlot: {
    width: 10,
    height: 10,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  currentHalo: {
    position: 'absolute',
    width: 16,
    height: 16,
    borderRadius: 8,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 1,
  },
  connector: {
    flex: 1,
  },
});
