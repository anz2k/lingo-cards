import { Stack } from 'expo-router';

export default function MainLayout() {
  return (
    <Stack screenOptions={{ 
      headerStyle: { backgroundColor: '#F5F7FA' },
      headerShadowVisible: false,
      headerTitleStyle: { fontWeight: 'bold', color: '#2D3748' },
      headerTintColor: '#4299E1'
    }}>
      <Stack.Screen 
        name="dashboard" 
        options={{ 
          title: 'Minu Pakid',
        }} 
      />
      <Stack.Screen 
        name="deck/[id]" 
        options={{ 
          title: 'Paki Detailid',
          presentation: 'card'
        }} 
      />
      <Stack.Screen 
        name="learn/[id]" 
        options={{ 
          title: 'Õppimine',
          headerShown: false // Hide header for immersive learning
        }} 
      />
    </Stack>
  );
}
