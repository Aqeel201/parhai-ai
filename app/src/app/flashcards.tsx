// 10 Flashcards (tap to flip, spaced-repetition rating)
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Animated, Pressable, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import * as Speech from 'expo-speech';
import { Screen } from '@/components/Screen';
import { T } from '@/components/T';
import { Icon } from '@/components/Icon';
import { Badge, Btn, Cap, Grad, IconBtn, Prog, Row } from '@/components/ui';
import { C, shadow } from '@/theme';
import { api } from '@/api/client';
import type { Deck, Flashcard } from '@/data/types';

const RATES = [
  { k: 'Again', t: '1 min', bg: C.coral50, fg: C.coral },
  { k: 'Hard', t: '10 min', bg: C.amber50, fg: C.amberDark },
  { k: 'Good', t: '1 day', bg: C.sky50, fg: C.sky },
  { k: 'Easy', t: '4 days', bg: C.mint50, fg: C.mint },
];

export default function Flashcards() {
  const { deck: deckId = 'hybridisation' } = useLocalSearchParams<{ deck?: string }>();
  const [deck, setDeck] = useState<Deck | null>(null);
  const [i, setI] = useState(0);
  const [mastered, setMastered] = useState<string[]>([]);
  const [flipped, setFlipped] = useState(false);
  const [finished, setFinished] = useState(false);
  const rot = useRef(new Animated.Value(0)).current;
  useEffect(() => { api.flashcards(deckId).then(setDeck); }, [deckId]);

  const flip = () => {
    Animated.timing(rot, { toValue: flipped ? 0 : 1, duration: 320, useNativeDriver: true }).start();
    setFlipped(!flipped);
  };
  const rate = (k: number) => {
    if (!deck) return;
    const card = deck.cards[i];
    if (k >= 2 && !mastered.includes(card.id)) setMastered((m) => [...m, card.id]);
    rot.setValue(0); setFlipped(false);
    if (i + 1 >= deck.cards.length) setFinished(true); else setI(i + 1);
  };
  const back = () => (router.canGoBack() ? router.back() : router.replace('/practice'));
  if (!deck) return <Screen><ActivityIndicator style={{ marginTop: 80 }} color={C.p} /></Screen>;
  const n = deck.cards.length;
  const card = deck.cards[i];
  const frontRot = rot.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '180deg'] });
  const backRot = rot.interpolate({ inputRange: [0, 1], outputRange: ['180deg', '360deg'] });

  return (
    <Screen>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 6, paddingBottom: 12 }}>
        <IconBtn name="back" onPress={back} testID="fc-back" />
        <View style={{ alignItems: 'center' }}><T w={700} s={17}>{deck.title}</T><T s={13} c={C.slate}>{deck.subtitle} · {n} cards</T></View>
        <IconBtn name="more" size={20} onPress={() => { setI(0); setFinished(false); setMastered([]); rot.setValue(0); setFlipped(false); }} />
      </View>
      <View style={{ paddingHorizontal: 20, flex: 1 }}>
        <Row between><T w={700} s={13}>{Math.min(i + 1, n)} / {n}</T><T w={700} s={13} c={C.mint}>{mastered.length} mastered</T></Row>
        <Prog pct={((finished ? n : i + 1) / n) * 100} style={{ marginTop: 8 }} />
        {finished ? (
          <View style={{ marginTop: 30 }}>
            <Grad style={[{ borderRadius: 24, padding: 24, alignItems: 'center' }, shadow.raised]}>
              <Icon name="cards" size={40} color="#fff" />
              <T w={800} s={24} c="#fff" style={{ marginTop: 10 }}>Deck done!</T>
              <T c="rgba(255,255,255,0.9)">{mastered.length} of {n} mastered</T>
            </Grad>
            <Btn title="Review again" style={{ marginTop: 18 }} onPress={() => { setI(0); setFinished(false); }} />
            <Btn kind="ghost" title="Back to practice" style={{ marginTop: 10 }} onPress={back} />
          </View>
        ) : (
          <Pressable testID="fc-card" onPress={flip} style={{ height: 500, marginTop: 22 }}>
            <View style={{ position: 'absolute', left: 28, right: 28, top: 0, height: 470, borderRadius: 28, backgroundColor: '#CBEEDF' }} />
            <View style={{ position: 'absolute', left: 14, right: 14, top: 10, height: 470, borderRadius: 28, backgroundColor: '#E3F5EE' }} />
            <Animated.View style={[face, { transform: [{ perspective: 1200 }, { rotateY: frontRot }] }]}>
              <Front card={card} />
            </Animated.View>
            <Animated.View style={[face, { transform: [{ perspective: 1200 }, { rotateY: backRot }] }]}>
              <Back card={card} />
            </Animated.View>
          </Pressable>
        )}
      </View>
      {!finished && (
        <View style={{ position: 'absolute', left: 20, right: 20, bottom: 36 }}>
          <Cap style={{ textAlign: 'center', marginBottom: 10 }}>{flipped ? 'How well did you know it?' : 'Think first, then tap to flip'}</Cap>
          <View style={{ flexDirection: 'row', gap: 8, opacity: flipped ? 1 : 0.45 }}>
            {RATES.map((r, k) => (
              <Pressable key={r.k} testID={`rate-${r.k}`} disabled={!flipped} onPress={() => rate(k)} style={{ flex: 1, borderRadius: 14, backgroundColor: r.bg, alignItems: 'center', paddingVertical: 9 }}>
                <T w={800} s={14} c={r.fg}>{r.k}</T>
                <T s={11} c={r.fg} style={{ opacity: 0.8 }}>{r.t}</T>
              </Pressable>
            ))}
          </View>
        </View>
      )}
    </Screen>
  );
}
const face = [{ position: 'absolute', left: 0, right: 0, top: 22, height: 470, borderRadius: 28, padding: 24, backgroundColor: '#fff', backfaceVisibility: 'hidden' }, shadow.card] as any;

