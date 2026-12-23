/**
 * @file useScreenReader.ts
 * @description Whether a screen reader is on. Follows changes of the setting.
 * @author ChamathDilshanC
 * @created 2026-12-23
 * @lastModified 2026-12-23
 * @module lib/useScreenReader
 */
import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

export function useScreenReader() {
  const [isOn, setIsOn] = useState(false);
  useEffect(() => {
    let isMounted = true;
    void AccessibilityInfo.isScreenReaderEnabled().then((value) => {
      if (isMounted) setIsOn(value);
    });
    const subscription = AccessibilityInfo.addEventListener('screenReaderChanged', setIsOn);
    return () => {
      isMounted = false;
      subscription.remove();
    };
  }, []);
  return isOn;
}
