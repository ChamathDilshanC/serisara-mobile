/**
 * @file DragHandle.tsx
 * @description Grip that reports how far it is dragged up or down.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-23
 * @module features/trips/DragHandle
 */
import { useMemo } from 'react';
import { type AccessibilityActionEvent, PanResponder, View } from 'react-native';

import { GripIcon } from '@/components/ui';
import { useTranslation } from '@/lib/i18n';
import { colors } from '@/theme/tokens';

interface DragHandleProps {
  label: string;
  index: number;
  /** Number of stops in the list. */
  count: number;
  /** These must keep their identity during a drag, because a change would interrupt it. */
  onDrag: (index: number, distance: number) => void;
  onDrop: (index: number, distance: number) => void;
  /** For screen readers, which cannot drag. */
  onStep: (index: number, step: -1 | 1) => void;
}

const ICON_SIZE = 22;

export function DragHandle({ label, index, count, onDrag, onDrop, onStep }: DragHandleProps) {
  const { t } = useTranslation();
  const responder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        // The list around it must not take the gesture over to scroll.
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: () => onDrag(index, 0),
        onPanResponderMove: (_, { dy }) => onDrag(index, dy),
        onPanResponderRelease: (_, { dy }) => onDrop(index, dy),
        onPanResponderTerminate: () => onDrop(index, 0),
      }),
    [index, onDrag, onDrop],
  );
  return (
    <View
      {...responder.panHandlers}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={label}
      aria-valuemin={1}
      aria-valuemax={count}
      aria-valuenow={index + 1}
      aria-valuetext={`${index + 1} / ${count}`}
      accessibilityActions={[
        { name: 'decrement', label: t('trip.moveUp') },
        { name: 'increment', label: t('trip.moveDown') },
      ]}
      onAccessibilityAction={({ nativeEvent }: AccessibilityActionEvent) =>
        onStep(index, nativeEvent.actionName === 'decrement' ? -1 : 1)
      }
      className="h-full w-touch items-center justify-center"
    >
      <GripIcon color={colors['on-surface-variant']} size={ICON_SIZE} />
    </View>
  );
}
