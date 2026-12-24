// Practice hub: mock tests, quizzes and flashcard decks
import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Screen } from '@/components/Screen';
import { T } from '@/components/T';
import { Icon } from '@/components/Icon';
import { Card, Chip, Grad, IconTile, Row, Cap } from '@/components/ui';
import { C, shadow } from '@/theme';
import { deckList, quizList, subjects } from '@/data/mock';

export default function Practice() {
  const p = useLocalSearchParams<{ subject?: string }>();
  const [filter, setFilter] = useState<string>(p.subject ?? 'all');
  const match = (id: string) => filter === 'all' || id.includes(filter);
  const quizzes = quizList.filter((q) => match(q.topic));
  const decks = deckList.filter((d) => filter === 'all' || (filter === 'chemistry' && d.id === 'hybridisation') || (filter === 'biology' && d.id === 'cell-biology'));
  return (
    <Screen>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 4, paddingBottom: 24 }}>
        <T w={800} s={26} lh={31} style={{ letterSpacing: -0.5 }}>Practice</T>
        <T s={13} c={C.slate} style={{ marginTop: 2 }}>MDCAT & ECAT-style MCQs, mock tests and flashcards</T>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 14, marginHorizontal: -20 }} contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}>
          <Chip label="All" on={filter === 'all'} onPress={() => setFilter('all')} />
          {subjects.slice(0, 3).map((s) => <Chip key={s.id} label={s.name} on={filter === s.id} onPress={() => setFilter(s.id)} />)}
        </ScrollView>
        <Grad style={[{ marginTop: 16, borderRadius: 22, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 14 }, shadow.raised]}>
          <View style={{ width: 48, height: 48, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.18)', alignItems: 'center', justifyContent: 'center' }}><Icon name="trophy" size={26} color={C.crown} /></View>
          <View style={{ flex: 1 }}>
            <T w={800} s={17} c="#fff">Daily mock test</T>
            <T s={12} c="rgba(255,255,255,0.85)">20 MCQs · about 15 minutes · +200 XP</T>
          </View>
          <T w={800} s={13} c={C.p} style={{ backgroundColor: '#fff', paddingVertical: 7, paddingHorizontal: 12, borderRadius: 10, overflow: 'hidden' }} onPress={() => router.push({ pathname: '/quiz', params: { topic: 'mdcat-biology' } })}>Start</T>
        </Grad>
        <Cap style={{ marginTop: 18, marginBottom: 8, marginLeft: 4 }}>Quizzes & mock tests</Cap>
        <View style={{ gap: 8 }}>
          {quizzes.map((q) => (
            <Card key={q.topic} onPress={() => router.push({ pathname: '/quiz', params: { topic: q.topic } })} style={{ padding: 12, borderRadius: 16, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <IconTile name={q.icon} fg={q.color} bg={q.bg} />
              <View style={{ flex: 1 }}><T w={700} s={14}>{q.title}</T><T s={12} c={C.slate}>{q.sub}</T></View>
              <Icon name="chev" size={18} color={C.slate3} />
            </Card>
          ))}
          {quizzes.length === 0 && <T s={13} c={C.slate}>More quizzes for this subject are coming soon.</T>}
        </View>
        <Cap style={{ marginTop: 18, marginBottom: 8, marginLeft: 4 }}>Flashcard decks</Cap>
        <View style={{ gap: 8 }}>
          {decks.map((d) => (
            <Card key={d.id} onPress={() => router.push({ pathname: '/flashcards', params: { deck: d.id } })} style={{ padding: 12, borderRadius: 16, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <IconTile name="cards" fg={d.color} bg={d.bg} />
              <View style={{ flex: 1 }}><T w={700} s={14}>{d.title}</T><T s={12} c={C.slate}>{d.sub}</T></View>
              <Icon name="chev" size={18} color={C.slate3} />
            </Card>
          ))}
          {decks.length === 0 && <T s={13} c={C.slate}>More decks for this subject are coming soon.</T>}
        </View>
        <Card onPress={() => router.push('/group')} style={{ marginTop: 18, borderRadius: 18, paddingVertical: 12, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <IconTile name="users" fg={C.amber} bg={C.amber50} />
          <View style={{ flex: 1 }}><T w={700} s={13}>Study group · MDCAT 2027</T><T s={12} c={C.slate}>Weekly leaderboard with friends</T></View>
          <Icon name="chev" size={18} color={C.slate3} />
        </Card>
      </ScrollView>
    </Screen>
  );
}
