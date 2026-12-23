/**
 * @file StartTimeSheet.tsx
 * @description Panel to choose when a trip starts: now, or a day and a time.
 * @author ChamathDilshanC
 * @created 2026-12-21
 * @lastModified 2026-12-23
 * @module features/trips/StartTimeSheet
 */

import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { BottomSheet, FadeIn, FilterChip, PrimaryButton } from '@/components/ui';
import { formatDay, formatMoment } from '@/lib/format';
import { useTranslation } from '@/lib/i18n';
import { MAX_FONT_SCALE } from '@/theme/tokens';

import { fit, HOURS, isOpen, MINUTES, startDays, toIso, toStart, twoDigits } from './startTime';

interface StartTimeSheetProps {
  /** Null for a trip that starts now. */
  value: string | null;
  onChange: (value: string | null) => void;
  onClose: () => void;
}

const HOURS_PER_ROW = 6;
/** When most trips start. */
const USUAL_HOUR = 8;

interface NumberRowProps {
  /** What the numbers mean, for screen readers. */
  unit: string;
  numbers: number[];
  value: number;
  isDisabled: (number: number) => boolean;
  onChange: (number: number) => void;
}

function NumberRow({ unit, numbers, value, isDisabled, onChange }: NumberRowProps) {
  return (
    <View className="flex-row gap-1">
      {numbers.map((number) => {
        const isSelected = number === value;
        const isOver = isDisabled(number);
        return (
          <Pressable
            key={number}
            accessibilityRole="radio"
            accessibilityLabel={`${unit} ${twoDigits(number)}`}
            aria-checked={isSelected}
            aria-disabled={isOver}
            disabled={isOver}
            onPress={() => onChange(number)}
            className={`min-h-touch flex-1 items-center justify-center rounded-panel active:opacity-70 ${
              isSelected ? 'bg-primary' : 'bg-surface-container'
            } ${isOver ? 'opacity-40' : ''}`}
          >
            <Text
              maxFontSizeMultiplier={MAX_FONT_SCALE}
              className={`font-label text-label ${isSelected ? 'text-on-dark' : 'text-on-surface'}`}
            >
              {twoDigits(number)}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/** Render it only while it is open. */
export function StartTimeSheet({ value, onChange, onClose }: StartTimeSheetProps) {
  const { t } = useTranslation();
  // Stays the same while the panel is open, so that no choice disappears under a finger.
  const [now] = useState(() => Date.now());
  const [days] = useState(() => startDays(now));
  const [start, setStart] = useState(() => {
    const saved = value ? toStart(Date.parse(value)) : null;
    return saved && days.includes(saved.date) && isOpen(saved, now) ? saved : null;
  });

  const chooseDay = (date: string) =>
    setStart(fit({ hour: USUAL_HOUR, minute: 0, ...start, date }, now));

  const confirm = () => {
    onChange(start && toIso(start));
    onClose();
  };

  return (
    <BottomSheet
      isOpen
      title={t('trip.when.title')}
      closeLabel={t('common.close')}
      onClose={onClose}
    >
      <View className="gap-5 pb-2">
        <ScrollView
          horizontal
          accessibilityRole="radiogroup"
          accessibilityLabel={t('trip.when.day')}
          showsHorizontalScrollIndicator={false}
          contentContainerClassName="gap-3"
        >
          <FilterChip
            label={t('trip.when.now')}
            isSelected={!start}
            onPress={() => setStart(null)}
          />
          {days.map((date) => (
            <FilterChip
              key={date}
              label={formatDay(date, t, now)}
              isSelected={date === start?.date}
              onPress={() => chooseDay(date)}
            />
          ))}
        </ScrollView>
        {start ? (
          <FadeIn>
            <View className="gap-5">
              <View
                accessibilityRole="radiogroup"
                accessibilityLabel={t('trip.when.hour')}
                className="gap-1"
              >
                <Text className="pb-1 font-medium text-caption text-on-surface-variant">
                  {t('trip.when.hour')}
                </Text>
                {HOURS.filter((hour) => hour % HOURS_PER_ROW === 0).map((first) => (
                  <NumberRow
                    key={first}
                    unit={t('trip.when.hour')}
                    numbers={HOURS.slice(first, first + HOURS_PER_ROW)}
                    value={start.hour}
                    isDisabled={(hour) => !isOpen({ ...start, hour, minute: 45 }, now)}
                    onChange={(hour) => setStart(fit({ ...start, hour }, now))}
                  />
                ))}
              </View>
              <View
                accessibilityRole="radiogroup"
                accessibilityLabel={t('trip.when.minute')}
                className="gap-1"
              >
                <Text className="pb-1 font-medium text-caption text-on-surface-variant">
                  {t('trip.when.minute')}
                </Text>
                <NumberRow
                  unit={t('trip.when.minute')}
                  numbers={MINUTES}
                  value={start.minute}
                  isDisabled={(minute) => !isOpen({ ...start, minute }, now)}
                  onChange={(minute) => setStart({ ...start, minute })}
                />
              </View>
            </View>
          </FadeIn>
        ) : null}
        <PrimaryButton
          label={t('trip.when.starts', {
            time: start ? formatMoment(toIso(start), t, now) : t('trip.when.now'),
          })}
          onPress={confirm}
        />
      </View>
    </BottomSheet>
  );
}
