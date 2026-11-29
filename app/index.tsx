import { useEffect, useState } from 'react';
import { Redirect } from 'expo-router';
import { View, Text, ActivityIndicator } from 'react-native';
import { useLingoStore } from '../store/useLingoStore';

export default function Index() {
  const [isHydrated, setIsHydrated] = useState(false);
  const profile = useLingoStore((state) => state.profile);

  useEffect(() => {
    const unsubscribe = useLingoStore.persist.onFinishHydration(() => setIsHydrated(true));
    if (useLingoStore.persist.hasHydrated()) {
      setIsHydrated(true);
    }
    return unsubscribe;
  }, []);

  if (!isHydrated) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#0000ff" />
        <Text style={{ marginTop: 20 }}>Loading LingoCards...</Text>
      </View>
    );
  }

  if (!profile) {
    return <Redirect href="/onboarding" />;
  }

  return <Redirect href="/(main)/dashboard" />;
}
