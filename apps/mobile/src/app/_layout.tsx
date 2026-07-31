import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, View } from 'react-native';

import { AuthProvider, useAuth } from '@/features/auth/auth-context';
import { OnboardingProvider } from '@/features/onboarding/onboarding-context';
import { FitnessDataProvider } from '@/features/data/fitness-data-context';

export default function RootLayout() {
  return (
    <AuthProvider>
      <AuthenticatedProviders />
    </AuthProvider>
  );
}

function AuthenticatedProviders() {
  const { user } = useAuth();
  if (!user) return <><RootNavigator /><StatusBar style="dark" /></>;
  return <OnboardingProvider key={user.id}>
    <FitnessDataProvider>
      <RootNavigator />
      <StatusBar style="dark" />
    </FitnessDataProvider>
  </OnboardingProvider>;
}

function RootNavigator() {
  const { user, isLoading } = useAuth();
  if (isLoading) return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><ActivityIndicator size="large" /></View>;
  return <Stack screenOptions={{ headerShown: false }}>
    <Stack.Protected guard={!user}>
      <Stack.Screen name="sign-in" />
      <Stack.Screen name="forgot-password" />
      <Stack.Screen name="verify-email" />
    </Stack.Protected>
    <Stack.Protected guard={Boolean(user)}>
      <Stack.Screen name="index" />
      <Stack.Screen name="(app)" />
      <Stack.Screen name="exercise-request" />
      <Stack.Screen name="barcode-scanner" />
    </Stack.Protected>
  </Stack>;
}
