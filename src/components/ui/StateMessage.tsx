/**
 * @file StateMessage.tsx
 * @description The shared layout behind EmptyState and ErrorState.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-23
 * @module components/ui/StateMessage
 */
import { Text, View } from 'react-native';

import { useAnnouncement } from '@/lib/useAnnouncement';
import { colors } from '@/theme/tokens';

import type { Icon } from './icons';
import { PrimaryButton } from './PrimaryButton';

export interface StateMessageProps {
  icon: Icon;
  title: string;
  text?: string;
  /** Small print, for example a request ID for support. */
  note?: string;
  action?: { label: string; onPress: () => void; isDisabled?: boolean };
  isAlert?: boolean;
}

const ICON_SIZE = 32;

export function StateMessage({
  icon: IconComponent,
  title,
  text,
  note,
  action,
  isAlert = false,
}: StateMessageProps) {
  useAnnouncement(isAlert ? title : null);
  return (
    <View className="items-center gap-3 px-screen py-8">
      <View
        className={`h-16 w-16 items-center justify-center rounded-pill ${
          isAlert ? 'bg-error-container' : 'bg-primary-container'
        }`}
      >
        <IconComponent
          color={isAlert ? colors['on-error-container'] : colors['on-primary-container']}
          size={ICON_SIZE}
        />
      </View>
      {/* Only the texts form the alert. Grouping the button too would make it unreachable. */}
      <View
        accessible={isAlert}
        accessibilityRole={isAlert ? 'alert' : undefined}
        accessibilityLiveRegion={isAlert ? 'polite' : 'none'}
        className="gap-3"
      >
        <Text className="text-center font-heading text-heading text-on-surface">{title}</Text>
        {text ? (
          <Text className="text-center font-body text-body text-on-surface-variant">{text}</Text>
        ) : null}
      </View>
      {action ? (
        <View className="mt-2">
          <PrimaryButton variant="secondary" {...action} />
        </View>
      ) : null}
      {note ? (
        <Text selectable className="text-center font-medium text-caption text-on-surface-variant">
          {note}
        </Text>
      ) : null}
    </View>
  );
}
