/**
 * @file ExploreFooter.tsx
 * @description Below the list: more places, why some are missing, the map and the credits.
 * @author ChamathDilshanC
 * @created 2026-12-21
 * @lastModified 2026-12-23
 * @module features/explore/ExploreFooter
 */
import { useRouter } from 'expo-router';
import { Text, View } from 'react-native';

import { LinkNotice } from '@/components/LinkNotice';
import { MapCredit } from '@/components/MapCredit';
import { ListRow, NavigationIcon, PrimaryButton, ProfileIcon, RefreshIcon } from '@/components/ui';
import type { Schemas } from '@/lib/api';
import { formatDistance } from '@/lib/format';
import { useTranslation } from '@/lib/i18n';
import { googleMapsAreaLinks } from '@/lib/navigation';
import { useOpenLink } from '@/lib/useOpenLink';
import { useExploreSearch } from '@/stores/exploreSearch';

import { FEW } from './items';
import type { Search } from './useExplore';

interface ExploreFooterProps {
  search: Search;
  answer: Schemas['ExploreResponse'];
  /** Null if all places are on the screen. */
  onMore: (() => void) | null;
  onRetry: () => void;
  isOffline: boolean;
}

/** Says why there are no places of the map provider. */
function ProviderNotice({
  status,
  onRetry,
}: {
  status: Schemas['ProviderStatus'];
  onRetry: () => void;
}) {
  const { t } = useTranslation();
  const router = useRouter();
  if (status === 'ok') return null;
  if (status === 'sign_in_required') {
    return (
      <ListRow
        icon={ProfileIcon}
        title={t('explore.guest.title')}
        details={t('explore.guest.text')}
        onPress={() => router.push('/sign-in')}
      />
    );
  }
  return (
    <View className="gap-3">
      <Text className="font-body text-body text-on-surface-variant">
        {t(status === 'limit_reached' ? 'explore.limit' : 'explore.unavailable')}
      </Text>
      {status === 'unavailable' ? (
        <PrimaryButton
          variant="secondary"
          icon={RefreshIcon}
          label={t('common.retry')}
          onPress={onRetry}
        />
      ) : null}
    </View>
  );
}

export function ExploreFooter({ search, answer, onMore, onRetry, isOffline }: ExploreFooterProps) {
  const { t } = useTranslation();
  const { open, isFailed } = useOpenLink();
  const change = useExploreSearch((state) => state.change);
  const count = answer.own_places.length + answer.places.length;
  const wider = search.radius < 25 ? 25 : search.radius < 50 ? 50 : null;
  return (
    <View className="gap-4 px-screen pt-4">
      {onMore ? (
        <PrimaryButton variant="secondary" label={t('explore.more')} onPress={onMore} />
      ) : null}
      {isOffline ? null : <ProviderNotice status={answer.provider_status} onRetry={onRetry} />}
      {!isOffline && count < FEW && wider ? (
        <PrimaryButton
          variant="secondary"
          label={t('explore.wider', { distance: formatDistance(wider * 1000, t) })}
          onPress={() => change({ radius: wider })}
        />
      ) : null}
      <PrimaryButton
        variant="secondary"
        icon={NavigationIcon}
        label={t('explore.google')}
        onPress={() => void open(...googleMapsAreaLinks(search.position, search.radius))}
      />
      {isFailed ? <LinkNotice /> : null}
      {answer.places.length > 0 ? <MapCredit /> : null}
    </View>
  );
}
