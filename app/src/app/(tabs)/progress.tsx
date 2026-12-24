// 11 Progress — built from the study data saved on this phone.
import { useCallback, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, View } from 'react-native';
import { router } from 'expo-router';
import { Screen } from '@/components/Screen';
import { T } from '@/components/T';
import { Icon } from '@/components/Icon';
import { Card, EmptyState, Grad, IconTile, Prog, Row } from '@/components/ui';
import { C, SUBJECT_COLORS, shadow } from '@/theme';
import { SUBJECT_NAMES } from '@/data/bank';
import { useSession } from '@/store/session';
import { accuracy, formatMinutes, subjectMastery, totalMinutes, weeksView, weekView } from '@/logic/stats';

export default function ProgressScreen() {
  const s = useSession();
  const [range, setRange] = useState<'week' | 'month'>('week');
  const [refreshing, setRefreshing] = useState(false);
  const onRefresh = useCallback(() => { setRefreshing(true); s.refresh(); setTimeout(() => setRefreshing(false), 400); }, [s.refresh]);
  const st = s.stats;
  const wk = weekView(st, s.now);
  const mins = range === 'week' ? wk.minutes : weeksView(st, s.now);
  const max = Math.max(...mins, 1);
  const peak = mins.indexOf(Math.max(...mins));
  const labels = range === 'week' ? 'MTWTFSS'.split('') : ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7'];
  const mastery = subjectMastery(st).slice(0, 5);
  const hasAny = st.questions + st.quizzes.length + Object.keys(st.srs).length > 0;
  const todayIdx = (new Date(s.now + 5 * 3600e3).getUTCDay() + 6) % 7;
  return (
    <Screen>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 4, paddingBottom: 24 }} showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[C.p]} tintColor={C.p} />}>
        <Row between>
          <T w={800} s={26} lh={31} style={{ letterSpacing: -0.5 }}>Progress</T>
          <View style={[{ flexDirection: 'row', backgroundColor: C.white, borderRadius: 12, padding: 3 }, shadow.card]}>
            {(['week', 'month'] as const).map((r) => (
              <Pressable key={r} onPress={() => setRange(r)} style={{ paddingVertical: 6, paddingHorizontal: 12, borderRadius: 9, backgroundColor: range === r ? C.p : 'transparent' }}>
                <T w={range === r ? 700 : 600} s={13} lh={17} c={range === r ? C.white : C.slate}>{r === 'week' ? 'Week' : 'Month'}</T>
              </Pressable>
            ))}
          </View>
        </Row>
        <Grad style={[{ marginTop: 14, borderRadius: 22, padding: 16 }, shadow.raised]}>
          <Row between>
            <Row gap={8}>
              <Icon name="flame" size={26} color={C.crown} fill={C.crown} />
              <View>
                <T w={800} s={22} c={C.white} lh={27}>{s.streak}-day streak</T>
                <T s={12} c="rgba(255,255,255,0.8)">{s.streak ? `Shabash! Best: ${st.streak.best} day${st.streak.best === 1 ? '' : 's'}` : 'Study today to start a streak'}</T>
              </View>
            </Row>
            <View style={{ backgroundColor: 'rgba(255,255,255,0.18)', borderRadius: 999, paddingVertical: 4, paddingHorizontal: 9 }}><T w={700} s={12} c={C.white} lh={16}>{st.xp} XP</T></View>
          </Row>
          <Row between style={{ marginTop: 14 }}>
            {wk.active.map((d, k) => (
              <View key={k} style={{ alignItems: 'center', gap: 5 }}>
                <View style={{ width: 30, height: 30, borderRadius: 10, backgroundColor: d ? 'rgba(255,255,255,0.95)' : 'rgba(255,255,255,0.18)', alignItems: 'center', justifyContent: 'center', borderWidth: k === todayIdx ? 1.5 : 0, borderColor: C.white }}>
                  {d && <Icon name="check" size={15} sw={3} color={C.p} />}
                </View>
                <T w={600} s={11} c="rgba(255,255,255,0.85)" lh={14}>{'MTWTFSS'[k]}</T>
              </View>
            ))}
          </Row>
        </Grad>
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 12 }}>
          <Stat v={String(st.questions)} l="Questions" />
          <Stat v={`${accuracy(st)}%`} l="Quiz accuracy" c={C.mint} />
          <Stat v={formatMinutes(totalMinutes(st))} l="Study time" />
        </View>
        {!hasAny ? (
          <View style={{ marginTop: 12 }}>
            <EmptyState icon="chart" title="Your progress shows up here" text="Ask a question, take a quiz or review a flashcard deck. Everything is saved on this phone." action="Start a quiz" onAction={() => router.push('/practice')} />
          </View>
        ) : (
          <>
            <Card style={{ marginTop: 12, borderRadius: 20 }}>
              <Row between><T w={700}>Minutes studied</T><T s={13} c={C.slate}>{range === 'week' ? 'This week' : 'Last 7 weeks'}</T></Row>
              <View style={{ flexDirection: 'row', height: 72, marginTop: 8 }}>
                {mins.map((m, k) => (
                  <View key={k} style={{ flex: 1, alignItems: 'center', justifyContent: 'flex-end', gap: 6 }}>
                    {k === peak && m > 0 ? <Grad style={{ width: 24, height: Math.max(4, (m / max) * 52), borderRadius: 7 }} /> : <View style={{ width: 24, height: Math.max(4, (m / max) * 52), borderRadius: 7, backgroundColor: C.p100 }} />}
                    <T w={600} s={11} c={C.slate} lh={14}>{labels[k]}</T>
                  </View>
                ))}
              </View>
            </Card>
            <Card style={{ marginTop: 12, borderRadius: 20, gap: 10 }}>
              <T w={700}>Subject accuracy</T>
              {mastery.length === 0 ? <T s={13} c={C.slate}>Finish a quiz to see how you score in each subject.</T> : mastery.map((m) => {
                const col = SUBJECT_COLORS[m.id]?.fg ?? C.p;
                return (
                  <View key={m.id}>
                    <Row between><T w={700} s={13}>{SUBJECT_NAMES[m.id] ?? m.id} · {m.total} MCQs</T><T w={700} s={13} c={col}>{m.pct}%</T></Row>
                    <Prog pct={m.pct} h={7} color={col} style={{ marginTop: 6 }} />
                  </View>
                );
              })}
            </Card>
            {st.quizzes.length > 0 && (
              <Card style={{ marginTop: 12, borderRadius: 20, gap: 8 }}>
                <T w={700}>Recent quizzes</T>
                {st.quizzes.slice(0, 5).map((q) => (
                  <Row key={q.id} between>
                    <T s={13} style={{ flex: 1 }} numberOfLines={1}>{q.title}</T>
                    <T w={700} s={13} c={q.correct / q.total >= 0.7 ? C.mint : C.amberDark}>{q.correct}/{q.total}</T>
                  </Row>
                ))}
              </Card>
            )}
          </>
        )}
        <Card onPress={() => router.push('/group')} style={{ marginTop: 12, borderRadius: 18, paddingVertical: 12, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <IconTile name="users" fg={C.amber} bg={C.amber50} />
          <View style={{ flex: 1 }}><T w={700} s={13}>Study group (preview)</T><T s={12} c={C.slate}>Leaderboards with friends are coming soon</T></View>
          <Icon name="chev" size={18} color={C.slate3} />
        </Card>
      </ScrollView>
    </Screen>
  );
}
function Stat({ v, l, c = C.ink }: { v: string; l: string; c?: string }) {
  return <Card style={{ flex: 1, padding: 12, borderRadius: 16 }}><T w={700} s={20} c={c} lh={25}>{v}</T><T s={12} c={C.slate}>{l}</T></Card>;
}
