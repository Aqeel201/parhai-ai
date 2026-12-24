import { ReactNode } from 'react';
import { Platform, View, ViewStyle, StyleProp } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { C } from '@/theme';

/** Top inset: the real status bar on device; the 47px mock status bar height on web previews. */
export function useTopInset() {
  const ins = useSafeAreaInsets();
  return Platform.OS === 'web' ? 47 : Math.max(ins.top, 24);
}
export function useBottomInset() {
  const ins = useSafeAreaInsets();
  return Platform.OS === 'web' ? 0 : ins.bottom;
}

export function Screen({ children, bg = C.bg, light, style, noTop }: { children?: ReactNode; bg?: string; light?: boolean; style?: StyleProp<ViewStyle>; noTop?: boolean }) {
  const top = useTopInset();
  return (
    <View style={[{ flex: 1, backgroundColor: bg, paddingTop: noTop ? 0 : top }, style]}>
      <StatusBar style={light ? 'light' : 'dark'} />
      {children}
    </View>
  );
}
