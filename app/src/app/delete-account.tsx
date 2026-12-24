// Delete account (Play policy). Signed in: deletes the account + all server data, then everything on this phone.
// Not signed in to a server account: clears the data saved on this phone.
import { useState } from 'react';
import { KeyboardAvoidingView, Linking, Platform, ScrollView, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { Screen } from '@/components/Screen';
import { T } from '@/components/T';
import { Icon } from '@/components/Icon';
import { Btn, Card, IconBtn } from '@/components/ui';
import { C, F } from '@/theme';
import { api, hasServerSession } from '@/api/client';
import { useSession } from '@/store/session';
import { haptic } from '@/haptics';
import { checkDeletion, DELETED_ITEMS, DELETE_WORD, KEPT_NOTE } from '@/logic/deletion';
import { friendlyError } from '@/logic/errors';

export const DELETION_PAGE = 'https://aqeel201.github.io/parhai-ai-website/delete-account/';

export default function DeleteAccount() {
  const s = useSession();
  const online = hasServerSession();
  const [pw, setPw] = useState('');
  const [word, setWord] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async () => {
    const v = checkDeletion(pw, word, online);
    if (v) { haptic.warn(); return setErr(v); }
    setErr(''); setBusy(true);
    try {
      if (online) await api.deleteAccount(pw);
      await s.wipeAll();
      haptic.success();
      router.replace({ pathname: '/signin', params: { deleted: '1' } });
    } catch (e) {
      setErr(friendlyError(e).message); haptic.warn();
    } finally { setBusy(false); }
  };
  return (
    <Screen>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 6, paddingBottom: 12 }}>
        <IconBtn name="back" onPress={() => (router.canGoBack() ? router.back() : router.replace('/profile'))} testID="delete-back" />
        <T w={700} s={17}>Delete account</T>
        <View style={{ width: 42 }} />
      </View>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 60 }} keyboardShouldPersistTaps="handled">
          <Card style={{ borderRadius: 20, backgroundColor: '#FDECEE' }}>
            <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
              <Icon name="trash" size={22} color={C.coral} />
              <T w={800} s={16} c={C.coral} style={{ flex: 1 }}>{online ? 'This permanently deletes your account' : 'Delete the data on this phone'}</T>
            </View>
            <T s={13} c={C.ink7} style={{ marginTop: 8 }}>{online ? 'It cannot be undone. This is deleted straight away:' : 'You are not signed in to an online account, so only this phone has your data. This is deleted:'}</T>
            {(online ? DELETED_ITEMS : ['Your profile, settings, streak, XP, quiz scores, flashcards, saved answers and question history on this phone']).map((x) => (
              <T key={x} s={13} c={C.ink7} style={{ marginTop: 4 }}>•  {x}</T>
            ))}
            {online ? <T s={12} c={C.slate} style={{ marginTop: 8 }}>{KEPT_NOTE}</T> : null}
          </Card>
          <Card style={{ borderRadius: 20, marginTop: 12 }}>
            {online ? (
              <>
                <T w={600} s={13} style={{ marginBottom: 6 }}>Your password</T>
                <TextInput testID="del-password" value={pw} onChangeText={setPw} secureTextEntry autoCapitalize="none"
                  style={{ height: 50, borderRadius: 14, backgroundColor: C.bg, paddingHorizontal: 14, fontFamily: F[400], fontSize: 15, color: C.ink, outlineStyle: 'none' } as any} />
              </>
            ) : null}
            <T w={600} s={13} style={{ marginTop: online ? 12 : 0, marginBottom: 6 }}>Type {DELETE_WORD} to confirm</T>
            <TextInput testID="del-confirm" value={word} onChangeText={setWord} autoCapitalize="characters" placeholder={DELETE_WORD} placeholderTextColor={C.slate3}
              style={{ height: 50, borderRadius: 14, backgroundColor: C.bg, paddingHorizontal: 14, fontFamily: F[400], fontSize: 15, color: C.ink, outlineStyle: 'none' } as any} />
            {err ? <T testID="del-error" s={13} w={600} c={C.coral} style={{ marginTop: 10 }}>{err}</T> : null}
            <Btn testID="del-submit" kind="danger" title={busy ? 'Deleting…' : online ? 'Delete my account' : 'Delete data on this phone'} iconRight={null} disabled={busy} style={{ marginTop: 14 }} onPress={submit} />
          </Card>
          <T s={12} c={C.slate} center style={{ marginTop: 14 }} onPress={() => Linking.openURL(DELETION_PAGE).catch(() => {})}>
            You can also delete your account on our website without the app: aqeel201.github.io/parhai-ai-website/delete-account
          </T>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}
