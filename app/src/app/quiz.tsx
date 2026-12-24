// 09 Practice quiz (MCQ mock test)
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Screen } from '@/components/Screen';
import { T } from '@/components/T';
import { Icon } from '@/components/Icon';
import { Badge, Btn, Cap, Card, IconBtn, Prog, Row, Grad } from '@/components/ui';
import { C, shadow } from '@/theme';
import { api } from '@/api/client';
import type { Quiz } from '@/data/types';

export default function QuizScreen() {
  const { topic = 'mdcat-biology' } = useLocalSearchParams<{ topic?: string }>();
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [correct, setCorrect] = useState(0);
  const [xp, setXp] = useState(120);
  const [secs, setSecs] = useState(0);
  const [flagged, setFlagged] = useState<string[]>([]);
  const [done, setDone] = useState(false);

  useEffect(() => { api.quiz(topic).then(setQuiz); }, [topic]);
  useEffect(() => { if (done) return; const t = setInterval(() => setSecs((x) => x + 1), 1000); return () => clearInterval(t); }, [done]);
  const close = () => (router.canGoBack() ? router.back() : router.replace('/practice'));
  if (!quiz) return <Screen><ActivityIndicator style={{ marginTop: 80 }} color={C.p} /></Screen>;

  const q = quiz.questions[i];
  const total = quiz.questions.length;
  const choose = (k: number) => {
    if (picked !== null) return;
    setPicked(k);
    if (k === q.correct) { setCorrect((c) => c + 1); setXp((x) => x + 10); }
  };
  const next = () => {
    if (i + 1 >= total) { setDone(true); return; }
    setI(i + 1); setPicked(null);
  };
  const mm = String(Math.floor(secs / 60)).padStart(2, '0'), ss = String(secs % 60).padStart(2, '0');

  return (
    <Screen>
      <Row between style={{ paddingHorizontal: 20, paddingTop: 4 }}>
        <IconBtn name="close" onPress={close} testID="quiz-close" />
        <Row gap={8}>
          <Badge label={`${mm}:${ss}`} bg="#fff" fg={C.ink} size={12} style={[{ paddingVertical: 8, paddingHorizontal: 12 }, shadow.card]} icon={<Icon name="clock" size={16} color={C.slate} />} />
          <Badge label={`${xp} XP`} bg={C.amber50} fg={C.amberDark} style={{ paddingVertical: 8, paddingHorizontal: 12 }} icon={<Icon name="flame" size={16} color={C.amber} fill={C.flameFill} />} />
        </Row>
      </Row>
      {done ? (
        <View style={{ paddingHorizontal: 20, paddingTop: 30 }}>
          <Grad style={[{ borderRadius: 24, padding: 24, alignItems: 'center' }, shadow.raised]}>
            <Icon name="trophy" size={44} color={C.crown} />
            <T w={800} s={28} c="#fff" style={{ marginTop: 10 }}>{correct} / {total}</T>
            <T w={600} c="rgba(255,255,255,0.9)">{correct / total >= 0.7 ? 'Shabash! Great work.' : 'Good try! Practise a bit more.'}</T>
            <T s={13} c="rgba(255,255,255,0.8)" style={{ marginTop: 6 }}>Time {mm}:{ss} · +{correct * 10} XP</T>
          </Grad>
          <Btn title="Try again" style={{ marginTop: 18 }} onPress={() => { setI(0); setPicked(null); setCorrect(0); setSecs(0); setDone(false); }} />
          <Btn kind="ghost" title="Back to practice" style={{ marginTop: 10 }} onPress={close} />
        </View>
      ) : (
        <>
          <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: 130 }}>
            <Row between>
              <T w={700} s={13}>Question {i + 1} of {total} · {quiz.title}</T>
              <T w={700} s={13} c={C.slate}>{correct} correct</T>
            </Row>
            <Prog pct={((i + 1) / total) * 100} style={{ marginTop: 8 }} />
            <Row gap={8} style={{ marginTop: 18 }}>
              <Badge label={`${quiz.exam} · ${quiz.subject}`} bg={C.p50} fg={C.p} />
              <Badge label={q.tag} bg="#fff" fg={C.slate} style={{ borderWidth: 1, borderColor: C.line }} />
            </Row>
            <Card style={{ marginTop: 12, borderRadius: 22, padding: 20 }}>
              <Cap>Multiple choice · 1 mark</Cap>
              <T w={700} s={19} lh={27} style={{ marginTop: 8 }}>{q.q}</T>
            </Card>
            <View style={{ gap: 10, marginTop: 14 }}>
              {q.options.map((o, k) => {
                const isRight = picked !== null && k === q.correct;
                const isWrong = picked === k && k !== q.correct;
                const bc = isRight ? C.mint : isWrong ? C.coral : C.line;
                const bg = isRight ? C.mint50 : isWrong ? C.coral50 : '#fff';
                return (
                  <Pressable key={k} testID={`opt-${k}`} onPress={() => choose(k)} style={{ height: 56, borderRadius: 16, paddingHorizontal: 14, borderWidth: isRight || isWrong ? 2 : 1.5, borderColor: bc, backgroundColor: bg, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                    <View style={{ width: 30, height: 30, borderRadius: 10, backgroundColor: isRight ? C.mint : isWrong ? C.coral : C.bg, alignItems: 'center', justifyContent: 'center' }}>
                      <T w={800} s={14} c={isRight || isWrong ? '#fff' : C.slate}>{'ABCD'[k]}</T>
                    </View>
                    <T w={600} s={16} style={{ flex: 1 }}>{o}</T>
                    {isRight && <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: C.mint, alignItems: 'center', justifyContent: 'center' }}><Icon name="check" size={14} sw={3} color="#fff" /></View>}
                    {isWrong && <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: C.coral, alignItems: 'center', justifyContent: 'center' }}><Icon name="close" size={14} sw={3} color="#fff" /></View>}
                  </Pressable>
                );
              })}
            </View>
            {picked !== null && (
              <View style={{ marginTop: 14, borderRadius: 18, backgroundColor: picked === q.correct ? C.mint50 : C.coral50, paddingVertical: 14, paddingHorizontal: 16 }}>
                <Row gap={8}>
                  <Icon name={picked === q.correct ? 'check' : 'close'} size={18} sw={3} color={picked === q.correct ? C.mint : C.coral} />
                  <T w={800} c={picked === q.correct ? C.mint : C.coral}>{picked === q.correct ? 'Shabash! Correct · +10 XP' : `Not quite. Answer: ${q.options[q.correct]}`}</T>
                </Row>
                <T s={14} c={C.ink7} style={{ marginTop: 4 }}>{q.explain}</T>
              </View>
            )}
          </ScrollView>
          <View style={{ position: 'absolute', bottom: 34, left: 20, right: 20, flexDirection: 'row', gap: 10 }}>
            <Btn kind="ghost" icon={<Icon name="flag" size={20} color={flagged.includes(q.id) ? C.coral : C.ink} />} style={{ width: 58 }} onPress={() => setFlagged((f) => (f.includes(q.id) ? f.filter((x) => x !== q.id) : [...f, q.id]))} />
            <Btn testID="quiz-next" title={i + 1 >= total ? 'See result' : 'Next question'} style={{ flex: 1 }} onPress={next} disabled={picked === null} />
          </View>
        </>
      )}
    </Screen>
  );
}
