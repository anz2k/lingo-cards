import { useEffect, useState } from 'react';
import { Redirect } from 'expo-router';
import { View, Text, ActivityIndicator } from 'react-native';
import { useLingoStore } from '../store/useLingoStore';
import { useAppTheme } from '../hooks/useAppTheme';

export default function Index() {
  const [isHydrated, setIsHydrated] = useState(false);
  const profile = useLingoStore((state) => state.profile);
  const { colors } = useAppTheme();

  useEffect(() => {
    const unsubscribe = useLingoStore.persist.onFinishHydration(() => setIsHydrated(true));
    if (useLingoStore.persist.hasHydrated()) {
      setIsHydrated(true);
    }
    return unsubscribe;
  }, []);

  if (!isHydrated) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          backgroundColor: colors.background,
        }}
      >
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={{ marginTop: 20, color: colors.textSecondary }}>Loading LingoCards...</Text>
      </View>
    );
  }

  if (!profile) {
    return <Redirect href="/onboarding" />;
  }

  return <Redirect href="/(main)/dashboard" />;
}
