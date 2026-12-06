import type { ComponentRef, Ref } from 'react';
import { ScrollView, type ScrollViewProps, StyleSheet } from 'react-native';

export type ScrollProps = ScrollViewProps & {
  ref?: Ref<ComponentRef<typeof ScrollView>>;
  /** Ref forwarded to the underlying `ScrollView`, matching `@base-ds/web`'s `scrollRef`. */
  scrollRef?: Ref<ComponentRef<typeof ScrollView>>;
  /** Size to content up to container constraints instead of forcing `flex: 1`. */
  fit?: boolean;
};

/**
 * A vertical scroller that fills its parent without reserving gutter space
 * for a persistent scrollbar.
 */
export function Scroll({
  scrollRef,
  ref,
  fit = false,
  showsVerticalScrollIndicator = false,
  keyboardShouldPersistTaps = 'handled',
  automaticallyAdjustKeyboardInsets = true,
  style,
  children,
  ...props
}: ScrollProps) {
  return (
    <ScrollView
      ref={scrollRef ?? ref}
      showsVerticalScrollIndicator={showsVerticalScrollIndicator}
      keyboardShouldPersistTaps={keyboardShouldPersistTaps}
      automaticallyAdjustKeyboardInsets={automaticallyAdjustKeyboardInsets}
      {...props}
      style={[fit ? styles.fit : styles.base, style]}
    >
      {children}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  base: {
    flex: 1,
    minHeight: 0,
    minWidth: 0,
  },
  fit: {
    flexShrink: 1,
    minHeight: 0,
    minWidth: 0,
  },
});
