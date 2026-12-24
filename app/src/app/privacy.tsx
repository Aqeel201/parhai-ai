// Privacy & AI data
import { ScrollView, View } from 'react-native';
import { router } from 'expo-router';
import { Screen } from '@/components/Screen';
import { T } from '@/components/T';
import { Card, IconBtn } from '@/components/ui';
import { C } from '@/theme';

const POINTS = [
  ['18+ only', 'Parhai AI is for students aged 18 and over. We ask for your date of birth at sign-up and may ask again.'],
  ['What goes to the AI', 'Only your question text or the cropped photo of the question. We remove names, phone numbers, emails and CNIC numbers before sending.'],
  ['AI provider', 'Live answers come from Cloudflare Workers AI (open model Gemma 4, backup Mistral Small), run by our server on Cloudflare. Cloudflare says it does not keep your questions after answering and does not use them to train AI models. Still, do not share personal details in questions or chats.'],
  ['On your phone', 'Your history, bookmarks, streak and quiz scores are saved on this phone. If you are offline, you get a saved worked example instead of a live AI answer.'],
  ['Your data', 'Your account (email, date of birth, password stored only as a secure hash) and a daily count of AI questions are stored to run the app. You can ask us to delete your account at any time.'],
  ['Study groups', 'Groups only share your first name, XP and streak, never your questions or chats.'],
  ['Payments', 'This preview has no payments. Future subscriptions will use Google Play Billing.'],
];

export default function Privacy() {
  return (
    <Screen>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 6, paddingBottom: 12 }}>
        <IconBtn name="back" onPress={() => (router.canGoBack() ? router.back() : router.replace('/profile'))} />
        <T w={700} s={17}>Privacy & AI data</T>
        <View style={{ width: 42 }} />
      </View>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 30, gap: 10 }}>
        {POINTS.map(([h, b]) => (
          <Card key={h} style={{ borderRadius: 18 }}><T w={700}>{h}</T><T s={14} c={C.ink7} style={{ marginTop: 4 }}>{b}</T></Card>
        ))}
      </ScrollView>
    </Screen>
  );
}
