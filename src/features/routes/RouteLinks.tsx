/**
 * @file RouteLinks.tsx
 * @description Buttons that hand the trip over to Google Maps, as a whole, in parts or stop by
 *   stop, and its destination to Waze.
 * @author ChamathDilshanC
 * @created 2026-12-21
 * @lastModified 2026-12-23
 * @module features/routes/RouteLinks
 */
import { useState } from 'react';
import { Text, View } from 'react-native';

import { LinkNotice } from '@/components/LinkNotice';
import { ForwardIcon, IconCircleButton, NavigationIcon, PrimaryButton } from '@/components/ui';
import { useTranslation } from '@/lib/i18n';
import { googleMapsLinks, partsOf, wazeLinks } from '@/lib/navigation';
import { useOpenLink } from '@/lib/useOpenLink';
import { type DraftStop, nameOf, type TravelMode } from '@/stores/tripDraft';

interface RouteLinksProps {
  /** In the order of the route. */
  stops: DraftStop[];
  travelMode: TravelMode;
}

export function RouteLinks({ stops, travelMode }: RouteLinksProps) {
  const { t } = useTranslation();
  const { open, isFailed } = useOpenLink();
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
  const navigate = async (stop: DraftStop) => {
    // One stop without an origin, so Google Maps starts at the user and offers other routes.
    if (await open(...googleMapsLinks([stop], travelMode))) goOn();
  };

  return (
    <View className="gap-6">
      <View className="gap-3">
        <PrimaryButton
          icon={NavigationIcon}
          label={t('route.google')}
          onPress={() => void open(...googleMapsLinks(stops, travelMode))}
        />
        <Text className="font-medium text-caption text-on-surface-variant">
          {t(stops.length > 2 ? 'route.googleHintStops' : 'route.googleHint')}
        </Text>
        {parts.length > 0 ? (
          <>
            <Text className="font-medium text-caption text-on-surface-variant">
              {t('route.parts')}
            </Text>
            {parts.map(({ from, to, stops: part }) => (
              <PrimaryButton
                key={from}
                variant="secondary"
                label={t('route.part', { from, to })}
                onPress={() => void open(...googleMapsLinks(part, travelMode))}
              />
            ))}
          </>
        ) : null}
      </View>
      {/* Between the two groups, so it is in sight of every button. */}
      {isFailed ? <LinkNotice /> : null}
      <View className="gap-3">
        {next ? (
          <View className="flex-row items-center gap-3">
            <View className="flex-1">
              <PrimaryButton
                variant="secondary"
                icon={NavigationIcon}
                label={t('route.navigate', { name: nameOf(next) })}
                onPress={() => void navigate(next)}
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
        <Text className="font-medium text-caption text-on-surface-variant">
          {t('route.navigateHint')}
        </Text>
        {destination && isMotorised ? (
          <PrimaryButton
            variant="secondary"
            icon={NavigationIcon}
            label={t('route.waze')}
            onPress={() => void open(...wazeLinks(destination))}
          />
        ) : null}
      </View>
    </View>
  );
}
