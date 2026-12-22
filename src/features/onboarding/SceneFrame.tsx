/**
 * @file SceneFrame.tsx
 * @description The frame of a picture of the intro. Pictures are drawn in fixed units and scaled
 *   to the room that the text leaves, so small phones show all of it.
 * @author ChamathDilshanC
 * @created 2026-12-22
 * @lastModified 2026-12-22
 * @module features/onboarding/SceneFrame
 */
import { type ReactNode, useState } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';

import { illustration } from '@/theme/tokens';

/** Width of every picture in its own units: the width of a 390 point screen without margins. */
export const SCENE_WIDTH = 342;
const SCENE_HEIGHT = 400;
/** Large phones and tablets show the picture a little larger, not to the full width. */
const MAX_SCALE = 1.2;

/** Picture texts keep their size, because larger ones would cover each other. They are not read. */
export const SCENE_TEXT_SCALE = 1;

interface SceneFrameProps {
  children: ReactNode;
  /** In the units of the picture. */
  height?: number;
}

/** Hidden from screen readers: the title and the text below say the same. */
export function SceneFrame({ children, height = SCENE_HEIGHT }: SceneFrameProps) {
  const [room, setRoom] = useState<{ width: number; height: number } | null>(null);
  const scale = room ? Math.min(room.width / SCENE_WIDTH, room.height / height, MAX_SCALE) : 0;
  return (
    <View
      testID="scene"
      aria-hidden
      className="flex-1 items-center justify-center"
      onLayout={({ nativeEvent }) => setRoom(nativeEvent.layout)}
    >
      {scale > 0 ? (
        <View pointerEvents="none" style={{ width: SCENE_WIDTH * scale, height: height * scale }}>
          <View
            style={{
              width: SCENE_WIDTH,
              height,
              transformOrigin: 'left top',
              transform: [{ scale }],
            }}
          >
            {children}
          </View>
        </View>
      ) : null}
    </View>
  );
}

interface GlowProps {
  /** Unique on the screen: browsers share gradient IDs between all pictures. */
  id: string;
  left: number;
  top: number;
  size: number;
}

/** The soft light behind a picture. */
export function Glow({ id, left, top, size }: GlowProps) {
  const [centre, edge] = illustration.glow;
  return (
    <Svg width={size} height={size} style={{ position: 'absolute', left, top }}>
      <Defs>
        <RadialGradient id={id} cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor={centre} />
          <Stop offset="0.6" stopColor={edge} />
          <Stop offset="0.72" stopColor={edge} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Circle cx={size / 2} cy={size / 2} r={size / 2} fill={`url(#${id})`} />
    </Svg>
  );
}
