/**
 * @file paper.ts
 * @description The React Native Paper primitive the shared components are built on, made to
 *   accept NativeWind classes. `Ripple` draws the Material 3 ripple and the state layers of
 *   pressed and hovered elements.
 * @author ChamathDilshanC
 * @created 2026-12-23
 * @lastModified 2026-12-23
 * @module components/ui/paper
 */
import { cssInterop } from 'nativewind';
import { TouchableRipple } from 'react-native-paper';

cssInterop(TouchableRipple, { className: 'style' });

export { TouchableRipple as Ripple };
