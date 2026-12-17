/**
 * @file ErrorState.tsx
 * @description Shown when something failed: what happened and how to recover. Announced by screen
 *   readers.
 * @author ChamathDilshanC
 * @created 2026-12-17
 * @lastModified 2026-12-17
 * @module components/ui/ErrorState
 */
import { ErrorIcon } from './icons';
import { StateMessage, type StateMessageProps } from './StateMessage';

type ErrorStateProps = Omit<StateMessageProps, 'isAlert' | 'icon'> &
  Partial<Pick<StateMessageProps, 'icon'>>;

/** Pass an action only if trying again can help. */
export function ErrorState({ icon = ErrorIcon, ...props }: ErrorStateProps) {
  return <StateMessage {...props} icon={icon} isAlert />;
}
