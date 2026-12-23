/**
 * @file BottomSheet.tsx
 * @description Panel that covers the lower part of the screen. Closes with its button, a tap
 *   outside or the system's back action.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-23
 * @module components/ui/BottomSheet
 */
import type { ReactNode } from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useReducedMotion } from '@/lib/useReducedMotion';

import { IconCircleButton } from './IconCircleButton';
import { CloseIcon } from './icons';

interface BottomSheetProps {
  isOpen: boolean;
  title: string;
  closeLabel: string;
  onClose: () => void;
  children: ReactNode;
}

export function BottomSheet({ isOpen, title, closeLabel, onClose, children }: BottomSheetProps) {
  const { bottom } = useSafeAreaInsets();
  const isReduced = useReducedMotion();
  return (
    <Modal
      visible={isOpen}
      transparent
      animationType={isReduced ? 'none' : 'slide'}
      onRequestClose={onClose}
    >
      <View className="flex-1 justify-end">
        {/* Screen readers use the close button instead. */}
        <Pressable
          aria-hidden
          accessible={false}
          onPress={onClose}
          className="absolute inset-0 bg-scrim"
        />
        <View
          accessibilityViewIsModal
          className="max-h-[85%] rounded-t-sheet bg-surface-container-lowest px-screen pt-3"
          style={{ paddingBottom: bottom + 24 }}
        >
          <View aria-hidden className="mb-3 h-1 w-8 self-center rounded-pill bg-outline" />
          <View className="mb-4 flex-row items-center justify-between gap-4">
            <Text
              accessibilityRole="header"
              className="flex-1 font-heading text-heading text-on-surface"
            >
              {title}
            </Text>
            <IconCircleButton tone="plain" icon={CloseIcon} label={closeLabel} onPress={onClose} />
          </View>
          <ScrollView showsVerticalScrollIndicator={false}>{children}</ScrollView>
        </View>
      </View>
    </Modal>
  );
}
