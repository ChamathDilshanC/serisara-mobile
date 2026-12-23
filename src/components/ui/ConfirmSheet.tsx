/**
 * @file ConfirmSheet.tsx
 * @description Asks before something that cannot be undone.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-23
 * @module components/ui/ConfirmSheet
 */
import { Text, View } from 'react-native';

import { BottomSheet } from './BottomSheet';
import { PrimaryButton } from './PrimaryButton';

interface ConfirmSheetProps {
  title: string;
  text: string;
  /** Names the action, for example "Delete trip". */
  confirmLabel: string;
  cancelLabel: string;
  /** Shows the button in red. */
  isDestructive?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

/** Render it only while the question is open. */
export function ConfirmSheet(props: ConfirmSheetProps) {
  return (
    <BottomSheet isOpen title={props.title} closeLabel={props.cancelLabel} onClose={props.onClose}>
      <View className="gap-5 pb-2">
        <Text className="font-body text-body text-on-surface-variant">{props.text}</Text>
        <PrimaryButton
          variant={props.isDestructive ? 'danger' : 'primary'}
          label={props.confirmLabel}
          onPress={() => {
            props.onClose();
            props.onConfirm();
          }}
        />
      </View>
    </BottomSheet>
  );
}
