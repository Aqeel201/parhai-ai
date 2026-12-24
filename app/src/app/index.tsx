// 01 Splash
import { useEffect } from 'react';
import { Pressable, View } from 'react-native';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Grad, Logo } from '@/components/ui';
import { T } from '@/components/T';
import { useSession } from '@/store/session';

export default function Splash() {
  const { onboarded, user } = useSession();
  const next = () => router.replace(!onboarded ? '/onboarding' : !user ? '/signin' : '/home');
  useEffect(() => { const t = setTimeout(next, 1800); return () => clearTimeout(t); }, []);
  return (
    <Pressable style={{ flex: 1 }} onPress={next} testID="splash">
      <StatusBar style="light" />
      <Grad style={{ flex: 1, overflow: 'hidden' }}>
        <View style={{ position: 'absolute', width: 420, height: 420, borderRadius: 210, backgroundColor: 'rgba(255,255,255,0.07)', top: -120, right: -160 }} />
        <View style={{ position: 'absolute', width: 300, height: 300, borderRadius: 150, backgroundColor: 'rgba(255,255,255,0.06)', bottom: -80, left: -120 }} />
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingBottom: 60 }}>
          <View style={{ borderRadius: 30, borderWidth: 3, borderColor: 'rgba(255,255,255,0.35)', boxShadow: '0px 20px 50px rgba(5,50,35,0.40)' }}>
            <Logo size={128} />
          </View>
          <T w={800} s={38} c="#fff" style={{ letterSpacing: -1, marginTop: 26 }} lh={46}>Parhai AI</T>
          <T w={600} s={17} c="rgba(255,255,255,0.9)" style={{ marginTop: 8 }}>Har sawal, asaan jawab</T>
          <T urdu s={18} c="rgba(255,255,255,0.75)" style={{ marginTop: 2, textAlign: 'center' }}>پڑھائی، اب آسان</T>
        </View>
        <View style={{ position: 'absolute', bottom: 70, left: 0, right: 0, alignItems: 'center' }}>
          <View style={{ flexDirection: 'row', gap: 8, marginBottom: 18 }}>
            {['MDCAT', 'ECAT', 'BS', 'CSS'].map((x) => (
              <View key={x} style={{ paddingVertical: 7, paddingHorizontal: 12, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.16)' }}>
                <T w={600} s={13} c="#fff" lh={18}>{x}</T>
              </View>
            ))}
          </View>
          <T s={13} c="rgba(255,255,255,0.8)">For students 18+ in Pakistan</T>
        </View>
      </Grad>
    </Pressable>
  );
}
