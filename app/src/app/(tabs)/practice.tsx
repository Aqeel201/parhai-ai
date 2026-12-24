// Practice hub: daily mock, full mocks, subject quizzes and flashcard decks (all offline).
import { useCallback, useState } from 'react';
import { RefreshControl, ScrollView, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Screen } from '@/components/Screen';
import { T } from '@/components/T';
import { Icon } from '@/components/Icon';
import { Card, Chip, Grad, IconTile, Row, Cap, EmptyState } from '@/components/ui';
import { C, shadow } from '@/theme';
import { subjects } from '@/data/mock';
import { deckBank, quizCatalog, totalCounts } from '@/data/bank';
import { useSession } from '@/store/session';
import { deckSummary } from '@/logic/srs';
import { bestScore } from '@/logic/stats';
import { dayKey } from '@/logic/day';

export default function Practice() {
  const p = useLocalSearchParams<{ subject?: string }>();
  const s = useSession();
  const [filter, setFilter] = useState<string>(p.subject ?? 'all');
  const [refreshing, setRefreshing] = useState(false);
  const onRefresh = useCallback(() => { setRefreshing(true); s.refresh(); setTimeout(() => setRefreshing(false), 400); }, [s.refresh]);
  const quizzes = quizCatalog.filter((q) => filter === 'all' || q.subject === filter);
  const decks = deckBank.filter((d) => filter === 'all' || d.subject === filter);
  const counts = totalCounts();
  const today = dayKey(s.now);
  const dailyDone = s.stats.quizzes.find((q) => q.topic === 'daily' && q.day === today);
  return (
    <Screen>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 4, paddingBottom: 24 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[C.p]} tintColor={C.p} />}>
        <T w={800} s={26} lh={31} style={{ letterSpacing: -0.5 }}>Practice</T>
        <T s={13} c={C.slate} style={{ marginTop: 2 }}>{counts.mcqs} MCQs · {counts.decks} flashcard decks · works offline</T>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 14, marginHorizontal: -20 }} contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}>
          <Chip label="All" on={filter === 'all'} onPress={() => setFilter('all')} />
          {subjects.map((x) => <Chip key={x.id} label={x.name} on={filter === x.id} onPress={() => setFilter(x.id)} />)}
        </ScrollView>
        <Grad style={[{ marginTop: 16, borderRadius: 22, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 14 }, shadow.raised]}>
          <View style={{ width: 48, height: 48, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.18)', alignItems: 'center', justifyContent: 'center' }}><Icon name="trophy" size={26} color={C.crown} /></View>
          <View style={{ flex: 1 }}>
            <T w={800} s={17} c={C.white}>Daily {s.prefs.exam === 'ECAT' ? 'ECAT' : 'MDCAT'} mock</T>
            <T s={12} c="rgba(255,255,255,0.85)">{dailyDone ? `Done today: ${dailyDone.correct}/${dailyDone.total} · new set tomorrow` : '20 MCQs · same set all day · +200 XP'}</T>
          </View>
          <T testID="daily-start" w={800} s={13} c={C.p} style={{ backgroundColor: C.white, paddingVertical: 7, paddingHorizontal: 12, borderRadius: 10, overflow: 'hidden' }} onPress={() => router.push({ pathname: '/quiz', params: { topic: 'daily' } })}>{dailyDone ? 'Retake' : 'Start'}</T>
        </Grad>
        <Cap style={{ marginTop: 18, marginBottom: 8, marginLeft: 4 }}>Quizzes & mock tests</Cap>
        <View style={{ gap: 8 }}>
          {quizzes.map((q) => {
            const best = bestScore(s.stats, q.topic);
            return (
              <Card key={q.topic} onPress={() => router.push({ pathname: '/quiz', params: { topic: q.topic } })} style={{ padding: 12, borderRadius: 16, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <IconTile name={q.icon} fg={q.color} bg={q.bg} />
                <View style={{ flex: 1 }}><T w={700} s={14}>{q.title}</T><T s={12} c={C.slate}>{q.sub}{best ? ` · best ${best.correct}/${best.total}` : ''}</T></View>
                <Icon name="chev" size={18} color={C.slate3} />
              </Card>
            );
          })}
        </View>
        <Cap style={{ marginTop: 18, marginBottom: 8, marginLeft: 4 }}>Flashcard decks</Cap>
        <View style={{ gap: 8 }}>
          {decks.map((d) => {
            const sum = deckSummary(d.cards.map((c) => c.id), s.stats.srs, s.now);
            const note = sum.fresh === sum.total ? `${sum.total} cards · new` : `${sum.mastered}/${sum.total} mastered${sum.due ? ` · ${sum.due} due` : ''}`;
            return (
              <Card key={d.id} onPress={() => router.push({ pathname: '/flashcards', params: { deck: d.id } })} style={{ padding: 12, borderRadius: 16, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <IconTile name="cards" fg={C.teal} bg={C.teal50} />
                <View style={{ flex: 1 }}><T w={700} s={14}>{d.title}</T><T s={12} c={C.slate}>{d.subtitle} · {note}</T></View>
                {sum.due > 0 && sum.fresh < sum.total ? <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: C.amber }} /> : null}
                <Icon name="chev" size={18} color={C.slate3} />
              </Card>
            );
          })}
          {decks.length === 0 && <EmptyState icon="cards" title="No decks for this subject yet" text="Try the practice quiz above, or pick another subject." action="Show all" onAction={() => setFilter('all')} />}
        </View>
        <Card onPress={() => router.push('/group')} style={{ marginTop: 18, borderRadius: 18, paddingVertical: 12, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <IconTile name="users" fg={C.amber} bg={C.amber50} />
          <View style={{ flex: 1 }}><T w={700} s={13}>Study group (preview)</T><T s={12} c={C.slate}>Weekly leaderboard with friends · coming soon</T></View>
          <Icon name="chev" size={18} color={C.slate3} />
        </Card>
      </ScrollView>
    </Screen>
  );
}
