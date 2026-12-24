// 02a-c Onboarding (3 swipeable pages)
import { useRef, useState } from 'react';
import { Pressable, ScrollView, useWindowDimensions, View } from 'react-native';
import type { ScrollViewInstance } from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Screen } from '@/components/Screen';
import { T } from '@/components/T';
import { Icon } from '@/components/Icon';
import { Btn, Card, Chip, Dots, Grad, Row, Cap } from '@/components/ui';
import { C, F } from '@/theme';
import { useSession } from '@/store/session';

const PAGES = [
  { title: 'Snap any study question', body: 'MCQ, assignment or past-paper style question: photo, type or say it. Parhai AI reads it in seconds.' },
  { title: 'Step by step, English ya Urdu', body: 'Simple English explanations, with Urdu or Roman Urdu whenever you need it.' },
  { title: 'Practise and watch yourself grow', body: 'MDCAT and ECAT-style MCQs, mock tests and daily streaks. Study with friends in a group.' },
];

export default function Onboarding() {
  const { width } = useWindowDimensions();
  const [i, setI] = useState(0);
  const ref = useRef<ScrollViewInstance>(null);
  const { finishOnboarding, user } = useSession();
  const done = () => { finishOnboarding(); router.replace(user ? '/home' : '/signin'); };
  const next = () => {
    if (i >= 2) return done();
    ref.current?.scrollTo({ x: (i + 1) * width, animated: true });
    setI(i + 1);
  };
  return (
    <Screen bg={C.white}>
      <Row between style={{ paddingHorizontal: 20, paddingTop: 4 }}>
        <T w={600} s={13} c={C.slate}>{i + 1} / 3</T>
        <Pressable onPress={done} hitSlop={10} testID="skip"><T w={600} s={15} c={C.p}>Skip</T></Pressable>
      </Row>
      <ScrollView
        ref={ref} horizontal pagingEnabled showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={(e) => setI(Math.round(e.nativeEvent.contentOffset.x / width))}
        style={{ flexGrow: 0 }}
      >
        {PAGES.map((p, k) => (
          <View key={k} style={{ width }}>
            <LinearGradient colors={['#EEFBF5', '#DDF3EA']} style={{ height: 440, marginTop: 14, marginHorizontal: 20, borderRadius: 32, overflow: 'hidden' }}>
              {k === 0 ? <Illus1 /> : k === 1 ? <Illus2 /> : <Illus3 />}
            </LinearGradient>
            <View style={{ paddingTop: 30, paddingHorizontal: 28 }}>
              <T w={800} s={27} center lh={32} style={{ letterSpacing: -0.5 }}>{p.title}</T>
              <T s={16} c={C.slate} center lh={24} style={{ marginTop: 12 }}>{p.body}</T>
            </View>
          </View>
        ))}
      </ScrollView>
      <View style={{ position: 'absolute', bottom: 42, left: 24, right: 24 }}>
        <View style={{ marginBottom: 22 }}><Dots n={3} i={i} /></View>
        <Btn title={i === 2 ? 'Get started' : 'Next'} onPress={next} testID="onb-next" />
      </View>
    </Screen>
  );
}

function Illus1() {
  return (
    <View style={{ flex: 1 }}>
      <View style={{ position: 'absolute', alignSelf: 'center', top: 30, width: 210, height: 330, borderRadius: 30, backgroundColor: C.ink, padding: 10, boxShadow: '0px 20px 40px rgba(10,80,60,0.25)' }}>
        <View style={{ flex: 1, borderRadius: 22, backgroundColor: '#24332e', overflow: 'hidden' }}>
          <View style={{ position: 'absolute', left: 10, right: 10, top: 56, height: 176, backgroundColor: '#fff', borderRadius: 6, transform: [{ rotate: '-3deg' }], paddingVertical: 14, paddingHorizontal: 10 }}>
            <Paper b="Q3." t="Find lim (sin x)/x, x→0" />
            <View style={{ marginTop: 12, marginHorizontal: -6, borderWidth: 2.5, borderColor: C.p300, borderRadius: 7, padding: 6 }}>
              <Paper b="Q4." t="Differentiate x² sin x" />
            </View>
            <View style={{ marginTop: 12 }}><Paper b="Q5." t="Evaluate ∫ 3x² dx" /></View>
            <View style={{ marginTop: 12 }}><Paper b="Q6." t="Find dy/dx if y = eˣ" /></View>
          </View>
          <View style={{ position: 'absolute', bottom: 20, alignSelf: 'center', width: 54, height: 54, borderRadius: 27, borderWidth: 4, borderColor: '#fff', backgroundColor: 'rgba(255,255,255,0.25)' }} />
        </View>
      </View>
      <Card style={{ position: 'absolute', alignSelf: 'center', top: 376, paddingVertical: 10, paddingHorizontal: 14, borderRadius: 16, flexDirection: 'row', gap: 8, alignItems: 'center' }}>
        <Icon name="spark" size={20} color={C.p} />
        <T w={700} s={13}>Question found</T>
      </Card>
      <Card style={{ position: 'absolute', left: 16, top: 80, padding: 10, borderRadius: 16 }}>
        <Icon name="camera" size={24} color={C.p} />
      </Card>
    </View>
  );
}
const Paper = ({ b, t }: { b: string; t: string }) => (
  <T s={10.5} c="#333" lh={16} style={{ fontFamily: F.math }} numberOfLines={1}>
    <T s={10.5} w={700} c="#333" style={{ fontFamily: F.math, fontWeight: '700' }}>{b}</T> {t}
  </T>
);

