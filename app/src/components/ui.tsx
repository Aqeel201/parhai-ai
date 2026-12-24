import { ReactNode } from 'react';
import { Pressable, View, ViewStyle, StyleProp, Image, ImageStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { C, GRAD, shadow } from '@/theme';
import { T } from './T';
import { Icon, IconName } from './Icon';

type VS = StyleProp<ViewStyle>;

export function Grad({ style, children, colors }: { style?: VS; children?: ReactNode; colors?: readonly [string, string, ...string[]] }) {
  return (
    <LinearGradient colors={colors ?? GRAD} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={style}>
      {children}
    </LinearGradient>
  );
}

export function Card({ style, children, onPress }: { style?: VS; children?: ReactNode; onPress?: () => void }) {
  const st: VS = [{ backgroundColor: C.white, borderRadius: 20, padding: 16 }, shadow.card, style];
  if (onPress) return <Pressable onPress={onPress} style={({ pressed }) => [st, pressed && { opacity: 0.85 }]}>{children}</Pressable>;
  return <View style={st}>{children}</View>;
}

export function Btn({ title, kind = 'primary', onPress, icon, iconRight = 'chev', style, disabled, testID }: {
  title?: string; kind?: 'primary' | 'ghost' | 'soft'; onPress?: () => void; icon?: ReactNode; iconRight?: IconName | null; style?: VS; disabled?: boolean; testID?: string;
}) {
  const fg = kind === 'primary' ? C.white : kind === 'soft' ? C.p600 : C.ink;
  const inner = (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, height: 54 }}>
      {icon}
      {title ? <T w={700} s={16} c={fg}>{title}</T> : null}
      {title && iconRight && kind === 'primary' ? <Icon name={iconRight} size={20} color={fg} /> : null}
    </View>
  );
  return (
    <Pressable testID={testID} onPress={disabled ? undefined : onPress} style={({ pressed }) => [{ borderRadius: 16, opacity: disabled ? 0.5 : pressed ? 0.88 : 1 }, style]}>
      {kind === 'primary' ? (
        <Grad style={[{ borderRadius: 16 }, shadow.raised]}>{inner}</Grad>
      ) : (
        <View style={{ borderRadius: 16, backgroundColor: kind === 'soft' ? C.p50 : C.white, borderWidth: kind === 'ghost' ? 1.5 : 0, borderColor: C.line }}>{inner}</View>
      )}
    </Pressable>
  );
}

export function Chip({ label, on, soft, onPress, urdu, style, color }: { label: string; on?: boolean; soft?: boolean; onPress?: () => void; urdu?: boolean; style?: VS; color?: string }) {
  const bg = on ? (color ?? C.p) : soft ? C.p50 : C.white;
  const bc = on ? (color ?? C.p) : soft ? C.p50 : C.line;
  const fg = on ? C.white : soft ? C.p600 : C.ink7;
  return (
    <Pressable onPress={onPress} style={[{ paddingVertical: urdu ? 3 : 7, paddingHorizontal: 12, borderRadius: 999, borderWidth: 1.5, backgroundColor: bg, borderColor: bc, alignSelf: 'flex-start' }, style]}>
      <T w={600} s={13} c={fg} urdu={urdu} lh={urdu ? 22 : 18}>{label}</T>
    </Pressable>
  );
}

export function Badge({ label, bg, fg, icon, style, size = 12 }: { label: string; bg: string; fg: string; icon?: ReactNode; style?: VS; size?: number }) {
  return (
    <View style={[{ flexDirection: 'row', alignItems: 'center', gap: 4, paddingVertical: 4, paddingHorizontal: 9, borderRadius: 999, backgroundColor: bg, alignSelf: 'flex-start' }, style]}>
      {icon}
      <T w={700} s={size} c={fg} lh={size + 4}>{label}</T>
    </View>
  );
}

export function IconBtn({ name, onPress, style, color = C.ink, size = 22, flat, testID }: { name: IconName; onPress?: () => void; style?: VS; color?: string; size?: number; flat?: boolean; testID?: string }) {
  return (
    <Pressable testID={testID} onPress={onPress} hitSlop={6} style={({ pressed }) => [{ width: 42, height: 42, borderRadius: 14, backgroundColor: C.white, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.7 : 1 }, !flat && shadow.card, style]}>
      <Icon name={name} size={size} color={color} />
    </Pressable>
  );
}

export function Prog({ pct, h = 8, color, style }: { pct: number; h?: number; color?: string; style?: VS }) {
  return (
    <View style={[{ height: h, borderRadius: 8, backgroundColor: C.line, overflow: 'hidden' }, style]}>
      {color ? (
        <View style={{ width: `${pct}%`, height: '100%', borderRadius: 8, backgroundColor: color }} />
      ) : (
        <Grad style={{ width: `${pct}%`, height: '100%', borderRadius: 8 }} />
      )}
    </View>
  );
}

export function Dots({ n, i }: { n: number; i: number }) {
  return (
    <View style={{ flexDirection: 'row', gap: 6, justifyContent: 'center' }}>
      {Array.from({ length: n }).map((_, k) => (
        <View key={k} style={{ width: k === i ? 24 : 8, height: 8, borderRadius: 4, backgroundColor: k === i ? C.p : C.line }} />
      ))}
    </View>
  );
}

export function Toggle({ on, onPress }: { on: boolean; onPress?: () => void }) {
  return (
    <Pressable onPress={onPress} style={{ width: 46, height: 28, borderRadius: 14, backgroundColor: on ? C.p : C.line, justifyContent: 'center' }}>
      <View style={[{ width: 22, height: 22, borderRadius: 11, backgroundColor: C.white, marginLeft: on ? 21 : 3 }, { boxShadow: '0px 1px 3px rgba(0,0,0,0.2)' }]} />
    </Pressable>
  );
}

export function Logo({ size = 56, style }: { size?: number; style?: StyleProp<ImageStyle> }) {
  return <Image source={require('../../assets/brand/logo-rounded.png')} style={[{ width: size, height: size }, style]} />;
}

export function Row({ children, style, gap = 0, between }: { children?: ReactNode; style?: VS; gap?: number; between?: boolean }) {
  return <View style={[{ flexDirection: 'row', alignItems: 'center', gap }, between && { justifyContent: 'space-between' }, style]}>{children}</View>;
}

export function IconTile({ name, fg, bg, size = 40, radius = 12, iconSize = 20 }: { name: IconName; fg: string; bg: string; size?: number; radius?: number; iconSize?: number }) {
  return (
    <View style={{ width: size, height: size, borderRadius: radius, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}>
      <Icon name={name} size={iconSize} color={fg} />
    </View>
  );
}

export function Cap({ children, style, c = C.slate }: { children: ReactNode; style?: any; c?: string }) {
  return <T w={600} s={11} c={c} style={[{ letterSpacing: 0.4, textTransform: 'uppercase' }, style]}>{children}</T>;
}
