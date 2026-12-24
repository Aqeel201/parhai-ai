// 12 Paywall (UI only: no billing in this preview)
import { useState } from 'react';
import { Alert, Platform, Pressable, ScrollView, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Screen, useTopInset } from '@/components/Screen';
import { T } from '@/components/T';
import { Icon } from '@/components/Icon';
import { Btn, Card, Grad, IconBtn, Row } from '@/components/ui';
import { C } from '@/theme';
import { plans, proFeatures } from '@/data/mock';
import { useSession } from '@/store/session';

export default function Paywall() {
  const top = useTopInset();
  const { goPro } = useSession();
  const { limit } = useLocalSearchParams<{ limit?: string }>();
  const [plan, setPlan] = useState<'yearly' | 'monthly'>('yearly');
  const close = () => (router.canGoBack() ? router.back() : router.replace('/home'));
  const start = () => {
    const msg = 'Payments are not live in this preview. Pro is unlocked on this phone for testing only. Real subscriptions will use Google Play Billing.';
    goPro();
    if (Platform.OS === 'web') { close(); return; }
    Alert.alert('Preview mode', msg, [{ text: 'OK', onPress: close }]);
  };
  return (
    <Screen noTop light>
      <Grad style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 300 + (top - 47) }} />
      <View style={{ position: 'absolute', width: 260, height: 260, borderRadius: 130, backgroundColor: 'rgba(255,255,255,0.08)', top: -90, right: -80 }} />
      <ScrollView contentContainerStyle={{ paddingTop: top, paddingBottom: 200 }}>
        <Row between style={{ paddingHorizontal: 20, paddingTop: 2 }}>
          <IconBtn name="close" flat color="#fff" style={{ backgroundColor: 'rgba(255,255,255,0.16)' }} onPress={close} testID="paywall-close" />
          <Pressable onPress={() => Alert.alert('Restore', 'No purchases found on this account.')}><T w={600} s={14} c="rgba(255,255,255,0.9)">Restore</T></Pressable>
        </Row>
        <View style={{ alignItems: 'center', paddingTop: 4, paddingHorizontal: 20 }}>
          <View style={{ width: 64, height: 64, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.18)', alignItems: 'center', justifyContent: 'center' }}><Icon name="crown" size={34} color={C.crown} fill={C.crown} /></View>
          <T w={800} s={30} c="#fff" lh={36} style={{ marginTop: 10, letterSpacing: -0.6 }}>Parhai AI Pro</T>
          <T c="rgba(255,255,255,0.88)" style={{ marginTop: 2 }}>More help, every day</T>
          {limit ? <T testID="paywall-limit" w={600} s={13} c={C.white} center style={{ marginTop: 8, backgroundColor: 'rgba(0,0,0,0.15)', borderRadius: 10, paddingVertical: 6, paddingHorizontal: 10, overflow: 'hidden' }}>You have used today’s 5 free questions. They come back at midnight (PKT). Quizzes and flashcards stay free.</T> : null}
        </View>
        <Card style={{ marginTop: 22, marginHorizontal: 20, borderRadius: 24, padding: 18, gap: 12 }}>
          {proFeatures.map((f) => (
            <Row key={f} gap={12}>
              <View style={{ width: 24, height: 24, borderRadius: 8, backgroundColor: C.mint50, alignItems: 'center', justifyContent: 'center' }}><Icon name="check" size={15} sw={3} color={C.mint} /></View>
              <T w={500} s={15}>{f}</T>
            </Row>
          ))}
        </Card>
        <View style={{ paddingTop: 14, paddingHorizontal: 20, gap: 10 }}>
          {plans.map((p) => {
            const on = plan === p.id;
            return (
              <Pressable key={p.id} testID={`plan-${p.id}`} onPress={() => setPlan(p.id)} style={{ borderWidth: on ? 2 : 1.5, borderColor: on ? C.p : C.line, backgroundColor: on ? C.p50 : '#fff', borderRadius: 18, paddingVertical: 14, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: p.badge ? 4 : 0 }}>
                {p.badge ? <View style={{ position: 'absolute', top: -11, right: 16, backgroundColor: C.mint, borderRadius: 999, paddingVertical: 4, paddingHorizontal: 9 }}><T w={700} s={12} c="#fff" lh={16}>{p.badge}</T></View> : null}
                <Row gap={12}>
                  <View style={{ width: 22, height: 22, borderRadius: 11, borderWidth: on ? 6 : 2, borderColor: on ? C.p : C.slate3, backgroundColor: '#fff' }} />
                  <View><T w={700}>{p.title}</T><T s={13} c={C.slate}>{p.sub}</T></View>
                </Row>
                <View style={{ alignItems: 'flex-end' }}><T w={700}>{p.price}</T><T s={11} c={C.slate}>{p.per}</T></View>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
      <View style={{ position: 'absolute', bottom: 30, left: 20, right: 20, backgroundColor: C.bg }}>
        <Row gap={8} style={{ justifyContent: 'center', marginBottom: 14 }}><Icon name="shield" size={16} color={C.mint} /><T s={13} c={C.ink7}>Free plan stays free: 5 questions a day</T></Row>
        <Btn testID="paywall-start" title={plan === 'yearly' ? 'Start free trial' : 'Subscribe monthly'} iconRight={null} onPress={start} />
        <T s={12} c={C.slate} center lh={17} style={{ marginTop: 10 }}>Billed securely through Google Play · Cancel anytime{'\n'}Terms · Privacy · Prices in PKR</T>
      </View>
    </Screen>
  );
}
