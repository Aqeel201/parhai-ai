// 03 Create account / Sign in (18+ age gate with date of birth)
import { useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Screen } from '@/components/Screen';
import { T } from '@/components/T';
import { Icon } from '@/components/Icon';
import { Btn, Logo, Row } from '@/components/ui';
import { C, F } from '@/theme';
import { api, ageFromDob, ApiError, isMockMode } from '@/api/client';
import { hasStudyData } from '@/logic/sync';
import { useSession } from '@/store/session';
import { friendlyError } from '@/logic/errors';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export default function SignIn() {
  const session = useSession();
  const params = useLocalSearchParams<{ deleted?: string }>();
  const { signIn } = session;
  // v0.2 users kept everything on the phone (no server account). If their login finds no account,
  // offer to create one from the details and study data already saved here.
  const savedUser = session.user;
  const canMigrate = hasStudyData(session) || !!savedUser?.dob;
  const [noAccount, setNoAccount] = useState(false);
  const [mode, setMode] = useState<'signup' | 'login'>('signup');
  const demo = isMockMode();
  const [email, setEmail] = useState(demo ? 'ayesha.khan@gmail.com' : session.user?.email && session.user.email !== 'ayesha.khan@gmail.com' ? session.user.email : '');
  const [password, setPassword] = useState(demo ? 'parhai123' : '');
  const [show, setShow] = useState(false);
  const [day, setDay] = useState('14');
  const [month, setMonth] = useState(2);
  const [year, setYear] = useState('2006');
  const [confirm18, setConfirm18] = useState(true);
  const [monthOpen, setMonthOpen] = useState(false);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const dob = `${year.padStart(4, '0')}-${String(month + 1).padStart(2, '0')}-${day.padStart(2, '0')}`;
  const validate = (): string => {
    if (!/^\S+@\S+\.\S+$/.test(email)) return 'Please enter a valid email.';
    if (password.length < 6) return 'Password needs at least 6 characters.';
    if (mode === 'login') return '';
    const d = Number(day), y = Number(year);
    if (!d || d > 31 || !y || y < 1900 || isNaN(new Date(dob).getTime())) return 'Please enter your date of birth.';
    if (ageFromDob(dob) < 18) return 'Sorry, Parhai AI is only for students aged 18 and over.';
    if (!confirm18) return 'Please confirm you are 18 or older.';
    return '';
  };
  const submit = async (google = false) => {
    const v = google && mode === 'login' ? '' : validate();
    if (v) return setErr(v);
    setErr(''); setBusy(true); setNoAccount(false);
    try {
      const r = mode === 'signup'
        ? await api.signup({ email, password, dob, confirm18 })
        : await api.login({ email, password });
      signIn(r.token, r.user);
      router.replace(mode === 'signup' ? '/setup' : '/home');
    } catch (e) {
      if (e instanceof ApiError && e.code === 'no_account' && mode === 'login') setNoAccount(true);
      setErr(friendlyError(e).message);
    } finally { setBusy(false); }
  };
  /** One tap: create the account with the saved name + date of birth and upload this phone's progress. */
  const migrate = async () => {
    const savedDob = savedUser?.dob && !isNaN(new Date(savedUser.dob).getTime()) ? savedUser.dob.slice(0, 10) : '';
    if (!savedDob) { setNoAccount(false); setErr('Please add your date of birth to create the account.'); setMode('signup'); return; }
    if (ageFromDob(savedDob) < 18) return setErr('Sorry, Parhai AI is only for students aged 18 and over.');
    if (password.length < 6) return setErr('Choose a password with at least 6 characters.');
    setErr(''); setBusy(true);
    try {
      const r = await api.signup({ email, password, dob: savedDob, confirm18: true, name: savedUser?.name && savedUser.name !== 'Ayesha Khan' ? savedUser.name : undefined });
      signIn(r.token, r.user, { upload: true });
      router.replace('/home');
    } catch (e) {
      setErr(e instanceof ApiError ? e.message : 'Something went wrong. Please try again.');
    } finally { setBusy(false); }
  };

  return (
    <Screen bg={C.white}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 16, paddingBottom: 120 }} keyboardShouldPersistTaps="handled">
          <Logo size={56} />
          <T w={800} s={26} lh={31} style={{ marginTop: 16, letterSpacing: -0.5 }}>{mode === 'signup' ? 'Create your account' : 'Welcome back'}</T>
          <T s={14} c={C.slate} style={{ marginTop: 6 }}>{mode === 'signup' ? 'Parhai AI is for students aged 18 and over.' : 'Sign in to keep your streak going.'}</T>
          <Btn kind="ghost" title="Continue with Google" icon={<Icon name="google" size={20} />} style={{ marginTop: 18 }} onPress={() => submit(true)} />
          <Row gap={12} style={{ marginVertical: 14 }}>
            <View style={{ flex: 1, height: 1, backgroundColor: C.line }} /><T s={13} c={C.slate}>or with email</T><View style={{ flex: 1, height: 1, backgroundColor: C.line }} />
          </Row>
          <Label>Email</Label>
          <Field icon="mail"><TextInput testID="email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" placeholder="you@gmail.com" placeholderTextColor={C.slate3} style={inputStyle} /></Field>
          <Label top={12}>Password</Label>
          <Field icon="lock">
            <TextInput testID="password" value={password} onChangeText={setPassword} secureTextEntry={!show} placeholder="At least 6 characters" placeholderTextColor={C.slate3} style={[inputStyle, !show && { letterSpacing: 3 }]} />
            <Pressable onPress={() => setShow(!show)} hitSlop={8}><Icon name="eye" size={20} color={C.slate} /></Pressable>
          </Field>
          {mode === 'signup' && (
            <>
              <Label top={12}>Date of birth</Label>
              <Row gap={8}>
                <Box flex={1}><TextInput testID="dob-day" value={day} onChangeText={(t) => setDay(t.replace(/\D/g, '').slice(0, 2))} keyboardType="number-pad" style={[inputStyle, centerInput]} /></Box>
                <Pressable testID="dob-month" onPress={() => setMonthOpen(true)} style={{ flex: 1.2, height: 54, borderRadius: 16, borderWidth: 1.5, borderColor: C.line, alignItems: 'center', justifyContent: 'center' }}><T w={600}>{MONTHS[month]}</T></Pressable>
                <Box flex={1.4}><TextInput testID="dob-year" value={year} onChangeText={(t) => setYear(t.replace(/\D/g, '').slice(0, 4))} keyboardType="number-pad" style={[inputStyle, centerInput]} /></Box>
                <Pressable onPress={() => setMonthOpen(true)} style={{ width: 44, alignItems: 'center' }}><Icon name="calendar" size={22} color={C.slate} /></Pressable>
              </Row>
              <Pressable testID="confirm18" onPress={() => setConfirm18(!confirm18)} style={{ marginTop: 12, flexDirection: 'row', gap: 12, alignItems: 'flex-start', paddingVertical: 10, paddingHorizontal: 12, borderRadius: 14, backgroundColor: C.p50, borderWidth: 1.5, borderColor: C.p100 }}>
                <View style={{ width: 22, height: 22, borderRadius: 7, backgroundColor: confirm18 ? C.p : C.white, borderWidth: confirm18 ? 0 : 1.5, borderColor: C.slate3, alignItems: 'center', justifyContent: 'center', marginTop: 1 }}>
                  {confirm18 && <Icon name="check" size={14} sw={3} color="#fff" />}
                </View>
                <T s={13} lh={18} style={{ flex: 1 }}><T s={13} w={700}>I confirm I am 18 or older.</T> <T s={13} c={C.slate}>We may ask again if something looks wrong.</T></T>
              </Pressable>
            </>
          )}
          {params.deleted ? <T testID="deleted-note" s={13} w={700} c={C.mint} style={{ marginTop: 10 }}>Your account and data have been deleted. You can create a new account any time.</T> : null}
          {err ? <T testID="error" s={13} w={600} c={C.coral} style={{ marginTop: 10 }}>{err}</T> : null}
          {noAccount && mode === 'login' ? (
            <View testID="migrate-card" style={{ marginTop: 12, padding: 14, borderRadius: 16, backgroundColor: C.p50, borderWidth: 1.5, borderColor: C.p100 }}>
              <T w={700} s={14}>{canMigrate ? 'Used Parhai AI before accounts were online?' : 'New to Parhai AI?'}</T>
              <T s={13} c={C.slate} style={{ marginTop: 4 }}>{canMigrate
                ? 'Create your account with this email and password. Your saved progress, streak, XP, bookmarks and history on this phone will be backed up to it.'
                : 'Create an account with this email to get started.'}</T>
              <Btn testID="migrate" title={busy ? 'Please wait…' : canMigrate ? 'Create account with my saved details' : 'Create account'} iconRight={null} disabled={busy} style={{ marginTop: 10 }}
                onPress={canMigrate ? migrate : () => { setNoAccount(false); setErr(''); setMode('signup'); }} />
            </View>
          ) : null}
          <Btn testID="submit" title={busy ? 'Please wait…' : mode === 'signup' ? 'Create account' : 'Sign in'} iconRight={null} style={{ marginTop: 14 }} onPress={() => submit(false)} disabled={busy} />
          <Pressable onPress={() => { setErr(''); setNoAccount(false); setMode(mode === 'signup' ? 'login' : 'signup'); }} style={{ marginTop: 12 }}>
            <T s={14} c={C.slate} center>{mode === 'signup' ? 'Already have an account? ' : 'New here? '}<T s={14} w={700} c={C.p}>{mode === 'signup' ? 'Sign in' : 'Create account'}</T></T>
          </Pressable>
          <T s={12} c={C.slate} center lh={18} style={{ marginTop: 28 }}>
            By continuing you agree to our <T s={12} w={700} c={C.ink7} onPress={() => router.push('/privacy')}>Terms</T> and <T s={12} w={700} c={C.ink7} onPress={() => router.push('/privacy')}>Privacy Policy</T>.{'\n'}Under 18? Sorry, Parhai AI is not available for you yet.
          </T>
        </ScrollView>
      </KeyboardAvoidingView>
      <Modal visible={monthOpen} transparent animationType="fade" onRequestClose={() => setMonthOpen(false)}>
        <Pressable style={{ flex: 1, backgroundColor: 'rgba(15,42,34,0.35)', justifyContent: 'center', padding: 24 }} onPress={() => setMonthOpen(false)}>
          <View style={{ backgroundColor: '#fff', borderRadius: 20, padding: 16, flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {MONTHS.map((m, k) => (
              <Pressable key={m} onPress={() => { setMonth(k); setMonthOpen(false); }} style={{ width: '30%', flexGrow: 1, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: k === month ? C.p : C.bg }}>
                <T w={600} c={k === month ? '#fff' : C.ink}>{m}</T>
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Modal>
    </Screen>
  );
}

const inputStyle = { flex: 1, fontFamily: F[400], fontSize: 15, color: C.ink, paddingVertical: 0, outlineStyle: 'none' } as any;
const centerInput = { textAlign: 'center', fontFamily: F[600] } as any;
const Label = ({ children, top = 0 }: { children: string; top?: number }) => <T w={600} s={13} style={{ marginTop: top, marginBottom: 6 }}>{children}</T>;
function Field({ icon, children }: { icon: 'mail' | 'lock'; children: React.ReactNode }) {
  return (
    <View style={{ height: 54, borderRadius: 16, backgroundColor: '#fff', borderWidth: 1.5, borderColor: C.line, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, gap: 10 }}>
      <Icon name={icon} size={20} color={C.slate} />{children}
    </View>
  );
}
function Box({ flex, children }: { flex: number; children: React.ReactNode }) {
  return <View style={{ flex, height: 54, borderRadius: 16, borderWidth: 1.5, borderColor: C.line, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6, flexDirection: 'row' }}>{children}</View>;
}
