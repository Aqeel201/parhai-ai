// Study groups (real, stored on the Parhai AI server): create a group, join with a 6-character code,
// weekly XP leaderboard, leave. Only display names and XP are shown, never email or phone.
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Platform, Pressable, RefreshControl, ScrollView, Share, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { Screen } from '@/components/Screen';
import { T } from '@/components/T';
import { Icon } from '@/components/Icon';
import { Btn, Card, Grad, IconBtn, Row } from '@/components/ui';
import { C, F, shadow } from '@/theme';
import { api, ApiError, hasServerSession, type StudyGroup } from '@/api/client';
import { useSession } from '@/store/session';
import { initials } from '@/utils';
import { isInviteCode, normalizeInvite } from '@/logic/sync';
import { haptic } from '@/haptics';

export default function Group() {
  const s = useSession();
  const online = hasServerSession();
  const [groups, setGroups] = useState<StudyGroup[] | null>(null);
  const [sel, setSel] = useState(0);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState<'none' | 'create' | 'join'>('none');
  const [name, setName] = useState(`${s.prefs.exam} 2027`);
  const [code, setCode] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    if (!online) return;
    try { await s.syncNow(); const g = await api.groups(); setGroups(g); setErr(''); if (!g.length) setMode('none'); } catch (e) {
      setErr(e instanceof ApiError ? e.message : 'Could not load your groups. Check your internet.'); setGroups((g) => g ?? []);
    }
  }, [online]);
  useEffect(() => { load(); }, [load]);
  const g = groups?.[Math.min(sel, (groups?.length ?? 1) - 1)];

  const create = async () => {
    if (name.trim().length < 3) return setErr('Group name needs at least 3 characters.');
    setBusy(true); setErr('');
    try { const ng = await api.createGroup(name.trim()); setGroups((x) => [...(x ?? []), ng]); setSel(groups?.length ?? 0); setMode('none'); haptic.success(); } catch (e) {
      setErr(e instanceof ApiError ? e.message : 'Could not create the group. Check your internet.');
    } finally { setBusy(false); }
  };
  const join = async () => {
    const c = normalizeInvite(code);
    if (!isInviteCode(c)) return setErr('Invite codes have 6 letters/numbers, e.g. K7M2QX.');
    setBusy(true); setErr('');
    try {
      const r = await api.joinGroup(c);
      const list = await api.groups(); setGroups(list); setSel(Math.max(0, list.findIndex((x) => x.id === r.group.id)));
      setMode('none'); setCode(''); haptic.success();
    } catch (e) { setErr(e instanceof ApiError ? e.message : 'Could not join. Check your internet.'); } finally { setBusy(false); }
  };
  const invite = async () => {
    if (!g) return;
    const message = `Join my Parhai AI study group "${g.name}"! Open the app > Profile > Study groups > Join, and enter code ${g.code}`;
    if (Platform.OS === 'web') return Alert.alert('Invite code', message);
    await Share.share({ message }).catch(() => {});
  };
  const leave = () => {
    if (!g) return;
    const doLeave = async () => {
      try { await api.leaveGroup(g.id); setSel(0); await load(); } catch (e) { setErr(e instanceof ApiError ? e.message : 'Could not leave the group.'); }
    };
    if (Platform.OS === 'web') return void doLeave();
    Alert.alert(`Leave "${g.name}"?`, 'You can join again later with the invite code.', [{ text: 'Cancel', style: 'cancel' }, { text: 'Leave', style: 'destructive', onPress: doLeave }]);
  };

  const me = g?.leaderboard.find((m) => m.me);
  const above = me && me.rank > 1 ? g!.leaderboard[me.rank - 2] : undefined;

  return (
    <Screen>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 6, paddingBottom: 12 }}>
        <IconBtn name="back" onPress={() => (router.canGoBack() ? router.back() : router.replace('/progress'))} testID="group-back" />
        <View style={{ alignItems: 'center' }}><T w={700} s={17}>Study groups</T><T s={13} c={C.slate}>{g ? `${g.name} · ${g.members}/${g.max} members` : 'Weekly XP with friends'}</T></View>
        <View style={{ width: 42 }} />
      </View>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 140 }} keyboardShouldPersistTaps="handled"
        refreshControl={online ? <RefreshControl refreshing={refreshing} onRefresh={async () => { setRefreshing(true); await load(); setRefreshing(false); }} tintColor={C.p} /> : undefined}>
        {!online ? (
          <Card style={{ borderRadius: 20, alignItems: 'center', paddingVertical: 28 }}>
            <Icon name="users" size={36} color={C.p} />
            <T w={700} s={17} style={{ marginTop: 10 }}>Sign in to use study groups</T>
            <T s={13} c={C.slate} center style={{ marginTop: 6 }}>Groups live on your Parhai AI account, so you need to be signed in and online.</T>
            <Btn title="Sign in" style={{ marginTop: 14, alignSelf: 'stretch' }} onPress={() => router.push('/signin')} />
          </Card>
        ) : groups === null ? (
          <ActivityIndicator color={C.p} style={{ marginTop: 40 }} />
        ) : (
          <>
            {groups.length > 1 && (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingBottom: 12 }}>
                {groups.map((x, i) => (
                  <Pressable key={x.id} onPress={() => setSel(i)} style={{ paddingVertical: 8, paddingHorizontal: 14, borderRadius: 12, backgroundColor: i === sel ? C.p : '#fff', borderWidth: 1, borderColor: i === sel ? C.p : C.line }}>
                    <T w={700} s={13} c={i === sel ? '#fff' : C.ink}>{x.name}</T>
                  </Pressable>
                ))}
              </ScrollView>
            )}
            {g ? (
              <>
                <Grad style={[{ borderRadius: 22, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 14 }, shadow.raised]}>
                  <Icon name="trophy" size={36} color={C.crown} />
                  <View style={{ flex: 1 }}>
                    <T testID="group-rank" w={800} s={20} c="#fff">{me ? `You are #${me.rank} this week` : 'This week'}</T>
                    <T s={12} c="rgba(255,255,255,0.85)">{above && me ? `${above.xp - me.xp + 1} XP more to pass ${above.name}` : me && g.members > 1 ? 'You are leading. Keep it up!' : 'Invite friends to compete'}</T>
                  </View>
                </Grad>
                <Card style={{ marginTop: 12, borderRadius: 20, padding: 0, overflow: 'hidden' }}>
                  {g.leaderboard.map((m, k) => (
                    <View key={m.rank + m.name} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingHorizontal: 14, borderBottomWidth: k === g.leaderboard.length - 1 ? 0 : 1, borderBottomColor: C.line, backgroundColor: m.me ? C.p50 : '#fff' }}>
                      <T w={800} s={15} c={k < 3 ? C.amberDark : C.slate} style={{ width: 22 }}>{m.rank}</T>
                      <View style={{ width: 36, height: 36, borderRadius: 12, backgroundColor: m.me ? C.p : C.bg, alignItems: 'center', justifyContent: 'center' }}><T w={800} s={13} c={m.me ? '#fff' : C.ink7}>{initials(m.name)}</T></View>
                      <T w={m.me ? 800 : 600} style={{ flex: 1 }}>{m.name}{m.me ? ' (you)' : ''}</T>
                      <T w={700} s={13} c={C.p}>{m.xp} XP</T>
                    </View>
                  ))}
                </Card>
                <Row between style={{ marginTop: 12 }}>
                  <Pressable onPress={invite}><T s={13} c={C.slate}>Invite code: <T testID="group-code" w={800} s={15} c={C.ink} style={{ letterSpacing: 2 }}>{g.code}</T></T></Pressable>
                  <Pressable testID="group-leave" onPress={leave} hitSlop={8}><T w={700} s={13} c={C.coral}>Leave group</T></Pressable>
                </Row>
                <T s={12} c={C.slate} center style={{ marginTop: 10 }}>XP from quizzes and flashcards this week (Mon–Sun, Pakistan time). Groups only show names and XP, never your questions, email or phone.</T>
              </>
            ) : (
              <Card style={{ borderRadius: 20, alignItems: 'center', paddingVertical: 24 }}>
                <Icon name="users" size={36} color={C.p} />
                <T w={700} s={17} style={{ marginTop: 10 }}>Study with friends</T>
                <T s={13} c={C.slate} center style={{ marginTop: 6 }}>Create a group and share the code, or join a friend’s group. Up to 30 members, weekly XP leaderboard.</T>
              </Card>
            )}

            {mode === 'create' && (
              <Card style={{ marginTop: 14, borderRadius: 20 }}>
                <T w={700} s={15}>Group name</T>
                <TextInput testID="group-name" value={name} onChangeText={setName} maxLength={40} placeholder="e.g. MDCAT 2027 Skardu" placeholderTextColor={C.slate3} style={inputStyle} />
                <Btn testID="group-create-go" title={busy ? 'Please wait…' : 'Create group'} iconRight={null} disabled={busy} style={{ marginTop: 10 }} onPress={create} />
              </Card>
            )}
            {mode === 'join' && (
              <Card style={{ marginTop: 14, borderRadius: 20 }}>
                <T w={700} s={15}>Invite code</T>
                <TextInput testID="group-code-input" value={code} onChangeText={(t) => setCode(t.toUpperCase())} autoCapitalize="characters" maxLength={14} placeholder="K7M2QX" placeholderTextColor={C.slate3} style={[inputStyle, { letterSpacing: 4, fontFamily: F[700] }]} />
                <Btn testID="group-join-go" title={busy ? 'Please wait…' : 'Join group'} iconRight={null} disabled={busy} style={{ marginTop: 10 }} onPress={join} />
              </Card>
            )}
            {err ? <T testID="group-error" s={13} w={600} c={C.coral} style={{ marginTop: 10 }}>{err}</T> : null}
          </>
        )}
      </ScrollView>
      {online && groups !== null && (
        <View style={{ position: 'absolute', bottom: 34, left: 20, right: 20, flexDirection: 'row', gap: 10 }}>
          {g && mode === 'none' ? (
            <>
              <Btn kind="ghost" title="Join / New" iconRight={null} style={{ flex: 1 }} onPress={() => setMode('join')} />
              <Btn title="Invite" icon={<Icon name="plus" size={20} color="#fff" />} iconRight={null} style={{ flex: 1 }} onPress={invite} />
            </>
          ) : (
            <>
              <Btn testID="group-join" kind={mode === 'join' ? 'primary' : 'ghost'} title="Join with code" iconRight={null} style={{ flex: 1 }} onPress={() => { setErr(''); setMode('join'); }} />
              <Btn testID="group-create" kind={mode === 'create' ? 'primary' : 'ghost'} title="Create group" iconRight={null} style={{ flex: 1 }} onPress={() => { setErr(''); setMode('create'); }} />
            </>
          )}
        </View>
      )}
    </Screen>
  );
}
const inputStyle = { marginTop: 8, height: 50, borderRadius: 14, backgroundColor: C.bg, paddingHorizontal: 14, fontFamily: F[500], fontSize: 16, color: C.ink, outlineStyle: 'none' } as any;
