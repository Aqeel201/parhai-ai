// 08 Chat follow-up
import { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, TextInput, View } from 'react-native';
import type { ScrollViewInstance } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Screen, useBottomInset } from '@/components/Screen';
import { T } from '@/components/T';
import { Icon } from '@/components/Icon';
import { Chip, Grad, IconBtn, Logo, Row } from '@/components/ui';
import { C, F, shadow } from '@/theme';
import { chatReplies, chatSeed, mockChatReply } from '@/data/mock';
import { haptic } from '@/haptics';
import type { ChatMsg } from '@/data/types';
import { api, ApiError, isMockMode } from '@/api/client';
import { useSession } from '@/store/session';

const URDU_REPLY = 'اچھا سوال! پہلے u اور v لکھیں، پھر u′ اور v′ نکالیں، اور آخر میں u′v + uv′ استعمال کریں۔';

export default function Chat() {
  const p = useLocalSearchParams<{ first?: string; topic?: string }>();
  const bottom = useBottomInset();
  const session = useSession();
  const [msgs, setMsgs] = useState<ChatMsg[]>(p.first ? [] : chatSeed);
  const [text, setText] = useState(p.first ? '' : '3x² cos x − x³ sin x?');
  const [urdu, setUrdu] = useState(false);
  const [typing, setTyping] = useState(false);
  const scroll = useRef<ScrollViewInstance>(null);

  const reply = async (q: string) => {
    setTyping(true);
    let out: ChatMsg;
    const low = q.toLowerCase();
    if (/hint/.test(low)) out = { id: 'a' + Date.now(), from: 'ai', text: chatReplies.hint };
    else if (/example/.test(low)) out = { id: 'a' + Date.now(), from: 'ai', text: chatReplies.example };
    else if (/quiz/.test(low)) out = { id: 'a' + Date.now(), from: 'ai', text: chatReplies.quiz };
    else if (/3x².*cos x.*x³.*sin x/.test(q.replace(/\s/g, ' '))) out = { id: 'a' + Date.now(), from: 'ai', text: chatReplies.correct };
    else if (/urdu/.test(low) || (urdu && !mockChatReply(q, true))) out = { id: 'a' + Date.now(), from: 'ai', urdu: true, text: URDU_REPLY };
    else if (!isMockMode()) {
      try {
        const r = await api.askFull({ text: q });
        session.noteAsked(r);
        const a = r.answer;
        out = { id: 'a' + Date.now(), from: 'ai', text: `${a.steps.map((s, i) => `${i + 1}. ${s.title}${s.math ? ': ' + s.math : s.text ? ': ' + s.text : ''}`).join('\n')}\n**Answer:** ${a.answer}${a.ai ? '\n\nAI answer – check it yourself' : ''}` };
      } catch (e) {
        if (e instanceof ApiError && e.status === 429 && /free questions/.test(e.message)) { session.noteAsked({ remaining: 0 }); out = { id: 'a' + Date.now(), from: 'ai', text: e.message }; }
        else out = { id: 'a' + Date.now(), from: 'ai', text: chatReplies.default };
      }
    } else {
      const m = mockChatReply(q, urdu);
      out = m ? { id: 'a' + Date.now(), from: 'ai', text: m, urdu } : { id: 'a' + Date.now(), from: 'ai', text: chatReplies.default };
    }
    setTimeout(() => { setMsgs((m) => [...m, out]); setTyping(false); haptic.light(); }, isMockMode() ? 600 : 0);
  };
  const send = (q?: string) => {
    const t = (q ?? text).trim();
    if (!t) return;
    setMsgs((m) => [...m, { id: 'u' + Date.now(), from: 'me', text: t }]);
    if (!q) setText('');
    reply(t);
  };
  useEffect(() => { if (p.first) send(p.first); }, []);
  useEffect(() => { setTimeout(() => scroll.current?.scrollToEnd({ animated: true }), 50); }, [msgs, typing]);

  return (
    <Screen bg={C.bg}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 6, paddingBottom: 12, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: C.line }}>
        <IconBtn name="back" flat style={{ backgroundColor: C.bg }} onPress={() => (router.canGoBack() ? router.back() : router.replace('/home'))} testID="chat-back" />
        <View style={{ alignItems: 'center' }}>
          <T w={700} s={17}>Ask Parhai AI</T>
          <T w={600} s={12} c={C.mint}>{p.topic || 'Calculus · Product rule'}</T>
        </View>
        <IconBtn name="globe" size={20} flat color={urdu ? C.p : C.ink} style={{ backgroundColor: urdu ? C.p50 : C.bg }} onPress={() => setUrdu(!urdu)} />
      </View>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView ref={scroll} contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 14, paddingBottom: 20, gap: 12 }}>
          <View style={{ alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#fff', borderWidth: 1, borderColor: C.line, borderRadius: 12, paddingVertical: 7, paddingHorizontal: 12 }}>
            <Icon name="shield" size={14} color={C.p} />
            <T w={600} s={11.5} c={C.slate} lh={15} style={{ flexShrink: 1 }}>AI chats may be reviewed to improve the AI. Don't share personal details.</T>
          </View>
          {msgs.map((m) => <Bubble key={m.id} m={m} onChip={send} />)}
          {!p.first && msgs.length === chatSeed.length && (
            <Row gap={8} style={{ marginLeft: 36, flexWrap: 'wrap' }}>
              <Chip soft label="Give me a hint" onPress={() => send('Give me a hint')} />
              <Chip soft label="Example" onPress={() => send('Example')} />
              <Chip soft label="Quiz me" onPress={() => send('Quiz me')} />
            </Row>
          )}
          {typing && <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-end' }}><Logo size={28} /><View style={[{ backgroundColor: '#fff', paddingVertical: 12, paddingHorizontal: 14, borderRadius: 18, borderBottomLeftRadius: 4 }, shadow.card]}><T s={14} c={C.slate}>Parhai AI is typing…</T></View></View>}
        </ScrollView>
        <View style={{ backgroundColor: '#fff', paddingTop: 12, paddingHorizontal: 16, paddingBottom: 34 + bottom * 0.5, borderTopWidth: 1, borderTopColor: C.line, flexDirection: 'row', gap: 8, alignItems: 'center' }}>
          <Pressable onPress={() => router.push('/scan')} style={{ width: 44, height: 44, borderRadius: 14, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center' }}><Icon name="camera" size={21} color={C.slate} /></Pressable>
          <View style={{ flex: 1, height: 46, borderRadius: 16, backgroundColor: C.bg, flexDirection: 'row', alignItems: 'center', paddingLeft: 16, paddingRight: 6, gap: 10 }}>
            <TextInput testID="chat-input" value={text} onChangeText={setText} onSubmitEditing={() => send()} placeholder="Ask a follow-up…" placeholderTextColor={C.slate}
              style={{ flex: 1, fontFamily: F[400], fontSize: 14, color: C.ink, paddingVertical: 0, outlineStyle: 'none' } as any} />
            <Icon name="mic" size={20} color={C.p} />
          </View>
          <Pressable testID="chat-send" onPress={() => send()}>
            <Grad style={{ width: 46, height: 46, borderRadius: 14, alignItems: 'center', justifyContent: 'center' }}><Icon name="send" size={19} color="#fff" /></Grad>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}

function Rich({ text, urdu }: { text: string; urdu?: boolean }) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return (
    <T s={14} lh={urdu ? 26 : 20} urdu={urdu}>
      {parts.map((pt, i) => (pt.startsWith('**') ? <T key={i} s={14} w={700} urdu={urdu}>{pt.slice(2, -2)}</T> : pt))}
    </T>
  );
}
function Bubble({ m }: { m: ChatMsg; onChip: (t: string) => void }) {
  if (m.from === 'me') {
    return (
      <Grad style={{ alignSelf: 'flex-end', maxWidth: '78%', paddingVertical: 11, paddingHorizontal: 14, borderRadius: 18, borderBottomRightRadius: 4 }}>
        <T s={14} c="#fff">{m.text}</T>
      </Grad>
    );
  }
  if (m.kind === 'yourturn') {
    return (
      <View style={{ marginLeft: 36, borderRadius: 16, borderWidth: 1.5, borderStyle: 'dashed', borderColor: C.p300, backgroundColor: C.p50, paddingVertical: 12, paddingHorizontal: 14 }}>
        <Row gap={8}><Icon name="bulb" size={18} color={C.p} /><T w={700} s={13} c={C.p}>Your turn</T></Row>
        <T s={14} style={{ marginTop: 4 }}>{m.text}</T>
      </View>
    );
  }
  return (
    <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-end' }}>
      <Logo size={28} />
      <View style={[{ maxWidth: '82%', backgroundColor: '#fff', paddingVertical: 12, paddingHorizontal: 14, borderRadius: 18, borderBottomLeftRadius: 4 }, shadow.card]}>
        <Rich text={m.text} urdu={m.urdu} />
      </View>
    </View>
  );
}
