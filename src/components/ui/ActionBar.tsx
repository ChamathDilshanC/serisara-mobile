/**
 * @file ActionBar.tsx
 * @description The bar at the bottom of a screen that holds its main action, within reach of the
 *   thumb and always in view.
 * @author ChamathDilshanC
 * @created 2026-12-23
 * @lastModified 2026-12-23
 * @module components/ui/ActionBar
 */
import type { ReactNode } from 'react';
import { View } from 'react-native';

interface ActionBarProps {
  children: ReactNode;
  /**
   * The bottom inset of the safe area. Leave it at 0 above the tab bar, which keeps its own
   * distance from the edge.
   */
  bottomInset?: number;
  /**
   * Centres one button at its own width, like the extended floating button of Material 3.
   * Otherwise the buttons fill the width.
   */
  isCentered?: boolean;
}

const PADDING = 12;

/**
 * Takes its place below the content instead of lying over it, so it never hides the last row
 * of a list. The line on top separates it from content that scrolls beneath.
 *
 * @example
 * <ActionBar isCentered>
 *   <PrimaryButton icon={PlusIcon} label={t('trips.plan')} onPress={plan} />
 * </ActionBar>
 */
export function ActionBar({ children, bottomInset = 0, isCentered = false }: ActionBarProps) {
  return (
    <View
      className={`gap-3 border-t border-outline-variant bg-surface px-screen ${
        isCentered ? 'items-center' : ''
      }`}
      style={{ paddingTop: PADDING, paddingBottom: bottomInset + PADDING }}
    >
      {children}
    </View>
  );
}
