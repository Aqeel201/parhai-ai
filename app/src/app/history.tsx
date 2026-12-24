// Question history (saved on this phone)
import { useCallback, useState } from 'react';
import { Alert, Platform, RefreshControl, ScrollView, View } from 'react-native';
import { router } from 'expo-router';
import { Screen } from '@/components/Screen';
import { T } from '@/components/T';
import { Icon } from '@/components/Icon';
import { Card, Chip, EmptyState, IconBtn, IconTile, Row } from '@/components/ui';
import { C, SUBJECT_COLORS } from '@/theme';
import { subjects } from '@/data/mock';
import { useSession } from '@/store/session';

export default function History() {
  const { history, saved, clearHistory, refresh } = useSession();
  const [onlySaved, setOnlySaved] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const onRefresh = useCallback(() => { setRefreshing(true); refresh(); setTimeout(() => setRefreshing(false), 400); }, [refresh]);
  const items = history.filter((h) => !onlySaved || saved.includes(h.id));
  const clear = () => {
    if (Platform.OS === 'web') return clearHistory();
    Alert.alert('Clear history?', 'This removes your saved questions from this phone. Your streak and scores stay.', [
      { text: 'Cancel', style: 'cancel' }, { text: 'Clear', style: 'destructive', onPress: clearHistory },
    ]);
  };
  return (
    <Screen>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 6, paddingBottom: 12 }}>
        <IconBtn name="back" onPress={() => (router.canGoBack() ? router.back() : router.replace('/home'))} />
        <T w={700} s={17}>History</T>
        {history.length ? <IconBtn name="trash" size={19} color={C.coral} onPress={clear} testID="history-clear" /> : <View style={{ width: 42 }} />}
      </View>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 30, gap: 8 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[C.p]} tintColor={C.p} />}>
        {history.length > 0 && (
          <Row gap={8} style={{ marginBottom: 4 }}>
            <Chip label={`All (${history.length})`} on={!onlySaved} onPress={() => setOnlySaved(false)} />
            <Chip label={`Saved (${history.filter((h) => saved.includes(h.id)).length})`} on={onlySaved} onPress={() => setOnlySaved(true)} />
          </Row>
        )}
        {items.length === 0 && (
          onlySaved && history.length
            ? <EmptyState icon="bookmark" title="Nothing saved yet" text="Tap the bookmark on any answer to keep it here." />
            : <EmptyState icon="clock" title="No questions yet" text="Questions you ask are kept here on your phone, so you can revise them later." action="Ask a question" onAction={() => router.replace('/home')} />
        )}
        {items.map((r) => {
          const sub = subjects.find((x) => x.id === r.subject);
          const col = SUBJECT_COLORS[r.subject] ?? { fg: C.p, bg: C.p50 };
          return (
            <Card key={r.id} onPress={() => router.push({ pathname: '/answer', params: { id: r.id } })} style={{ padding: 12, borderRadius: 16, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <IconTile name={sub?.icon ?? 'spark'} fg={col.fg} bg={col.bg} />
              <View style={{ flex: 1, minWidth: 0 }}>
                <T w={700} s={14} numberOfLines={1}>{r.question}</T>
                <T s={12} c={C.slate}>{r.topic}{r.createdAt ? ` · ${new Date(r.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}` : ''}{saved.includes(r.id) ? ' · Saved' : ''}</T>
              </View>
              <Icon name="chev" size={18} color={C.slate3} />
            </Card>
          );
        })}
      </ScrollView>
    </Screen>
  );
}
