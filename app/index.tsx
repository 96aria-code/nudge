import { useEffect } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useApp } from '../context/AppContext';
import { Colors } from '../constants/Colors';

export default function Root() {
  const { onboardingComplete, loaded } = useApp();
  const router = useRouter();

  useEffect(() => {
    if (!loaded) return;
    if (onboardingComplete) {
      router.replace('/(tabs)');
    } else {
      router.replace('/onboarding');
    }
  }, [loaded, onboardingComplete]);

  return (
    <View style={{ flex: 1, backgroundColor: Colors.bg.canvas, alignItems: 'center', justifyContent: 'center' }}>
      <ActivityIndicator color={Colors.brand.coral} size="large" />
    </View>
  );
}
