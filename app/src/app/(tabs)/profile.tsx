// 13 Profile & settings
import { ReactNode } from 'react';
import { Alert, Platform, Pressable, ScrollView, View } from 'react-native';
import { router } from 'expo-router';
import { Screen } from '@/components/Screen';
import { T } from '@/components/T';
import { Icon, IconName } from '@/components/Icon';
import { Badge, Card, Grad, IconBtn, Row, Toggle, Cap } from '@/components/ui';
import { C } from '@/theme';
import { levels, langOptions } from '@/data/mock';
import { useSession } from '@/store/session';
import type { Lang } from '@/data/types';
import { appVersion, initials } from '@/utils';
import { hasServerSession } from '@/api/client';

const LANG_LABEL: Record<Lang, string> = { en: 'English', ur: 'اردو', roman: 'Roman Urdu', mix: 'English + اردو' };
const REMINDERS = ['6:00 PM', '7:00 PM', '8:00 PM', '9:00 PM', 'Off'];

export default function Profile() {
  const { user, prefs, setPrefs, signOut, streak, resetStats, syncStatus, sync } = useSession();
  const online = hasServerSession();
  const syncLabel = !online ? 'This phone only' : syncStatus === 'syncing' ? 'Syncing…' : sync.dirty.length ? 'Waiting for internet' : 'Up to date';
  const level = levels.find((l) => l.id === prefs.level)?.title ?? 'Entry test prep';
  const isPro = user?.plan === 'pro';
  const cycleLang = () => { const ids = langOptions.map((o) => o.id); setPrefs({ lang: ids[(ids.indexOf(prefs.lang) + 1) % ids.length] }); };
  const cycleReminder = () => setPrefs({ reminder: REMINDERS[(REMINDERS.indexOf(prefs.reminder) + 1) % REMINDERS.length] });
  const doSignOut = () => { signOut(); router.replace('/signin'); };
  return (
    <Screen>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 4, paddingBottom: 24 }} showsVerticalScrollIndicator={false}>
        <Row between><T w={800} s={26} lh={31} style={{ letterSpacing: -0.5 }}>Profile</T><IconBtn name="pencil" size={19} onPress={() => router.push('/setup')} /></Row>
        <Card style={{ marginTop: 14, borderRadius: 22, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Grad style={{ width: 58, height: 58, borderRadius: 19, alignItems: 'center', justifyContent: 'center' }}><T w={800} s={20} c="#fff">{initials(user?.name)}</T></Grad>
          <View style={{ flex: 1 }}>
            <T w={700} s={17}>{user?.name ?? 'Student'}</T>
            <T s={13} c={C.slate}>{level} · {prefs.exam} 2027</T>
            <Row gap={8} style={{ marginTop: 6 }}>
              <Badge label={isPro ? 'Pro plan' : 'Free plan'} bg={isPro ? C.p50 : C.bg} fg={isPro ? C.p : C.slate} />
              <Badge label={`${streak} day${streak === 1 ? '' : 's'}`} bg={C.amber50} fg={C.amberDark} icon={<Icon name="flame" size={12} color={C.amber} />} />
            </Row>
          </View>
        </Card>
        {!isPro && (
          <Pressable testID="profile-pro" onPress={() => router.push('/paywall')}>
            <Grad style={{ marginTop: 12, borderRadius: 18, paddingVertical: 14, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <Icon name="crown" size={24} color={C.crown} fill={C.crown} />
              <View style={{ flex: 1 }}><T w={700} c="#fff">Upgrade to Pro</T><T s={12} c="rgba(255,255,255,0.85)">More questions, Rs 208/mo</T></View>
              <T w={800} s={13} c={C.p} style={{ backgroundColor: '#fff', paddingVertical: 7, paddingHorizontal: 12, borderRadius: 10, overflow: 'hidden' }}>Try free</T>
            </Grad>
          </Pressable>
        )}
        <Cap style={{ marginTop: 16, marginBottom: 8, marginLeft: 4 }}>Learning</Cap>
        <Card style={{ padding: 0, borderRadius: 18, overflow: 'hidden' }}>
          <Item icon="book" fg="#0E9F6E" bg="#EEFBF5" label="Exam" value={prefs.exam} onPress={() => router.push('/setup')} />
          <Item icon="globe" fg="#2D9CDB" bg="#E8F4FB" label="Explanation style" value={LANG_LABEL[prefs.lang]} urduValue={prefs.lang === 'ur' || prefs.lang === 'mix'} onPress={cycleLang} />
          <Item icon="bulb" fg="#FF9F1C" bg="#FFF4E0" label="Hints before answers" right={<Toggle on={prefs.hints} onPress={() => setPrefs({ hints: !prefs.hints })} />} />
          <Item icon="bell" fg="#16A34A" bg="#E8F7EE" label="Daily reminder" value={prefs.reminder} onPress={cycleReminder} last />
        </Card>
        <Cap style={{ marginTop: 16, marginBottom: 8, marginLeft: 4 }}>Friends & account</Cap>
        <Card style={{ padding: 0, borderRadius: 18, overflow: 'hidden' }}>
          <Item icon="users" fg="#FF9F1C" bg="#FFF4E0" label="Study groups" onPress={() => router.push('/group')} testID="profile-groups" />
          <Item icon="refresh" fg="#2D9CDB" bg="#E8F4FB" label="Progress backup" value={syncLabel} testID="profile-sync" />
          {online ? <Item icon="lock" fg="#0E9F6E" bg="#EEFBF5" label="Change password" onPress={() => router.push('/password')} testID="profile-password" /> : null}
          <Item icon="shield" fg="#0E9F6E" bg="#EEFBF5" label="Privacy & AI data" onPress={() => router.push('/privacy')} />
          <Item icon="info" fg="#2D9CDB" bg="#E8F4FB" label="About Parhai AI" value={`v${appVersion()}`} onPress={() => router.push('/about')} testID="profile-about" />
          <Item icon="refresh" fg="#FF9F1C" bg="#FFF4E0" label="Reset study progress" onPress={() => (Platform.OS === 'web' ? resetStats() : Alert.alert('Reset progress?', 'Streak, scores and flashcard progress on this phone will be cleared.', [{ text: 'Cancel', style: 'cancel' }, { text: 'Reset', style: 'destructive', onPress: resetStats }]))} />
          <Item icon="trash" fg="#F04F5E" bg="#FDECEE" label="Delete account" onPress={() => router.push('/delete-account')} testID="profile-delete" />
          <Item icon="logout" fg="#F04F5E" bg="#FDECEE" label="Sign out" danger last onPress={() => (Platform.OS === 'web' ? doSignOut() : Alert.alert('Sign out?', 'You can sign back in any time.', [{ text: 'Cancel', style: 'cancel' }, { text: 'Sign out', style: 'destructive', onPress: doSignOut }]))} testID="signout" />
        </Card>
        <T s={11} c={C.slate3} center style={{ marginTop: 16 }}>Parhai AI {appVersion()} · Har sawal, asaan jawab</T>
      </ScrollView>
    </Screen>
  );
}

function Item({ icon, fg, bg, label, value, right, onPress, last, danger, urduValue, testID }: {
  icon: IconName; fg: string; bg: string; label: string; value?: string; right?: ReactNode; onPress?: () => void; last?: boolean; danger?: boolean; urduValue?: boolean; testID?: string;
}) {
  return (
    <Pressable testID={testID} onPress={onPress} style={({ pressed }) => [{ height: 48, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 12, borderBottomWidth: last ? 0 : 1, borderBottomColor: C.line, backgroundColor: pressed && onPress ? C.bg : C.white }]}>
      <View style={{ width: 34, height: 34, borderRadius: 10, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}><Icon name={icon} size={18} color={fg} /></View>
      <T w={600} s={15} c={danger ? C.coral : C.ink} style={{ flex: 1 }}>{label}</T>
      {value ? <T w={urduValue ? 600 : 500} s={13} c={C.slate} lh={urduValue ? 22 : 17}>{value}</T> : null}
      {right ?? (onPress && !danger ? <Icon name="chev" size={16} color={C.slate3} /> : null)}
    </Pressable>
  );
}
