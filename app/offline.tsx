/**
 * @file offline.tsx
 * @description Guide packs for the time without a connection.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-23
 * @module app/offline
 */
import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ApiErrorState } from '@/components/ApiErrorState';
import {
  Backdrop,
  BackIcon,
  DownloadIcon,
  EmptyState,
  IconCircleButton,
  SectionHeader,
  Skeleton,
} from '@/components/ui';
import { RequireSignIn } from '@/features/auth';
import { PackRow, usePacks } from '@/features/offline';
import { useTranslation } from '@/lib/i18n';
import { useGoBack } from '@/lib/useGoBack';

export default function OfflineScreen() {
  const { t } = useTranslation();
  const goBack = useGoBack();
  const { top, bottom } = useSafeAreaInsets();
  const { items, isLoading, error, retry } = usePacks();
  return (
    <View className="flex-1">
      <Backdrop />
      <ScrollView contentContainerStyle={{ paddingTop: top + 16, paddingBottom: bottom + 24 }}>
        <View className="gap-4 px-screen">
          <IconCircleButton
            tone="plain"
            icon={BackIcon}
            label={t('common.back')}
            onPress={goBack}
          />
          <View>
            <SectionHeader title={t('offline.title')} />
            <Text className="font-body text-body text-on-surface-variant">{t('offline.text')}</Text>
          </View>
          {items.map((pack) => (
            <PackRow key={pack.id} pack={pack} />
          ))}
          {isLoading ? (
            <View accessible accessibilityLabel={t('common.loading')} className="gap-3">
              <Skeleton className="h-20 rounded-panel" />
              <Skeleton className="h-20 rounded-panel" />
            </View>
          ) : null}
        </View>
        <RequireSignIn
          icon={DownloadIcon}
          title={t('offline.guest.title')}
          text={t('offline.guest.text')}
        >
          {isLoading || items.length > 0 ? null : error ? (
            <ApiErrorState error={error} onRetry={retry} />
          ) : (
            <EmptyState
              icon={DownloadIcon}
              title={t('offline.empty.title')}
              text={t('offline.empty.text')}
            />
          )}
        </RequireSignIn>
      </ScrollView>
    </View>
  );
}
