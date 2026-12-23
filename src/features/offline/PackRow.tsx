/**
 * @file PackRow.tsx
 * @description One guide pack with its button: download, update or delete.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-23
 * @module features/offline/PackRow
 */
import { useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';

import {
  ConfirmSheet,
  DownloadIcon,
  IconCircleButton,
  RefreshIcon,
  TrashIcon,
} from '@/components/ui';
import { useTranslation } from '@/lib/i18n';
import { colors } from '@/theme/tokens';

import { type PackItem, useDownload, useRemovePack } from './usePacks';

export function PackRow({ pack }: { pack: PackItem }) {
  const { t } = useTranslation();
  const { name } = pack;
  const download = useDownload(pack.id);
  const remove = useRemovePack();
  const [isAsking, setIsAsking] = useState(false);
  const isBusy = download.share !== null;

  const status = isBusy
    ? t('offline.loading', { percent: Math.round((download.share ?? 0) * 100) })
    : download.hasFailed
      ? t('offline.failed')
      : t(`offline.states.${pack.state}`);
  return (
    <View className="min-h-[76px] flex-row items-center gap-3 rounded-card border border-outline-variant bg-surface-container-low py-3 pl-4 pr-3">
      <View className="flex-1" accessible accessibilityLiveRegion="polite">
        <Text className="font-label text-label text-on-surface">{name}</Text>
        <Text
          className={`font-medium text-caption ${
            download.hasFailed ? 'text-error' : 'text-on-surface-variant'
          }`}
        >
          {`${t('offline.places', { places: pack.places_count })} · ${status}`}
        </Text>
      </View>
      {isBusy ? (
        <View className="h-touch w-touch items-center justify-center">
          <ActivityIndicator color={colors['on-surface']} />
        </View>
      ) : (
        <>
          {pack.state === 'stored' ? null : (
            <IconCircleButton
              tone="plain"
              icon={pack.state === 'outdated' ? RefreshIcon : DownloadIcon}
              label={t(pack.state === 'outdated' ? 'offline.update' : 'offline.download', { name })}
              onPress={download.start}
            />
          )}
          {pack.state === 'available' ? null : (
            <IconCircleButton
              tone="plain"
              icon={TrashIcon}
              label={t('offline.delete', { name })}
              onPress={() => setIsAsking(true)}
            />
          )}
        </>
      )}
      {isAsking ? (
        <ConfirmSheet
          title={t('offline.deleteTitle', { name })}
          text={t('offline.deleteText')}
          confirmLabel={t('offline.deleteConfirm')}
          cancelLabel={t('common.cancel')}
          onConfirm={() => remove.mutate(pack.id)}
          onClose={() => setIsAsking(false)}
        />
      ) : null}
    </View>
  );
}
