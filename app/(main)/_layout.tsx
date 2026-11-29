import { Stack } from 'expo-router';
import { useAppTheme } from '../../hooks/useAppTheme';

export default function MainLayout() {
  const { colors } = useAppTheme();

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colors.background },
        headerShadowVisible: false,
        headerTitleStyle: { fontWeight: 'bold', color: colors.textPrimary },
        headerTintColor: colors.primary,
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen
        name="dashboard"
        options={{
          title: 'Minu Pakid',
        }}
      />
      <Stack.Screen
        name="settings"
        options={{
          title: 'Seaded ja profiil',
        }}
      />
      <Stack.Screen
        name="create-deck"
        options={{
          title: 'Uus pakk',
        }}
      />
      <Stack.Screen
        name="import"
        options={{
          title: 'Impordi pakk',
        }}
      />
      <Stack.Screen
        name="discover"
        options={{
          title: 'Avasta pakke',
        }}
      />
      <Stack.Screen
        name="deck/[id]"
        options={{
          title: 'Paki Detailid',
          presentation: 'card',
        }}
      />
      <Stack.Screen
        name="learn/[id]"
        options={{
          title: 'Õppimine',
          headerShown: false,
        }}
      />
    </Stack>
  );
}
