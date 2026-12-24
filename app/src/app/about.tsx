// About Parhai AI: version, website, privacy and what is stored on the phone.
import { Linking, ScrollView, View } from 'react-native';
import { router } from 'expo-router';
import Constants from 'expo-constants';
import { Screen } from '@/components/Screen';
import { T } from '@/components/T';
import { Icon } from '@/components/Icon';
import { Card, IconBtn, Logo, Row, Cap } from '@/components/ui';
import { C } from '@/theme';
import { isMockMode } from '@/api/client';
import { totalCounts } from '@/data/bank';
import { appVersion, WEBSITE } from '@/utils';


export default function About() {
  const counts = totalCounts();
  const code = Constants.expoConfig?.android?.versionCode;
  const open = (url: string) => Linking.openURL(url).catch(() => {});
  return (
    <Screen>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 6, paddingBottom: 12 }}>
        <IconBtn name="back" onPress={() => (router.canGoBack() ? router.back() : router.replace('/profile'))} testID="about-back" />
        <T w={700} s={17}>About</T>
        <View style={{ width: 42 }} />
      </View>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 }}>
        <View style={{ alignItems: 'center', paddingVertical: 10 }}>
          <Logo size={84} />
          <T w={800} s={24} style={{ marginTop: 12 }}>Parhai AI</T>
          <T w={600} s={14} c={C.slate}>Har sawal, asaan jawab</T>
          <T urdu s={15} c={C.slate} center>پڑھائی، اب آسان</T>
          <T testID="about-version" w={700} s={13} c={C.p} style={{ marginTop: 8 }}>Version {appVersion()}{code ? ` (build ${code})` : ''}</T>
        </View>
        <Cap style={{ marginTop: 14, marginBottom: 8, marginLeft: 4 }}>Links</Cap>
        <Card style={{ padding: 0, borderRadius: 18, overflow: 'hidden' }}>
          <LinkRow icon="globe" label="Website" sub="aqeel201.github.io/parhai-ai-website" onPress={() => open(WEBSITE)} testID="about-website" />
          <LinkRow icon="shield" label="Privacy policy" sub="How your data is used" onPress={() => open(WEBSITE + 'privacy/')} />
          <LinkRow icon="book" label="Terms of use" sub="18+ only, Pakistan" onPress={() => open(WEBSITE + 'terms/')} />
          <LinkRow icon="mail" label="Contact" sub="aqeelah633@gmail.com" onPress={() => open('mailto:aqeelah633@gmail.com?subject=Parhai%20AI%20feedback')} last />
        </Card>
        <Cap style={{ marginTop: 16, marginBottom: 8, marginLeft: 4 }}>This version</Cap>
        <Card style={{ borderRadius: 18, gap: 8 }}>
          <Line text={`${counts.mcqs} practice MCQs, ${counts.decks} flashcard decks (${counts.cards} cards), ${counts.solutions} worked examples — all offline.`} />
          <Line text="Your profile, history, streak, scores and flashcard progress are stored only on this phone." />
          <Line text={isMockMode() ? 'AI answers are in offline demo mode: you get the closest worked example, not a live AI answer.' : 'AI answers are live: Cloudflare Workers AI via the Parhai AI server. Offline, you get a saved worked example. AI can make mistakes, so check important answers.'} />
          <Line text="For students aged 18 and over. AI can make mistakes; check important answers with your book or teacher." />
        </Card>
        <T s={11} c={C.slate3} center style={{ marginTop: 18 }}>Made in Skardu, Gilgit-Baltistan 🇵🇰</T>
      </ScrollView>
    </Screen>
  );
}
function LinkRow({ icon, label, sub, onPress, last, testID }: { icon: 'globe' | 'shield' | 'book' | 'mail'; label: string; sub: string; onPress: () => void; last?: boolean; testID?: string }) {
  return (
    <Card onPress={onPress} style={{ borderRadius: 0, padding: 0, boxShadow: 'none' } as any}>
      <View testID={testID} style={{ minHeight: 56, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 12, borderBottomWidth: last ? 0 : 1, borderBottomColor: C.line }}>
        <View style={{ width: 34, height: 34, borderRadius: 10, backgroundColor: C.p50, alignItems: 'center', justifyContent: 'center' }}><Icon name={icon} size={18} color={C.p} /></View>
        <View style={{ flex: 1 }}><T w={600} s={15}>{label}</T><T s={12} c={C.slate}>{sub}</T></View>
        <Icon name="link" size={16} color={C.slate3} />
      </View>
    </Card>
  );
}
const Line = ({ text }: { text: string }) => (
  <Row gap={8} style={{ alignItems: 'flex-start' }}><Icon name="check" size={16} sw={3} color={C.mint} /><T s={13} c={C.ink7} style={{ flex: 1 }}>{text}</T></Row>
);
