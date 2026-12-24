// 04 Set up your learning (level, exam, subjects, explanation style)
import { Pressable, ScrollView, View } from 'react-native';
import { router } from 'expo-router';
import { Screen } from '@/components/Screen';
import { T } from '@/components/T';
import { Icon } from '@/components/Icon';
import { Btn, Cap, Chip, IconBtn, Prog, Row } from '@/components/ui';
import { C } from '@/theme';
import { examsByLevel, langOptions, levels, subjectOptions } from '@/data/mock';
import { useSession } from '@/store/session';

export default function Setup() {
  const { prefs, setPrefs } = useSession();
  const exams = examsByLevel[prefs.level] ?? examsByLevel.entry;
  const toggleSubject = (id: string) =>
    setPrefs({ subjects: prefs.subjects.includes(id) ? prefs.subjects.filter((s) => s !== id) : [...prefs.subjects, id] });
  return (
    <Screen bg={C.white}>
      <Row between style={{ paddingHorizontal: 20, paddingTop: 2 }}>
        <IconBtn name="back" flat style={{ borderWidth: 1.5, borderColor: C.line }} onPress={() => (router.canGoBack() ? router.back() : router.replace('/signin'))} />
        <T w={600} s={13} c={C.slate}>Step 2 of 3</T>
        <View style={{ width: 42 }} />
      </Row>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 120 }}>
        <Prog pct={66} style={{ marginTop: 12, marginBottom: 16 }} />
        <T w={800} s={24} lh={29} style={{ letterSpacing: -0.5 }}>Set up your learning</T>
        <T s={13} c={C.slate} style={{ marginTop: 4 }}>We match MCQs, mock tests and examples to your exam or degree.</T>
        <Cap style={{ marginTop: 16, marginBottom: 8 }}>Level</Cap>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {levels.map((l) => {
            const on = prefs.level === l.id;
            return (
              <Pressable key={l.id} testID={`level-${l.id}`} onPress={() => setPrefs({ level: l.id, exam: examsByLevel[l.id][0] })}
                style={{ flex: 1, borderRadius: 16, padding: 12, borderWidth: on ? 2 : 1.5, borderColor: on ? C.p : C.line, backgroundColor: on ? C.p50 : '#fff' }}>
                <View style={{ width: 10, height: 10, borderRadius: 3, backgroundColor: l.dot, marginBottom: 8 }} />
                <T w={700} s={14} lh={17}>{l.title}</T>
                <T s={12} c={C.slate} style={{ marginTop: 2 }}>{l.sub}</T>
                {on && <View style={{ position: 'absolute', top: 10, right: 10, width: 20, height: 20, borderRadius: 10, backgroundColor: C.p, alignItems: 'center', justifyContent: 'center' }}><Icon name="check" size={13} sw={3} color="#fff" /></View>}
              </Pressable>
            );
          })}
        </View>
        <Cap style={{ marginTop: 16, marginBottom: 8 }}>{prefs.level === 'bs' ? 'Course' : 'Exam'}</Cap>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {exams.map((e) => <Chip key={e} label={e} on={prefs.exam === e} onPress={() => setPrefs({ exam: e })} />)}
        </View>
        <Cap style={{ marginTop: 16, marginBottom: 8 }}>Subjects</Cap>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {subjectOptions.map((s) => <Chip key={s.id} label={s.name} on={prefs.subjects.includes(s.id)} onPress={() => toggleSubject(s.id)} />)}
        </View>
        <Cap style={{ marginTop: 16, marginBottom: 8 }}>Explanation style</Cap>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {langOptions.map((o) => {
            const on = prefs.lang === o.id;
            return (
              <Pressable key={o.id} testID={`lang-${o.id}`} onPress={() => setPrefs({ lang: o.id })}
                style={{ width: '48.5%', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12, height: 46, borderRadius: 14, borderWidth: on ? 2 : 1.5, borderColor: on ? C.p : C.line, backgroundColor: on ? C.p50 : '#fff' }}>
                <Row gap={8}>
                  <T w={700} s={15} urdu={o.urdu} lh={o.urdu ? 24 : 20}>{o.label}</T>
                  {o.sub ? <T s={13} c={C.slate}>{o.sub}</T> : null}
                </Row>
                <View style={{ width: 20, height: 20, borderRadius: 10, borderWidth: on ? 6 : 2, borderColor: on ? C.p : C.slate3 }} />
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
      <View style={{ position: 'absolute', bottom: 34, left: 20, right: 20 }}>
        <Btn testID="setup-continue" title="Continue" onPress={() => router.replace('/home')} disabled={prefs.subjects.length === 0} />
      </View>
    </Screen>
  );
}
