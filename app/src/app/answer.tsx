// 07 AI answer (steps, EN / Urdu toggle)
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Image, Platform, Pressable, ScrollView, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import * as Speech from 'expo-speech';
import { Screen, useBottomInset } from '@/components/Screen';
import { T } from '@/components/T';
import { Icon } from '@/components/Icon';
import { Btn, Card, Grad, IconBtn, Row, Cap, Badge } from '@/components/ui';
import { C, F } from '@/theme';
import { api, ApiError } from '@/api/client';
import type { Answer } from '@/data/types';
import { useSession } from '@/store/session';
import { pendingScan } from '@/utils';
import { haptic } from '@/haptics';
import { bankBySubject } from '@/data/bank';
import { isMockMode } from '@/api/client';
import { answerSource, AI_LABEL } from '@/logic/label';
import { friendlyError } from '@/logic/errors';

export default function AnswerScreen() {
  const p = useLocalSearchParams<{ id?: string; q?: string; scan?: string; type?: string }>();
  const s = useSession();
  const bottom = useBottomInset();
  const [ans, setAns] = useState<Answer | null>(p.id ? s.getAnswer(p.id) ?? null : null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');
  const [lang, setLang] = useState<'en' | 'ur'>(s.prefs.lang === 'ur' ? 'ur' : 'en');
  const [typed, setTyped] = useState('');
  const [follow, setFollow] = useState('');
  const [speaking, setSpeaking] = useState(false);
  const [refused, setRefused] = useState(false);
  const [scanUri] = useState<string | undefined>(() => (p.scan ? pendingScan.uri : undefined));

  const last = useRef<{ text?: string; imageBase64?: string } | null>(null);
  const [canRetry, setCanRetry] = useState(false);
  const run = async (input: { text?: string; imageBase64?: string }) => {
    last.current = input;
    if (!s.canAsk()) { haptic.warn(); router.replace({ pathname: '/paywall', params: { limit: '1' } }); return; }
    setLoading(true); setErr(''); setCanRetry(false);
    try {
      const r = await api.askFull({ ...input, lang: s.prefs.lang });
      const a = r.answer;
      const full = { ...a, createdAt: a.createdAt ?? new Date().toISOString() };
      s.noteAsked(r);
      setRefused(!!r.refused);
      setAns(full); s.addHistory(full); haptic.success();
    } catch (e) {
      if (e instanceof ApiError && e.status === 429 && /free questions/.test(e.message)) { s.noteAsked({ remaining: 0 }); router.replace({ pathname: '/paywall', params: { limit: '1' } }); return; }
      const f = friendlyError(e);
      setErr(f.message); setCanRetry(f.retry); haptic.warn();
    } finally { setLoading(false); }
  };
  useEffect(() => {
    if (ans) return;
    if (p.q) run({ text: p.q });
    else if (p.scan) { const b = pendingScan.base64; pendingScan.base64 = undefined; run(b ? { imageBase64: b } : { text: 'Differentiate y = x² sin x' }); }
    else if (!p.type && p.id) setErr('This answer is no longer on this phone.');
    return () => { Speech.stop(); };
  }, []);

  const back = () => (router.canGoBack() ? router.back() : router.replace('/home'));
  const steps = ans ? (lang === 'ur' && ans.stepsUr ? ans.stepsUr : ans.steps) : [];
  const final = ans ? (lang === 'ur' && ans.answerUr ? ans.answerUr : ans.answer) : '';
  const check = ans ? (lang === 'ur' && ans.checkUr ? ans.checkUr : ans.check) : '';
  const saved = ans ? s.saved.includes(ans.id) : false;
  const speak = () => {
    if (!ans) return;
    if (speaking) { Speech.stop(); setSpeaking(false); return; }
    const text = [ans.question, ...ans.steps.map((x, i) => `Step ${i + 1}. ${x.title}. ${x.math || x.text || ''}`), `Answer: ${ans.answer}`].join('. ');
    setSpeaking(true);
    Speech.speak(text.replace(/′/g, ' prime ').replace(/²/g, ' squared '), { language: 'en-US', rate: 0.95, onDone: () => setSpeaking(false), onStopped: () => setSpeaking(false), onError: () => setSpeaking(false) });
  };
  const sendFollow = () => { if (follow.trim()) { router.push({ pathname: '/chat', params: { first: follow.trim(), topic: ans?.tags[1] ? `${ans.topic} · ${ans.tags[1].split(' · ')[0]}` : ans?.topic } }); setFollow(''); } };

  return (
    <Screen>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 6, paddingBottom: 8 }}>
        <IconBtn name="back" onPress={back} testID="answer-back" />
        <T w={700} s={17}>Solution</T>
        <IconBtn name="bookmark" size={20} color={saved ? C.p : C.ink} onPress={() => ans && s.toggleSave(ans.id)} />
      </View>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 110 + bottom }} keyboardShouldPersistTaps="handled">
        {!ans && !loading && p.type && (
          <Card style={{ borderRadius: 20 }}>
            <T w={700} s={17}>Type your question</T>
            <TextInput testID="type-question" value={typed} onChangeText={setTyped} multiline placeholder="e.g. Differentiate y = x² sin x" placeholderTextColor={C.slate3}
              style={{ marginTop: 10, minHeight: 90, borderRadius: 14, backgroundColor: C.bg, padding: 12, fontFamily: F[400], fontSize: 15, color: C.ink, textAlignVertical: 'top', outlineStyle: 'none' } as any} />
            <Btn title="Get answer" style={{ marginTop: 12 }} onPress={() => typed.trim() && run({ text: typed.trim() })} />
          </Card>
        )}
        {loading && (
          <Card style={{ alignItems: 'center', paddingVertical: 40, borderRadius: 20 }}>
            <ActivityIndicator color={C.p} size="large" />
            <T w={700} s={16} style={{ marginTop: 14 }}>Reading your question…</T>
            <T s={13} c={C.slate} style={{ marginTop: 4 }}>Solving it step by step</T>
          </Card>
        )}
        {err ? (
          <Card style={{ borderRadius: 20 }}>
            <T testID="answer-error" w={700} c={C.coral}>{err}</T>
            {canRetry && last.current ? <Btn testID="answer-retry" title="Try again" icon={<Icon name="refresh" size={18} color="#fff" />} iconRight={null} style={{ marginTop: 12 }} onPress={() => last.current && run(last.current)} /> : null}
            <Btn kind="soft" title="Go back" style={{ marginTop: 10 }} onPress={back} />
          </Card>
        ) : null}
        {ans && !loading && (
          <>
            <Card style={{ padding: 12, borderRadius: 16, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              {scanUri ? (
                <Image testID="answer-scan-thumb" source={{ uri: scanUri }} resizeMode="cover" style={{ width: 54, height: 44, borderRadius: 10, borderWidth: 1, borderColor: C.line, backgroundColor: '#FBFAF6' }} />
              ) : (
                <View style={{ width: 54, height: 44, borderRadius: 10, backgroundColor: '#FBFAF6', borderWidth: 1, borderColor: C.line, padding: 4, overflow: 'hidden' }}>
                  <T s={7} lh={10} c="#555" style={{ fontFamily: F.math }}>{ans.question}</T>
                </View>
              )}
              <View style={{ flex: 1 }}>
                <T w={700} s={16} math numberOfLines={2}>{ans.question}</T>
                <Row gap={8} style={{ marginTop: 4, flexWrap: 'wrap' }}>
                  <Badge label={ans.tags[0] ?? ans.topic} bg={C.p50} fg={C.p} />
                  {ans.tags[1] ? <Badge label={ans.tags[1]} bg={C.bg} fg={C.slate} /> : null}
                </Row>
              </View>
            </Card>
            {ans.sampleOf ? (
              <View testID="answer-sample-note" style={{ marginTop: 10, borderRadius: 14, backgroundColor: C.gold50, paddingVertical: 10, paddingHorizontal: 12, flexDirection: 'row', gap: 8, alignItems: 'center' }}>
                <Icon name="info" size={18} color={C.amberDark} />
                <T s={12} c={C.ink7} style={{ flex: 1 }}>Offline: showing the closest worked example — “{ans.sampleOf}”. Connect to the internet for a live AI answer.</T>
              </View>
            ) : null}
            {!ans.sampleOf && answerSource(ans, isMockMode()) === 'ai' ? (
              <View testID="answer-ai-label" style={{ marginTop: 10, alignSelf: 'flex-start', borderRadius: 12, backgroundColor: C.p50, paddingVertical: 6, paddingHorizontal: 10, flexDirection: 'row', gap: 6, alignItems: 'center' }}>
                <Icon name="spark" size={15} color={C.p} />
                <T w={700} s={12} c={C.p}>{AI_LABEL}</T>
              </View>
            ) : null}
            {!ans.sampleOf && answerSource(ans, isMockMode()) === 'sample' ? (
              <View testID="answer-sample-note" style={{ marginTop: 10, borderRadius: 14, backgroundColor: C.gold50, paddingVertical: 10, paddingHorizontal: 12, flexDirection: 'row', gap: 8, alignItems: 'center' }}>
                <Icon name="info" size={18} color={C.amberDark} />
                <T s={12} c={C.ink7} style={{ flex: 1 }}>Sample answer: live AI could not be reached (offline or busy), so this is the closest worked example saved on your phone.</T>
                {last.current ? <Pressable testID="answer-retry-live" onPress={() => last.current && run(last.current)} hitSlop={6} style={{ paddingVertical: 6, paddingHorizontal: 10, borderRadius: 10, backgroundColor: '#fff' }}><T w={700} s={12} c={C.p}>Retry</T></Pressable> : null}
              </View>
            ) : null}
            <Row between style={{ marginTop: 14, marginBottom: 10 }}>
              <Row gap={8}><Icon name="spark" size={20} color={C.p} /><T w={700} s={17}>Step by step</T></Row>
              <View style={{ flexDirection: 'row', backgroundColor: '#fff', borderRadius: 10, padding: 3, boxShadow: '0px 2px 10px rgba(15,42,34,0.06)' }}>
                <Pressable testID="lang-en" onPress={() => setLang('en')} style={{ paddingVertical: 4, paddingHorizontal: 10, borderRadius: 8, backgroundColor: lang === 'en' ? C.p : 'transparent' }}><T w={700} s={12} lh={16} c={lang === 'en' ? '#fff' : C.slate}>EN</T></Pressable>
                <Pressable testID="lang-ur" onPress={() => setLang('ur')} style={{ paddingHorizontal: 10, borderRadius: 8, backgroundColor: lang === 'ur' ? C.p : 'transparent', justifyContent: 'center' }}><T urdu w={700} s={13} lh={22} c={lang === 'ur' ? '#fff' : C.slate}>اردو</T></Pressable>
              </View>
            </Row>
            <Card style={{ borderRadius: 20, paddingTop: 16, paddingHorizontal: 16, paddingBottom: 6 }}>
              {steps.map((st, k) => (
                <View key={k} style={{ flexDirection: lang === 'ur' ? 'row-reverse' : 'row', gap: 12 }}>
                  <View style={{ alignItems: 'center' }}>
                    <View style={{ width: 28, height: 28, borderRadius: 9, backgroundColor: C.p50, alignItems: 'center', justifyContent: 'center' }}><T w={800} s={14} c={C.p}>{k + 1}</T></View>
                    <View style={{ flex: 1, width: 2, backgroundColor: C.p100, marginVertical: 4 }} />
                  </View>
                  <View style={{ flex: 1, paddingBottom: 12 }}>
                    <T w={700} s={14} urdu={lang === 'ur'} lh={lang === 'ur' ? 26 : 20}>{st.title}</T>
                    {st.math ? <T math s={16} c={C.ink7} lh={24} style={{ marginTop: 3 }}>{st.math}</T> : null}
                    {st.text ? <T s={14} c={C.ink7} urdu={lang === 'ur'} style={{ marginTop: 3 }}>{st.text}</T> : null}
                  </View>
                </View>
              ))}
              <View style={{ marginTop: 2, marginBottom: 10, marginLeft: lang === 'ur' ? 0 : 40, marginRight: lang === 'ur' ? 40 : 0, paddingVertical: 12, paddingHorizontal: 14, borderRadius: 14, backgroundColor: C.mint50, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <Icon name="check" size={20} sw={3} color={C.mint} />
                <View style={{ flex: 1 }}><Cap c={C.mint} style={lang === 'ur' ? { textAlign: 'right' } : undefined}>{lang === 'ur' ? 'جواب' : 'Answer'}</Cap><T w={700} s={16} math={lang !== 'ur' || !/[\u0600-\u06FF]/.test(final)} urdu={lang === 'ur' && /[\u0600-\u06FF]/.test(final)}>{final}</T></View>
              </View>
            </Card>
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
              <Action icon="spark" color={C.p} label="Explain simpler" onPress={() => router.push({ pathname: '/chat', params: { first: 'Explain this more simply please', topic: ans.topic } })} />
              <Action icon="volume" color={C.sky} label={speaking ? 'Stop' : 'Read aloud'} onPress={speak} />
              <Action icon="target" color={C.mint} label="Practise similar" onPress={() => router.push({ pathname: '/quiz', params: { topic: bankBySubject[ans.subject] ? ans.subject : 'daily' } })} />
            </View>
            {check ? (
              <View style={{ marginTop: 12, borderRadius: 16, borderWidth: 1.5, borderStyle: 'dashed', borderColor: C.p300, backgroundColor: C.p50, paddingVertical: 12, paddingHorizontal: 14, flexDirection: 'row', gap: 12, alignItems: 'center' }}>
                <Icon name="bulb" size={20} color={C.p} />
                <T s={13} style={{ flex: 1 }} urdu={lang === 'ur'}>{lang === 'ur' ? check : <><T s={13} w={700}>Check it yourself:</T> {check}</>}</T>
              </View>
            ) : null}
            {refused ? <T testID="answer-refused-note" s={12} c={C.slate} center style={{ marginTop: 10 }}>This one did not use any of your free questions.</T> : null}
            {answerSource(ans, isMockMode()) === 'ai' && !ans.sampleOf ? <Feedback ans={ans} /> : null}
            <T s={11} c={C.slate3} center style={{ marginTop: 10 }}>AI can make mistakes. Check important answers with your book or teacher.</T>
          </>
        )}
      </ScrollView>
      {ans && !loading && (
        <View style={{ position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: '#fff', paddingTop: 12, paddingHorizontal: 16, paddingBottom: 34 + bottom * 0.5, borderTopWidth: 1, borderTopColor: C.line }}>
          <View style={{ height: 48, borderRadius: 16, backgroundColor: C.bg, flexDirection: 'row', alignItems: 'center', paddingLeft: 16, paddingRight: 6, gap: 10 }}>
            <Icon name="spark" size={19} color={C.p} />
            <TextInput testID="followup" value={follow} onChangeText={setFollow} onSubmitEditing={sendFollow} placeholder="Follow-up… e.g. why two terms?" placeholderTextColor={C.slate}
              style={{ flex: 1, fontFamily: F[400], fontSize: 14, color: C.ink, paddingVertical: 0, outlineStyle: 'none' } as any} />
            <Pressable testID="followup-send" onPress={follow.trim() ? sendFollow : () => router.push({ pathname: '/chat', params: { topic: ans.topic } })}>
              <Grad style={{ width: 36, height: 36, borderRadius: 11, alignItems: 'center', justifyContent: 'center' }}><Icon name="send" size={17} color="#fff" /></Grad>
            </Pressable>
          </View>
        </View>
      )}
    </Screen>
  );
}

function Action({ icon, color, label, onPress }: { icon: 'spark' | 'volume' | 'target'; color: string; label: string; onPress: () => void }) {
  return (
    <Card onPress={onPress} style={{ flex: 1, paddingVertical: 10, paddingHorizontal: 6, alignItems: 'center', borderRadius: 14 }}>
      <Icon name={icon} size={22} color={color} />
      <T w={700} s={12} style={{ marginTop: 3 }}>{label}</T>
    </Card>
  );
}

/** Thumbs up / down and "Report wrong answer". Only the answer id, topic, model and a redacted snippet go to the server. */
function Feedback({ ans }: { ans: Answer }) {
  const [vote, setVote] = useState<'up' | 'down' | null>(null);
  const [reported, setReported] = useState(false);
  const base = { answerId: ans.id, topic: ans.topic, subject: ans.subject, model: ans.model };
  const send = (kind: 'up' | 'down') => { if (vote) return; setVote(kind); haptic.tap(); api.feedback({ ...base, kind }); };
  const report = (reason: 'wrong_answer' | 'wrong_steps') => {
    setReported(true); haptic.success();
    api.feedback({ ...base, kind: 'report', reason, question: ans.question, answer: ans.answer });
  };
  const ask = () => {
    if (reported) return;
    if (Platform.OS === 'web') return report('wrong_answer');
    Alert.alert('Report this answer', 'What is wrong? Your name and account are never sent.', [
      { text: 'Final answer is wrong', onPress: () => report('wrong_answer') },
      { text: 'Steps are wrong', onPress: () => report('wrong_steps') },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };
  return (
    <Card style={{ marginTop: 12, borderRadius: 16, paddingVertical: 10, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      <T w={600} s={13} style={{ flex: 1 }}>{vote ? 'Thanks for the feedback!' : 'Was this helpful?'}</T>
      <Pressable testID="fb-up" onPress={() => send('up')} hitSlop={6} style={{ paddingVertical: 6, paddingHorizontal: 10, borderRadius: 10, backgroundColor: vote === 'up' ? C.p50 : C.bg }}><T s={16}>👍</T></Pressable>
      <Pressable testID="fb-down" onPress={() => send('down')} hitSlop={6} style={{ paddingVertical: 6, paddingHorizontal: 10, borderRadius: 10, backgroundColor: vote === 'down' ? '#FDECEE' : C.bg }}><T s={16}>👎</T></Pressable>
      <Pressable testID="fb-report" onPress={ask} hitSlop={6} style={{ paddingVertical: 6, paddingHorizontal: 8 }}><T w={700} s={12} c={reported ? C.slate : C.coral}>{reported ? 'Reported' : 'Report'}</T></Pressable>
    </Card>
  );
}
