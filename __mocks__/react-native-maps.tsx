/**
 * @file react-native-maps.tsx
 * @description Stand-in for the native map in tests. Its parts are plain views that keep their
 *   props.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module __mocks__/react-native-maps
 */
import { type Ref, useImperativeHandle } from 'react';
import { View, type ViewProps } from 'react-native';

export const PROVIDER_GOOGLE = 'google';

/** Records which area the map was asked to show. */
export const fitToCoordinates = jest.fn();

export default function MapView({ ref, ...props }: ViewProps & { ref?: Ref<object> }) {
  useImperativeHandle(ref, () => ({ fitToCoordinates }));
  return <View testID="map" {...props} />;
}

export function Marker(props: ViewProps) {
  return <View testID="marker" {...props} />;
}

export function Polyline(props: ViewProps) {
  return <View testID="polyline" {...props} />;
}
