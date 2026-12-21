/**
 * @file RouteLinks.tsx
 * @description Buttons that hand the trip over to Google Maps, as a whole, in parts or stop by
 *   stop, and its destination to Waze.
 * @author ChamathDilshanC
 * @created 2026-12-21
 * @lastModified 2026-12-21
 * @module features/routes/RouteLinks
 */
import { useState } from 'react';
import { Linking, Text, View } from 'react-native';

import { ForwardIcon, IconCircleButton, NavigationIcon, PrimaryButton } from '@/components/ui';
import { useTranslation } from '@/lib/i18n';
import { googleMapsUrl, googleNavigationUrl, partsOf, wazeUrl } from '@/lib/navigation';
import { type DraftStop, nameOf, type TravelMode } from '@/stores/tripDraft';

interface RouteLinksProps {
  /** In the order of the route. */
  stops: DraftStop[];
  travelMode: TravelMode;
}

const open = (url: string) => void Linking.openURL(url);

export function RouteLinks({ stops, travelMode }: RouteLinksProps) {
  const { t } = useTranslation();
  // The key and not the number, because a refresh can change the order.
  const [nextKey, setNextKey] = useState<string | null>(null);
  // Nobody has to be led to where they are.
  const first = stops[0]?.isUserPosition ? 1 : 0;
  const at = Math.max(
    first,
    stops.findIndex(({ key }) => key === nextKey),
  );
  const next = stops[at];
  const destination = stops.at(-1);
  const isMotorised = travelMode === 'DRIVE' || travelMode === 'TWO_WHEELER';
  const parts = partsOf(stops);
  // After the last stop it starts again with the first.
  const goOn = () => setNextKey(stops[at + 1]?.key ?? null);

  return (
    <View className="gap-6">
      <View className="gap-3">
        <PrimaryButton
          icon={NavigationIcon}
          label={t('route.google')}
          onPress={() => open(googleMapsUrl(stops, travelMode))}
        />
        <Text className="font-medium text-caption text-muted">{t('route.googleHint')}</Text>
        {parts.length > 0 ? (
          <>
            <Text className="font-medium text-caption text-muted">{t('route.parts')}</Text>
            {parts.map(({ from, to, stops: part }) => (
              <PrimaryButton
                key={from}
                variant="secondary"
                label={t('route.part', { from, to })}
                onPress={() => open(googleMapsUrl(part, travelMode))}
              />
            ))}
          </>
        ) : null}
      </View>
      <View className="gap-3">
        {next ? (
          <View className="flex-row items-center gap-3">
            <View className="flex-1">
              <PrimaryButton
                variant="secondary"
                icon={NavigationIcon}
                label={t('route.navigate', { name: nameOf(next) })}
                onPress={() => {
                  open(googleNavigationUrl(next, travelMode));
                  goOn();
                }}
              />
            </View>
            {stops.length - first > 1 ? (
              <IconCircleButton
                tone="plain"
                icon={ForwardIcon}
                label={t('route.skip')}
                onPress={goOn}
              />
            ) : null}
          </View>
        ) : null}
        {destination && isMotorised ? (
          <PrimaryButton
            variant="secondary"
            icon={NavigationIcon}
            label={t('route.waze')}
            onPress={() => open(wazeUrl(destination))}
          />
        ) : null}
      </View>
    </View>
  );
}
