/**
 * @file StopList.tsx
 * @description The stops of a trip, sortable by dragging. Rows have a fixed height, so the target
 *   follows from the distance.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-23
 * @module features/trips/StopList
 */
import { useCallback, useState } from 'react';
import { Animated, Pressable, Text, View } from 'react-native';

import { formatDuration } from '@/lib/format';
import { useTranslation } from '@/lib/i18n';
import { type DraftStop, nameOf } from '@/stores/tripDraft';
import { MAX_FONT_SCALE, shadow } from '@/theme/tokens';

import { DragHandle } from './DragHandle';

interface StopListProps {
  stops: DraftStop[];
  onMove: (from: number, to: number) => void;
  onEdit: (key: string) => void;
  /** The screen must not scroll meanwhile. */
  onDragging: (isDragging: boolean) => void;
}

const ROW_HEIGHT = 76;

export function StopList({ stops, onMove, onEdit, onDragging }: StopListProps) {
  const { t } = useTranslation();
  const [offset] = useState(() => new Animated.Value(0));
  const [drag, setDrag] = useState<{ from: number; to: number } | null>(null);
  const last = stops.length - 1;

  const targetOf = useCallback(
    (index: number, distance: number) =>
      Math.max(0, Math.min(last, index + Math.round(distance / ROW_HEIGHT))),
    [last],
  );
  const handleDrag = useCallback(
    (index: number, distance: number) => {
      offset.setValue(distance);
      const to = targetOf(index, distance);
      setDrag((previous) => (previous?.to === to ? previous : { from: index, to }));
      onDragging(true);
    },
    [offset, onDragging, targetOf],
  );
  const handleDrop = useCallback(
    (index: number, distance: number) => {
      offset.setValue(0);
      setDrag(null);
      onDragging(false);
      const to = targetOf(index, distance);
      if (to !== index) onMove(index, to);
    },
    [offset, onDragging, onMove, targetOf],
  );
  const handleStep = useCallback(
    (index: number, step: -1 | 1) => onMove(index, index + step),
    [onMove],
  );

  /** Rows between the old and the new place make room. */
  const shiftOf = (index: number) => {
    if (!drag || index === drag.from) return 0;
    if (index > drag.from && index <= drag.to) return -ROW_HEIGHT;
    if (index < drag.from && index >= drag.to) return ROW_HEIGHT;
    return 0;
  };

  const roleOf = (stop: DraftStop, index: number) => {
    if (index === 0) return t('trip.start');
    if (index === last) return t('trip.destination');
    return stop.dwellMinutes > 0
      ? t('trip.stay', { time: formatDuration(stop.dwellMinutes * 60, t) })
      : t('trip.noStay');
  };

  return (
    <View>
      {stops.map((stop, index) => {
        const isDragged = drag?.from === index;
        const name = nameOf(stop);
        return (
          <Animated.View
            key={stop.key}
            style={[
              {
                height: ROW_HEIGHT,
                transform: [{ translateY: isDragged ? offset : shiftOf(index) }],
              },
              isDragged ? { zIndex: 1 } : null,
            ]}
          >
            <View
              className="mb-2 flex-1 flex-row items-center rounded-card border border-outline-variant bg-surface-container-low"
              style={isDragged ? shadow : undefined}
            >
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${index + 1}. ${name}, ${roleOf(stop, index)}`}
                accessibilityHint={t('trip.edit', { name })}
                onPress={() => onEdit(stop.key)}
                className="h-full flex-1 flex-row items-center gap-3 pl-4 active:opacity-70"
              >
                <View className="h-8 w-8 items-center justify-center rounded-pill bg-primary">
                  <Text maxFontSizeMultiplier={1} className="font-medium text-caption text-on-dark">
                    {index + 1}
                  </Text>
                </View>
                <View className="flex-1">
                  <Text
                    numberOfLines={1}
                    maxFontSizeMultiplier={MAX_FONT_SCALE}
                    className="font-label text-label text-on-surface"
                  >
                    {name}
                  </Text>
                  <Text
                    numberOfLines={1}
                    maxFontSizeMultiplier={MAX_FONT_SCALE}
                    className="font-medium text-caption text-on-surface-variant"
                  >
                    {roleOf(stop, index)}
                  </Text>
                </View>
              </Pressable>
              <DragHandle
                label={t('trip.move', { name })}
                index={index}
                count={stops.length}
                onDrag={handleDrag}
                onDrop={handleDrop}
                onStep={handleStep}
              />
            </View>
          </Animated.View>
        );
      })}
    </View>
  );
}
