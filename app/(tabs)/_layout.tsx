/**
 * @file _layout.tsx
 * @description The four main tabs with our own tab bar.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-21
 * @module app/(tabs)/_layout
 */
import { Tabs } from 'expo-router';

import { HeartIcon, HomeIcon, PinIcon, ProfileIcon, TabBar, TripsIcon } from '@/components/ui';
import { useTranslation } from '@/lib/i18n';

const TABS = {
  index: { label: 'tabs.home', icon: HomeIcon },
  explore: { label: 'tabs.explore', icon: PinIcon },
  trips: { label: 'tabs.trips', icon: TripsIcon },
  saved: { label: 'tabs.saved', icon: HeartIcon },
  profile: { label: 'tabs.profile', icon: ProfileIcon },
} as const;

export default function TabsLayout() {
  const { t } = useTranslation();
  return (
    <Tabs
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: 'white' } }}
      tabBar={({ state, emitter, navigateToTab, insets }) => (
        <TabBar
          bottomInset={insets.bottom}
          items={state.routes.flatMap((route, index) => {
            const tab = TABS[route.name as keyof typeof TABS];
            if (!tab) return [];
            const isActive = state.index === index;
            const onPress = () => {
              const event = emitter.emit({
                type: 'tabPress',
                target: route.key,
                canPreventDefault: true,
              });
              if (!isActive && !event.defaultPrevented) navigateToTab(route.key);
            };
            return [{ key: route.key, label: t(tab.label), icon: tab.icon, isActive, onPress }];
          })}
        />
      )}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="explore" />
      <Tabs.Screen name="trips" />
      <Tabs.Screen name="saved" />
      <Tabs.Screen name="profile" />
    </Tabs>
  );
}
