// Change password (signed in). Forgot-password by email needs a mail service, so it is not offered yet.
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { Screen } from '@/components/Screen';
import { T } from '@/components/T';
import { Btn, Card, IconBtn } from '@/components/ui';
import { C, F } from '@/theme';
import { api, ApiError, hasServerSession } from '@/api/client';
import { haptic } from '@/haptics';
import { checkNewPassword } from '@/logic/password';

export default function ChangePassword() {
  const [cur, setCur] = useState('');
  const [next, setNext] = useState('');
  const [again, setAgain] = useState('');
  const [err, setErr] = useState('');
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const submit = async () => {
    const v = checkNewPassword(cur, next, again);
    if (v) return setErr(v);
    setErr(''); setBusy(true);
    try { await api.changePassword(cur, next); setDone(true); haptic.success(); setCur(''); setNext(''); setAgain(''); } catch (e) {
      setErr(e instanceof ApiError ? e.message : 'Could not change the password. Check your internet.');
    } finally { setBusy(false); }
  };
  return (
    <Screen>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 6, paddingBottom: 12 }}>
        <IconBtn name="back" onPress={() => (router.canGoBack() ? router.back() : router.replace('/profile'))} testID="password-back" />
        <T w={700} s={17}>Change password</T>
        <View style={{ width: 42 }} />
      </View>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 60 }} keyboardShouldPersistTaps="handled">
          {!hasServerSession() ? (
            <Card style={{ borderRadius: 20 }}><T w={700}>Sign in first</T><T s={13} c={C.slate} style={{ marginTop: 6 }}>You can change your password when you are signed in and online.</T></Card>
          ) : (
            <Card style={{ borderRadius: 20 }}>
              <Field label="Current password" value={cur} onChange={setCur} testID="pw-current" />
              <Field label="New password" value={next} onChange={setNext} testID="pw-new" />
              <Field label="New password again" value={again} onChange={setAgain} testID="pw-again" />
              {err ? <T testID="pw-error" s={13} w={600} c={C.coral} style={{ marginTop: 10 }}>{err}</T> : null}
              {done ? <T testID="pw-done" s={13} w={700} c={C.mint} style={{ marginTop: 10 }}>Password changed. Use the new one next time you sign in.</T> : null}
              <Btn testID="pw-submit" title={busy ? 'Please wait…' : 'Change password'} iconRight={null} disabled={busy} style={{ marginTop: 14 }} onPress={submit} />
            </Card>
          )}
          <T s={12} c={C.slate} center style={{ marginTop: 14 }}>Forgot your password? Password reset by email is coming soon. For now, write to aqeelah633@gmail.com from your account email.</T>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}
function Field({ label, value, onChange, testID }: { label: string; value: string; onChange: (t: string) => void; testID: string }) {
  return (
    <>
      <T w={600} s={13} style={{ marginTop: 10, marginBottom: 6 }}>{label}</T>
      <TextInput testID={testID} value={value} onChangeText={onChange} secureTextEntry autoCapitalize="none"
        style={{ height: 50, borderRadius: 14, backgroundColor: C.bg, paddingHorizontal: 14, fontFamily: F[400], fontSize: 15, color: C.ink, outlineStyle: 'none' } as any} />
    </>
  );
}
