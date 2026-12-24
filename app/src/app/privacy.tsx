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
  ['On your phone + backup', 'Your history, bookmarks, streak, XP, quiz scores and flashcard progress are saved on this phone. When you are signed in, they are also backed up to your account on our Cloudflare server, so you can restore them on a new phone. Changes made offline are uploaded when you are back online. If you are offline, you get a saved worked example instead of a live AI answer.'],
  ['Your data', 'Your account (email, date of birth, password stored only as a secure hash) and a daily count of AI questions are stored to run the app. You can delete your account and all its data any time in Profile → Delete account, or on our website (aqeel201.github.io/parhai-ai-website/delete-account).'],
  ['Study groups', 'Group members only see your first name with last initial and your XP for the week. Never your email, phone, questions or chats. Up to 30 members per group.'],
  ['Answer feedback', 'Thumbs up/down and "report wrong answer" save only the answer, its topic and model, with personal details removed. Not your name, email or account.'],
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
