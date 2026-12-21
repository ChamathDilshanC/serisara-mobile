/**
 * @file lottie-react-native.tsx
 * @description Animations as empty views. The real ones need the native library.
 * @author ChamathDilshanC
 * @created 2026-12-21
 * @lastModified 2026-12-21
 * @module __mocks__/lottie-react-native
 */
import { Component } from 'react';
import { View } from 'react-native';

export default class LottieView extends Component<Record<string, unknown>> {
  pause() {}
  resume() {}

  render() {
    const { autoPlay = false, loop, progress } = this.props;
    const state = autoPlay ? (loop ? 'loops' : 'plays once') : `still at ${String(progress)}`;
    return <View testID="animation" accessibilityValue={{ text: state }} />;
  }
}