function StepNum({ n }: { n: number }) {
  return <View style={{ width: 30, height: 30, borderRadius: 10, backgroundColor: C.p50, alignItems: 'center', justifyContent: 'center' }}><T w={800} c={C.p}>{n}</T></View>;
}
function Illus2() {
  return (
    <View style={{ flex: 1 }}>
      <Card style={{ position: 'absolute', left: 22, right: 22, top: 40, borderRadius: 22 }}>
        <Row gap={8}><StepNum n={1} /><T w={700} s={13}>Spot the rule</T></Row>
        <T math s={17} c={C.ink7} style={{ marginTop: 8, marginLeft: 38 }}>(uv)′ = u′v + uv′</T>
      </Card>
      <Card style={{ position: 'absolute', left: 22, right: 22, top: 150, borderRadius: 22 }}>
        <Row gap={8}><StepNum n={2} /><T w={700} s={13}>Differentiate each part</T></Row>
        <T urdu s={15} c={C.ink7} style={{ marginTop: 4 }}>اب دونوں حصوں کا derivative نکالیں</T>
      </Card>
      <View style={{ position: 'absolute', left: 22, right: 22, top: 268, flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
        <Chip label="English" on /><Chip label="اردو" on urdu color={C.teal} /><Chip label="Roman Urdu" /><Chip label="English + Urdu" />
      </View>
      <View style={{ position: 'absolute', top: 350, left: 0, right: 0, flexDirection: 'row', gap: 10, justifyContent: 'center' }}>
        <Card style={{ paddingVertical: 10, paddingHorizontal: 14, borderRadius: 14, flexDirection: 'row', gap: 8, alignItems: 'center' }}><Icon name="volume" size={20} color={C.p} /><T w={700} s={13}>Read aloud</T></Card>
        <Card style={{ paddingVertical: 10, paddingHorizontal: 14, borderRadius: 14, flexDirection: 'row', gap: 8, alignItems: 'center' }}><Icon name="spark" size={20} color={C.mint} /><T w={700} s={13}>Simpler</T></Card>
      </View>
    </View>
  );
}
function Illus3() {
  const bars = [40, 64, 52, 80, 58, 96, 30];
  return (
    <View style={{ flex: 1 }}>
      <Card style={{ position: 'absolute', left: 22, right: 22, top: 36, borderRadius: 22, flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <View style={{ width: 52, height: 52, borderRadius: 16, backgroundColor: C.amber50, alignItems: 'center', justifyContent: 'center' }}><Icon name="flame" size={30} color={C.amber} fill={C.flameFill} /></View>
        <View><T w={700} s={20}>12-day streak</T><T s={13} c={C.slate}>Keep it going tonight!</T></View>
      </Card>
      <Card style={{ position: 'absolute', left: 22, right: 22, top: 132, borderRadius: 22 }}>
        <Row between><T w={700} s={13}>This week</T><View style={{ backgroundColor: C.mint50, borderRadius: 999, paddingVertical: 4, paddingHorizontal: 9 }}><T w={700} s={12} c={C.mint} lh={16}>+18%</T></View></Row>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', height: 120, marginTop: 10 }}>
          {bars.map((h, k) => (
            <View key={k} style={{ flex: 1, alignItems: 'center', gap: 6 }}>
              {k === 5 ? <Grad style={{ width: 22, height: h, borderRadius: 7 }} /> : <View style={{ width: 22, height: h, borderRadius: 7, backgroundColor: '#C8EBDD' }} />}
              <Cap style={{ fontSize: 10 }}>{'MTWTFSS'[k]}</Cap>
            </View>
          ))}
        </View>
      </Card>
      <Card style={{ position: 'absolute', left: 22, width: 150, top: 322, borderRadius: 20 }}><Cap>Quiz score</Cap><T w={800} s={26} c={C.p} lh={31}>9/10</T></Card>
      <Card style={{ position: 'absolute', right: 22, width: 150, top: 322, borderRadius: 20 }}><Cap>Flashcards</Cap><T w={800} s={26} c={C.mint} lh={31}>24</T></Card>
    </View>
  );
}
