import { Platform, type KeyboardAvoidingViewProps } from 'react-native';

/** Consistent keyboard avoidance across auth, onboarding, and app forms. */
export function getKeyboardAvoidingProps(offset = 0): Pick<
  KeyboardAvoidingViewProps,
  'behavior' | 'keyboardVerticalOffset'
> {
  return {
    behavior: Platform.OS === 'ios' ? 'padding' : undefined,
    keyboardVerticalOffset: offset,
  };
}

/** Extra scroll padding so tab-bar screens clear the bottom navigator. */
export const TAB_SCREEN_BOTTOM_CLASS = 'pb-24';
