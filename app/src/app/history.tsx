// Question history
import { ScrollView, View } from 'react-native';
import { router } from 'expo-router';
import { Screen } from '@/components/Screen';
import { T } from '@/components/T';
import { Icon } from '@/components/Icon';
import { Card, IconBtn, IconTile } from '@/components/ui';
import { C } from '@/theme';
import { recent } from '@/data/mock';
import { useSession } from '@/store/session';

export default function History() {
  const { history, saved } = useSession();
  const items = [
    ...history.map((h) => ({ id: h.id, title: h.question, meta: `${h.topic}${saved.includes(h.id) ? ' · Saved' : ''}`, answerId: h.id, bio: h.subject === 'biology' })),
    ...recent.map((r) => ({ id: r.id, title: r.title, meta: r.meta + (saved.includes(r.answerId) ? ' · Saved' : ''), answerId: r.answerId, bio: r.subject === 'biology' })),
  ];
  return (
    <Screen>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 6, paddingBottom: 12 }}>
        <IconBtn name="back" onPress={() => (router.canGoBack() ? router.back() : router.replace('/home'))} />
        <T w={700} s={17}>History</T>
        <View style={{ width: 42 }} />
      </View>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 30, gap: 8 }}>
        {items.map((r, k) => (
          <Card key={r.id + k} onPress={() => router.push({ pathname: '/answer', params: { id: r.answerId } })} style={{ padding: 12, borderRadius: 16, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <IconTile name={r.bio ? 'leaf' : 'pi'} fg={r.bio ? C.mint : C.p} bg={r.bio ? C.mint50 : C.p50} />
            <View style={{ flex: 1, minWidth: 0 }}><T w={700} s={14} numberOfLines={1}>{r.title}</T><T s={12} c={C.slate}>{r.meta}</T></View>
            <Icon name="chev" size={18} color={C.slate3} />
          </Card>
        ))}
      </ScrollView>
    </Screen>
  );
}
