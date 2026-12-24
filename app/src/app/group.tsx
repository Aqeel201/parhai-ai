// Study group leaderboard (opened from Progress / Profile / Practice)
import { useEffect, useState } from 'react';
import { Alert, Platform, ScrollView, Share, View } from 'react-native';
import { router } from 'expo-router';
import { Screen } from '@/components/Screen';
import { T } from '@/components/T';
import { Icon } from '@/components/Icon';
import { Btn, Card, Grad, IconBtn, Row } from '@/components/ui';
import { C, shadow } from '@/theme';
import { api } from '@/api/client';
import { progress as mockProgress } from '@/data/mock';
import type { Progress } from '@/data/types';
import { initials } from '@/utils';

export default function Group() {
  const [p, setP] = useState<Progress>(mockProgress);
  useEffect(() => { api.progress().then(setP).catch(() => {}); }, []);
  const invite = async () => {
    const message = 'Join my Parhai AI study group "MDCAT 2027"! Code: PARHAI-MD27';
    if (Platform.OS === 'web') return Alert.alert('Invite', message);
    await Share.share({ message }).catch(() => {});
  };
  return (
    <Screen>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 6, paddingBottom: 12 }}>
        <IconBtn name="back" onPress={() => (router.canGoBack() ? router.back() : router.replace('/progress'))} testID="group-back" />
        <View style={{ alignItems: 'center' }}><T w={700} s={17}>Study group</T><T s={13} c={C.slate}>{p.group.name} · {p.group.friends} friends</T></View>
        <View style={{ width: 42 }} />
      </View>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 120 }}>
        <Grad style={[{ borderRadius: 22, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 14 }, shadow.raised]}>
          <Icon name="trophy" size={36} color={C.crown} />
          <View style={{ flex: 1 }}><T w={800} s={20} c="#fff">You are #{p.group.rank} this week</T><T s={12} c="rgba(255,255,255,0.85)">Solve 3 more MCQs to pass Sana</T></View>
        </Grad>
        <Card style={{ marginTop: 12, borderRadius: 20, padding: 0, overflow: 'hidden' }}>
          {p.group.members.map((m, k) => (
            <View key={m.name} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingHorizontal: 14, borderBottomWidth: k === p.group.members.length - 1 ? 0 : 1, borderBottomColor: C.line, backgroundColor: m.me ? C.p50 : '#fff' }}>
              <T w={800} s={15} c={k < 3 ? C.amberDark : C.slate} style={{ width: 22 }}>{k + 1}</T>
              <View style={{ width: 36, height: 36, borderRadius: 12, backgroundColor: m.me ? C.p : C.bg, alignItems: 'center', justifyContent: 'center' }}><T w={800} s={13} c={m.me ? '#fff' : C.ink7}>{initials(m.name.replace(' (you)', ''))}</T></View>
              <T w={m.me ? 800 : 600} style={{ flex: 1 }}>{m.name}</T>
              <T w={700} s={13} c={C.p}>{m.xp} XP</T>
            </View>
          ))}
        </Card>
        <T s={12} c={C.slate} center style={{ marginTop: 12 }}>Preview with sample members — real study groups are coming soon. Groups will only share XP and streaks, never your questions or chats.</T>
      </ScrollView>
      <View style={{ position: 'absolute', bottom: 34, left: 20, right: 20 }}>
        <Btn title="Invite friends" icon={<Icon name="plus" size={20} color="#fff" />} iconRight={null} onPress={invite} />
      </View>
    </Screen>
  );
}
