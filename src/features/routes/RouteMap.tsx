/**
 * @file RouteMap.tsx
 * @description Google map with the chosen route coloured by traffic, the other routes in grey,
 *   and numbered stops.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module features/routes/RouteMap
 */
import { useEffect, useMemo, useRef } from 'react';
import { Text, View } from 'react-native';
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from 'react-native-maps';

import { decodePolyline, type Position } from '@/lib/geo';
import { useTranslation } from '@/lib/i18n';
import { colors } from '@/theme/tokens';

import { colorLine } from './segments';
import type { Route } from './useRoutes';

export interface RouteMapProps {
  routes: Route[];
  selectedId: string;
  onSelect: (id: string) => void;
  /** In the order of the route. */
  stops: { key: string; name: string; position: Position }[];
}

const LINE_WIDTH = 6;
const PADDING = { top: 70, right: 50, bottom: 50, left: 50 };

const toLatLng = ({ lat, lng }: Position) => ({ latitude: lat, longitude: lng });

export function RouteMap({ routes, selectedId, onSelect, stops }: RouteMapProps) {
  const { t } = useTranslation();
  const map = useRef<MapView>(null);
  const lines = useMemo(
    () => routes.map((route) => ({ route, points: decodePolyline(route.polyline) })),
    [routes],
  );
  const selected = lines.find(({ route }) => route.id === selectedId);
  const colored = useMemo(
    () => (selected ? colorLine(selected.points, selected.route.traffic_segments) : []),
    [selected],
  );

  const showAll = () => {
    const all = lines.flatMap(({ points }) => points).map(toLatLng);
    if (all.length > 0) {
      map.current?.fitToCoordinates(all, { edgePadding: PADDING, animated: false });
    }
  };
  useEffect(showAll, [lines]);

  return (
    <MapView
      ref={map}
      provider={PROVIDER_GOOGLE}
      style={{ flex: 1 }}
      accessibilityLabel={t('route.map')}
      onMapReady={showAll}
      toolbarEnabled={false}
      rotateEnabled={false}
      pitchEnabled={false}
    >
      {lines
        .filter(({ route }) => route.id !== selectedId)
        .map(({ route, points }) => (
          <Polyline
            key={route.id}
            coordinates={points.map(toLatLng)}
            strokeColor={colors.muted}
            strokeWidth={LINE_WIDTH - 1}
            tappable
            onPress={() => onSelect(route.id)}
          />
        ))}
      {colored.map((line) => (
        <Polyline
          key={`${selectedId}-${line.key}`}
          coordinates={line.points.map(toLatLng)}
          strokeColor={line.color}
          strokeWidth={LINE_WIDTH}
          zIndex={1}
        />
      ))}
      {stops.map((stop, index) => (
        <Marker
          key={stop.key}
          coordinate={toLatLng(stop.position)}
          title={stop.name}
          anchor={{ x: 0.5, y: 0.5 }}
          zIndex={2}
        >
          <View className="h-8 w-8 items-center justify-center rounded-pill border-2 border-surface bg-ink">
            <Text maxFontSizeMultiplier={1} className="font-medium text-caption text-on-dark">
              {index + 1}
            </Text>
          </View>
        </Marker>
      ))}
    </MapView>
  );
}