function Front({ card }: { card: Flashcard }) {
  return (
    <View style={{ flex: 1 }}>
      <Badge label="Question" bg={C.p50} fg={C.p} />
      <View style={{ flex: 1, justifyContent: 'center' }}><T w={700} s={22} lh={30} center>{card.front}</T></View>
      <TapHint />
    </View>
  );
}
function Back({ card }: { card: Flashcard }) {
  return (
    <View style={{ flex: 1 }}>
      <Row between>
        <Badge label="Answer" bg={C.mint50} fg={C.mint} />
        <Pressable onPress={() => Speech.speak(`${card.front}. ${card.rows ? card.rows.map((r) => `${r.k}: ${r.v}`).join('. ') : card.back}`)} hitSlop={8}><Icon name="volume" size={22} color={C.p} /></Pressable>
      </Row>
      <T w={600} s={13} c={C.slate} style={{ marginTop: 18 }}>{card.front}</T>
      <View style={{ height: 1, backgroundColor: C.line, marginVertical: 16 }} />
      {card.rows ? (
        <View style={{ gap: 14 }}>
          {card.rows.map((r) => (
            <Row key={r.k} gap={12}><T math w={700} s={16} c={C.p} style={{ width: 52 }}>{r.k}</T><T s={16}>{r.v}</T></Row>
          ))}
        </View>
      ) : <T w={600} s={18} lh={26}>{card.back}</T>}
      {card.tip ? <Row gap={8} style={{ marginTop: 22 }}><Icon name="bulb" size={18} color={C.amber} /><T w={600} s={14} c={C.amber} style={{ flex: 1 }}>{card.tip}</T></Row> : null}
      <View style={{ flex: 1 }} />
      {card.example ? <View style={{ borderRadius: 14, backgroundColor: C.bg, padding: 12 }}><T s={13} c={C.slate}>{card.example}</T></View> : null}
      <TapHint />
    </View>
  );
}
const TapHint = () => (
  <Row gap={4} style={{ justifyContent: 'center', marginTop: 12 }}><Icon name="refresh" size={14} color={C.slate} /><T s={13} c={C.slate}>Tap card to flip</T></Row>
);
