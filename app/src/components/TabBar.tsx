import { Pressable, View } from 'react-native';
import { router } from 'expo-router';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { T } from './T';
import { Icon, IconName } from './Icon';
import { Grad } from './ui';
import { useBottomInset } from './Screen';
import { C, shadow } from '@/theme';

const META: Record<string, { label: string; icon: IconName }> = {
  home: { label: 'Home', icon: 'home' },
  practice: { label: 'Practice', icon: 'target' },
  capture: { label: 'Scan', icon: 'camera' },
  progress: { label: 'Progress', icon: 'chart' },
  profile: { label: 'Profile', icon: 'user' },
};

export function TabBar({ state, navigateToTab }: BottomTabBarProps) {
  const bottom = useBottomInset();
  return (
    <View style={{ height: 86 + Math.max(0, bottom - 20), backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: C.line, flexDirection: 'row', justifyContent: 'space-around', alignItems: 'flex-start', paddingTop: 10 }}>
      {state.routes.map((r, i) => {
        const m = META[r.name];
        if (!m) return null;
        const on = state.index === i;
        if (r.name === 'capture') {
          return (
            <Pressable key={r.key} testID="tab-scan" onPress={() => router.push('/scan')} style={{ width: 64, alignItems: 'center' }}>
              <Grad style={[{ width: 62, height: 62, borderRadius: 22, alignItems: 'center', justifyContent: 'center', marginTop: -28, borderWidth: 4, borderColor: '#fff' }, shadow.raised]}>
                <Icon name="camera" size={28} color="#fff" />
              </Grad>
            </Pressable>
          );
        }
        return (
          <Pressable key={r.key} testID={`tab-${r.name}`} onPress={() => { if (!on) navigateToTab(r.key); }} style={{ width: 64, alignItems: 'center', gap: 4 }}>
            <Icon name={m.icon} size={24} color={on ? C.p : C.slate3} />
            <T w={600} s={11} c={on ? C.p : C.slate3} lh={14}>{m.label}</T>
          </Pressable>
        );
      })}
    </View>
  );
}
