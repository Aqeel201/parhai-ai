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
  ['Free AI tier', 'Answers come from a free AI service (Google Gemini free tier). On free tiers, the provider may use prompts to improve its models and people may review them. Do not share personal details in questions or chats.'],
  ['Your data', 'Your account (email, date of birth, study settings) and progress are stored to run the app. You can ask us to delete your account at any time.'],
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
