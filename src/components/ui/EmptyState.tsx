/**
 * @file EmptyState.tsx
 * @description Shown when there is nothing yet: one sentence and at most one action.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module components/ui/EmptyState
 */
import { StateMessage, type StateMessageProps } from './StateMessage';

type EmptyStateProps = Omit<StateMessageProps, 'isAlert' | 'note'>;

export function EmptyState(props: EmptyStateProps) {
  return <StateMessage {...props} />;
}
