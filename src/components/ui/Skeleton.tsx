/**
 * @file Skeleton.tsx
 * @description Grey shape that stands for content while it loads. Does not pulse if the user
 *   wants less motion.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module components/ui/Skeleton
 */
import { View, type ViewStyle } from 'react-native';

interface SkeletonProps {
  className?: string;
  /** Only for sizes that are known at run time. */
  style?: ViewStyle;
}

/** Hidden from screen readers. Mark the surrounding view as busy instead. */
export function Skeleton({ className = 'rounded-tile', style }: SkeletonProps) {
  return (
    <View
      aria-hidden
      style={style}
      className={`animate-pulse bg-surface-strong motion-reduce:animate-none ${className}`}
    />
  );
}
