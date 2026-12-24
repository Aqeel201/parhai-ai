// Friendly screen shown when a screen crashes (instead of a white screen / app close).
import { Component, ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { CRASH_TEXT, CRASH_TITLE, crashDetail } from '@/logic/crash';

const GREEN = '#0B8A57';

export function CrashScreen({ error, retry }: { error?: unknown; retry?: () => void }) {
  const home = () => { try { router.replace('/home'); } catch { retry?.(); } };
  return (
    <View testID="crash-screen" style={{ flex: 1, backgroundColor: '#F4F8F6', alignItems: 'center', justifyContent: 'center', padding: 28 }}>
      <View style={{ width: 72, height: 72, borderRadius: 24, backgroundColor: '#E6F4EE', alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ fontSize: 34 }}>📚</Text>
      </View>
      <Text style={{ marginTop: 18, fontSize: 21, fontWeight: '800', color: '#0F2A22', textAlign: 'center' }}>{CRASH_TITLE}</Text>
      <Text style={{ marginTop: 8, fontSize: 15, lineHeight: 22, color: '#51665E', textAlign: 'center' }}>{CRASH_TEXT}</Text>
      <Pressable testID="crash-retry" onPress={retry} style={{ marginTop: 22, alignSelf: 'stretch', height: 52, borderRadius: 16, backgroundColor: GREEN, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ color: '#fff', fontSize: 16, fontWeight: '700' }}>Try again</Text>
      </Pressable>
      <Pressable testID="crash-home" onPress={home} style={{ marginTop: 10, alignSelf: 'stretch', height: 52, borderRadius: 16, backgroundColor: '#E6F4EE', alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ color: GREEN, fontSize: 16, fontWeight: '700' }}>Go to Home</Text>
      </Pressable>
      {crashDetail(error) ? <Text style={{ marginTop: 18, fontSize: 11, color: '#8DA29A', textAlign: 'center' }}>Error: {crashDetail(error)}</Text> : null}
    </View>
  );
}

/** Catches crashes anywhere below it (also in the root layout, which expo-router's ErrorBoundary cannot). */
export class AppErrorBoundary extends Component<{ children: ReactNode }, { error: unknown }> {
  state = { error: null as unknown };
  static getDerivedStateFromError(error: unknown) { return { error }; }
  componentDidCatch(error: unknown) { console.error('[crash]', crashDetail(error)); }
  render() {
    if (this.state.error) return <CrashScreen error={this.state.error} retry={() => this.setState({ error: null })} />;
    return this.props.children;
  }
}
