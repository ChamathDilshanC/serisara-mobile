/**
 * @file GoogleMapsCredit.tsx
 * @description The credit Google requires where its content is shown without a Google map.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module components/GoogleMapsCredit
 */
import { Text } from 'react-native';

/** Fixed by Google: exactly this text, not translated, 12 to 16 points, in one of three colours. */
export function GoogleMapsCredit() {
  return <Text className="font-body text-caption text-google">Google Maps</Text>;
}
