/**
 * @file CrashScreen.tsx
 * @description Replaces the app after an error while drawing, and reports that error.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-23
 * @module components/CrashScreen
 */
import type { ErrorBoundaryProps } from 'expo-router';
import { useEffect } from 'react';
import { View } from 'react-native';

import { useTranslation } from '@/lib/i18n';
import { reportError } from '@/lib/monitoring';

import { ErrorState } from './ui';

export function CrashScreen({ error, retry }: ErrorBoundaryProps) {
  const { t } = useTranslation();
  useEffect(() => reportError(error), [error]);
  return (
    <View className="flex-1 justify-center bg-surface-container-lowest">
      <ErrorState
        title={t('errors.crash.title')}
        text={t('errors.crash.text')}
        action={{ label: t('common.retry'), onPress: () => void retry() }}
      />
    </View>
  );
}
