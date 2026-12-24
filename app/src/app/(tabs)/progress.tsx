// 11 Progress + study group entry
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { router } from 'expo-router';
import { Screen } from '@/components/Screen';
import { T } from '@/components/T';
import { Icon } from '@/components/Icon';
import { Card, Grad, IconTile, Prog, Row } from '@/components/ui';
import { C, shadow } from '@/theme';
import { api } from '@/api/client';
import { progress as mockProgress } from '@/data/mock';
import type { Progress } from '@/data/types';

const MONTH_MIN = [180, 240, 210, 260, 300, 280, 320];

export default function ProgressScreen() {
  const [p, setP] = useState<Progress>(mockProgress);
  const [range, setRange] = useState<'week' | 'month'>('week');
  useEffect(() => { api.progress().then(setP).catch(() => {}); }, []);
  const mins = range === 'week' ? p.minutes : MONTH_MIN;
  const max = Math.max(...mins, 1);
  const peak = mins.indexOf(Math.max(...mins));
  const labels = range === 'week' ? 'MTWTFSS'.split('') : ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7'];
  return (
    <Screen>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 4, paddingBottom: 24 }} showsVerticalScrollIndicator={false}>
        <Row between>
          <T w={800} s={26} lh={31} style={{ letterSpacing: -0.5 }}>Progress</T>
          <View style={[{ flexDirection: 'row', backgroundColor: '#fff', borderRadius: 12, padding: 3 }, shadow.card]}>
            {(['week', 'month'] as const).map((r) => (
              <Pressable key={r} onPress={() => setRange(r)} style={{ paddingVertical: 6, paddingHorizontal: 12, borderRadius: 9, backgroundColor: range === r ? C.p : 'transparent' }}>
                <T w={range === r ? 700 : 600} s={13} lh={17} c={range === r ? '#fff' : C.slate}>{r === 'week' ? 'Week' : 'Month'}</T>
              </Pressable>
            ))}
          </View>
        </Row>
        <Grad style={[{ marginTop: 14, borderRadius: 22, padding: 16 }, shadow.raised]}>
          <Row between>
            <Row gap={8}>
              <Icon name="flame" size={26} color={C.crown} fill={C.crown} />
              <View><T w={800} s={22} c="#fff" lh={27}>{p.streak}-day streak</T><T s={12} c="rgba(255,255,255,0.8)">Shabash! Best: {p.best} days</T></View>
            </Row>
            <View style={{ backgroundColor: 'rgba(255,255,255,0.18)', borderRadius: 999, paddingVertical: 4, paddingHorizontal: 9 }}><T w={700} s={12} c="#fff" lh={16}>{p.freezes} freezes</T></View>
          </Row>
          <Row between style={{ marginTop: 14 }}>
            {p.week.map((d, k) => (
              <View key={k} style={{ alignItems: 'center', gap: 5 }}>
                <View style={{ width: 30, height: 30, borderRadius: 10, backgroundColor: d ? 'rgba(255,255,255,0.95)' : 'rgba(255,255,255,0.18)', alignItems: 'center', justifyContent: 'center' }}>
                  {d && <Icon name="check" size={15} sw={3} color={C.p} />}
                </View>
                <T w={600} s={11} c="rgba(255,255,255,0.85)" lh={14}>{'MTWTFSS'[k]}</T>
              </View>
            ))}
          </Row>
        </Grad>
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 12 }}>
          <Stat v={String(p.questions)} l="Questions" />
          <Stat v={`${p.accuracy}%`} l="Quiz accuracy" c={C.mint} />
          <Stat v={p.studyTime} l="Study time" />
        </View>
        <Card style={{ marginTop: 12, borderRadius: 20 }}>
          <Row between><T w={700}>Minutes studied</T><T s={13} c={C.slate}>{range === 'week' ? 'This week' : 'Last 7 weeks'}</T></Row>
          <View style={{ flexDirection: 'row', height: 72, marginTop: 8 }}>
            {mins.map((m, k) => (
              <View key={k} style={{ flex: 1, alignItems: 'center', justifyContent: 'flex-end', gap: 6 }}>
                {k === peak ? <Grad style={{ width: 24, height: Math.max(4, (m / max) * 52), borderRadius: 7 }} /> : <View style={{ width: 24, height: Math.max(4, (m / max) * 52), borderRadius: 7, backgroundColor: C.p100 }} />}
                <T w={600} s={11} c={C.slate} lh={14}>{labels[k]}</T>
              </View>
            ))}
          </View>
        </Card>
        <Card style={{ marginTop: 12, borderRadius: 20, gap: 10 }}>
          <T w={700}>Topic mastery</T>
          {p.mastery.map((m) => (
            <View key={m.label}>
              <Row between><T w={700} s={13}>{m.label}</T><T w={700} s={13} c={m.color}>{m.pct}%</T></Row>
              <Prog pct={m.pct} h={7} color={m.color} style={{ marginTop: 6 }} />
            </View>
          ))}
        </Card>
        <Card onPress={() => router.push('/group')} style={{ marginTop: 12, borderRadius: 18, paddingVertical: 12, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <IconTile name="users" fg={C.amber} bg={C.amber50} />
          <View style={{ flex: 1 }}><T w={700} s={13}>Study group · {p.group.name}</T><T s={12} c={C.slate}>You are #{p.group.rank} this week · {p.group.friends} friends</T></View>
          <Icon name="chev" size={18} color={C.slate3} />
        </Card>
      </ScrollView>
    </Screen>
  );
}
function Stat({ v, l, c = C.ink }: { v: string; l: string; c?: string }) {
  return <Card style={{ flex: 1, padding: 12, borderRadius: 16 }}><T w={700} s={20} c={c} lh={25}>{v}</T><T s={12} c={C.slate}>{l}</T></Card>;
}
