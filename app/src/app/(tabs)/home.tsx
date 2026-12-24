// 05 Home
import { useCallback, useState } from 'react';
import { Alert, Pressable, RefreshControl, ScrollView, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { Screen } from '@/components/Screen';
import { T } from '@/components/T';
import { Icon } from '@/components/Icon';
import { Card, EmptyState, Grad, IconBtn, IconTile, Prog, Row } from '@/components/ui';
import { C, F, shadow } from '@/theme';
import { subjects } from '@/data/mock';
import { msUntilPktMidnight } from '@/logic/day';
import { FREE_LIMIT, useSession } from '@/store/session';
import { initials } from '@/utils';


export default function Home() {
  const { user, prefs, freeLeft, history, streak, stats, refresh, now, refreshUsage, syncNow } = useSession();
  const [refreshing, setRefreshing] = useState(false);
  const onRefresh = useCallback(() => { setRefreshing(true); refresh(); refreshUsage(); syncNow(); setTimeout(() => setRefreshing(false), 400); }, [refresh, refreshUsage, syncNow]);
  const hrs = Math.max(1, Math.ceil(msUntilPktMidnight(now) / 3600e3));
  const [q, setQ] = useState('');
  const first = (user?.name || 'Student').split(' ')[0];
  const mySubjects = subjects.filter((s) => prefs.subjects.includes(s.id)).slice(0, 3);
  const shown = mySubjects.length ? mySubjects : subjects.slice(0, 3);
  const isPro = user?.plan === 'pro';
  const recentItems = history.slice(0, 3).map((h) => ({ id: h.id, title: h.question, meta: `${h.topic} · ${ago(h.createdAt, now)}`, subject: h.subject, math: /[=²′]/.test(h.question), answerId: h.id }));
  const solved = (id: string) => (stats.subjects[id]?.asked ?? 0) + (stats.subjects[id]?.total ?? 0);
  const ask = () => { if (q.trim()) { router.push({ pathname: '/answer', params: { q: q.trim() } }); setQ(''); } };
  const pick = async () => {
    const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.6, base64: false });
    if (!r.canceled && r.assets[0]) router.push({ pathname: '/scan', params: { uri: r.assets[0].uri } });
  };
  return (
    <Screen>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 2, paddingBottom: 24 }} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled"
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[C.p]} tintColor={C.p} />}>
        <Row between>
          <Row gap={12}>
            <Grad style={{ width: 44, height: 44, borderRadius: 15, alignItems: 'center', justifyContent: 'center' }}><T w={800} c="#fff">{initials(user?.name)}</T></Grad>
            <View><T s={13} c={C.slate}>Assalam o Alaikum</T><T w={700} s={19} lh={23}>{first}</T></View>
          </Row>
          <Row gap={8}>
            <Pressable onPress={() => router.push('/progress')} style={{ flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: C.amber50, paddingVertical: 8, paddingHorizontal: 12, borderRadius: 999 }}>
              <Icon name="flame" size={18} color={C.amber} fill={C.flameFill} /><T w={700} s={14} c={C.amberDark} lh={18}>{streak}</T>
            </Pressable>
            <IconBtn name="bell" size={21} onPress={() => Alert.alert('Reminders', `Daily study reminder is set for ${prefs.reminder}.`)} />
          </Row>
        </Row>

        <Grad style={[{ marginTop: 18, borderRadius: 24, padding: 18, overflow: 'hidden' }, shadow.raised]}>
          <View style={{ position: 'absolute', width: 180, height: 180, borderRadius: 90, backgroundColor: 'rgba(255,255,255,0.08)', right: -50, top: -70 }} />
          <T w={700} s={20} c="#fff" lh={25} style={{ letterSpacing: -0.3 }}>What are you stuck on?</T>
          <T s={13} c="rgba(255,255,255,0.85)" style={{ marginTop: 2 }}>Snap, type or speak your question</T>
          <View style={{ marginTop: 14, height: 50, borderRadius: 15, backgroundColor: '#fff', flexDirection: 'row', alignItems: 'center', paddingLeft: 14, paddingRight: 6, gap: 8 }}>
            <TextInput testID="home-question" value={q} onChangeText={setQ} onSubmitEditing={ask} returnKeyType="send" placeholder="Type or paste a question…" placeholderTextColor={C.slate}
              style={{ flex: 1, fontFamily: F[400], fontSize: 14, color: C.ink, paddingVertical: 0, outlineStyle: 'none' } as any} />
            <Pressable testID="home-ask" onPress={q.trim() ? ask : () => Alert.alert('Voice questions', 'Voice input is coming in the next version. Type or scan for now.')}
              style={{ width: 38, height: 38, borderRadius: 12, backgroundColor: C.p50, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name={q.trim() ? 'send' : 'mic'} size={q.trim() ? 18 : 20} color={C.p} />
            </Pressable>
          </View>
          <Row gap={8} style={{ marginTop: 10 }}>
            <Pressable testID="home-scan" onPress={() => router.push('/scan')} style={{ flex: 1.4, height: 46, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.2)', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
              <Icon name="camera" size={20} color="#fff" /><T w={700} c="#fff">Scan question</T>
            </Pressable>
            <Pressable onPress={pick} style={{ flex: 1, height: 46, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.12)', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
              <Icon name="image" size={19} color="#fff" /><T w={600} s={14} c="#fff">Gallery</T>
            </Pressable>
          </Row>
        </Grad>

        <Card onPress={() => router.push('/paywall')} style={{ marginTop: 12, paddingVertical: 12, paddingHorizontal: 14, borderRadius: 16, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Icon name="bolt" size={20} color={C.p} />
          <View style={{ flex: 1 }}>
            <Row between>
              <T w={700} s={13}>{isPro ? 'Pro: fair-use questions' : `${freeLeft} of ${FREE_LIMIT} free questions left today`}</T>
              <T w={700} s={13} c={C.p}>{isPro ? 'Pro' : 'Go Pro'}</T>
            </Row>
            <Prog pct={isPro ? 100 : (freeLeft / FREE_LIMIT) * 100} h={6} style={{ marginTop: 6 }} />
            {!isPro && <T s={11} c={C.slate} style={{ marginTop: 4 }}>Resets at midnight (PKT) · in about {hrs} h</T>}
          </View>
        </Card>

        <Row between style={{ marginTop: 18, marginBottom: 10 }}>
          <T w={700} s={17}>Subjects</T>
          <Pressable onPress={() => router.push('/practice')}><T w={600} s={13} c={C.p}>See all</T></Pressable>
        </Row>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          {shown.map((s) => (
            <Card key={s.id} onPress={() => router.push({ pathname: '/practice', params: { subject: s.id } })} style={{ flex: 1, padding: 12, borderRadius: 18 }}>
              <IconTile name={s.icon} fg={s.color} bg={s.bg} size={38} iconSize={21} />
              <T w={700} s={14} style={{ marginTop: 8 }}>{s.name}</T>
              <T s={12} c={C.slate}>{solved(s.id)} solved</T>
            </Card>
          ))}
        </View>

        <Row between style={{ marginTop: 18, marginBottom: 10 }}>
          <T w={700} s={17}>Recent</T>
          <Pressable onPress={() => router.push('/history')}><T w={600} s={13} c={C.p}>History</T></Pressable>
        </Row>
        {recentItems.length === 0 && <EmptyState icon="spark" title="No questions yet" text="Type or scan your first question above. Your answers are saved on this phone." />}
        {recentItems.map((r, k) => {
          const sub = subjects.find((s) => s.id === r.subject);
          return (
            <Card key={r.id + k} onPress={() => router.push({ pathname: '/answer', params: { id: r.answerId } })} style={{ padding: 12, borderRadius: 16, flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: k ? 8 : 0 }}>
              <IconTile name={r.subject === 'biology' ? 'leaf' : sub?.icon ?? 'pi'} fg={r.subject === 'biology' ? C.mint : C.p} bg={r.subject === 'biology' ? C.mint50 : C.p50} />
              <View style={{ flex: 1, minWidth: 0 }}>
                <T w={700} s={14} math={r.math} numberOfLines={1}>{r.title}</T>
                <T s={12} c={C.slate}>{r.meta}</T>
              </View>
              <Icon name="chev" size={18} color={C.slate3} />
            </Card>
          );
        })}
      </ScrollView>
    </Screen>
  );
}

function ago(iso: string | undefined, now: number) {
  if (!iso) return 'Saved';
  const m = Math.round((now - Date.parse(iso)) / 60000);
  if (m < 1) return 'Just now';
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.round(h / 24);
  return d === 1 ? 'Yesterday' : `${d} days ago`;
}
