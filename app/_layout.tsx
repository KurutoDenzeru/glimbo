import FontAwesome6 from '@expo/vector-icons/FontAwesome6';
import { Ionicons } from '@expo/vector-icons';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useFonts } from 'expo-font';
import * as Notifications from 'expo-notifications';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { ActivityIndicator, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { OnboardingScreen } from '@/components/screens/OnboardingScreen';
import { WebShell } from '@/components/WebShell';
import { AppProvider, useApp } from '@/lib/app-context';
import { darkColors, lightColors, radius, spacing } from '@/lib/theme';

SplashScreen.preventAutoHideAsync().catch(() => {});
SplashScreen.setOptions({ duration: 400, fade: true });

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

function LockScreen() {
  const { scheme, unlock } = useApp();
  const colors = scheme === 'dark' ? darkColors : lightColors;
  return (
    <View style={[styles.center, { backgroundColor: colors.background }]}>
      <Text style={[styles.lockTitle, { color: colors.ink }]}>Glimbo</Text>
      <Text style={[styles.lockBody, { color: colors.muted }]}>
        Unlock to see your subscriptions.
      </Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Unlock"
        onPress={unlock}
        style={[styles.unlockButton, { backgroundColor: colors.accent }]}
      >
        <Text style={[styles.unlockLabel, { color: colors.onAccent }]}>Unlock</Text>
      </Pressable>
    </View>
  );
}

function RootNavigator() {
  const { ready, error, scheme, locked, onboardingVisible } = useApp();
  const colors = scheme === 'dark' ? darkColors : lightColors;

  useEffect(() => {
    if (ready || error) SplashScreen.hideAsync().catch(() => {});
  }, [ready, error]);

  if (error) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <Text style={[styles.lockTitle, { color: colors.ink }]}>Could not open Glimbo</Text>
        <Text style={[styles.lockBody, { color: colors.muted }]}>{error}</Text>
      </View>
    );
  }

  if (!ready) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator color={colors.accent} />
      </View>
    );
  }

  const statusBar = (
    <StatusBar key={scheme} style={scheme === 'dark' ? 'light' : 'dark'} />
  );

  if (onboardingVisible) {
    return (
      <>
        {statusBar}
        <OnboardingScreen />
      </>
    );
  }

  if (locked) {
    return (
      <>
        {statusBar}
        <LockScreen />
      </>
    );
  }

  const stack = (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colors.background },
        headerShadowVisible: false,
        headerTintColor: colors.accent,
        headerTitleStyle: { fontWeight: '600', color: colors.ink },
        headerBackButtonDisplayMode: 'minimal',
        contentStyle: { backgroundColor: colors.background },
        headerShown: Platform.OS !== 'web',
        statusBarStyle: scheme === 'dark' ? 'light' : 'dark',
      }}
    >
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen
        name="settings"
        options={{
          title: 'Settings',
          presentation: 'formSheet',
          headerShown: false,
          sheetAllowedDetents: [1.0],
          sheetGrabberVisible: false,
          sheetCornerRadius: 28,
          sheetExpandsWhenScrolledToEdge: false,
        }}
      />
      <Stack.Screen
        name="subscription/new"
        options={{
          title: 'Add subscription',
          presentation: 'formSheet',
          headerShown: false,
          sheetAllowedDetents: [1.0],
          sheetGrabberVisible: false,
          sheetCornerRadius: 28,
          sheetExpandsWhenScrolledToEdge: false,
        }}
      />
      <Stack.Screen name="subscription/[id]/index" options={{ title: 'Subscription' }} />
      <Stack.Screen name="subscription/[id]/edit" options={{ title: 'Edit subscription' }} />
    </Stack>
  );

  return (
    <>
      {statusBar}
      {Platform.OS === 'web' ? <WebShell>{stack}</WebShell> : stack}
    </>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    ...Ionicons.font,
    ...MaterialCommunityIcons.font,
    ...FontAwesome6.font,
  });

  if (!fontsLoaded && !fontError) return null;

  return (
    <SafeAreaProvider>
      <AppProvider>
        <RootNavigator />
      </AppProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    gap: spacing.md,
  },
  lockTitle: { fontSize: 22, fontWeight: '700' },
  lockBody: { fontSize: 14, textAlign: 'center' },
  unlockButton: {
    paddingHorizontal: spacing.xl,
    paddingVertical: 12,
    borderRadius: radius.full,
    marginTop: spacing.sm,
  },
  unlockLabel: { fontSize: 15, fontWeight: '600' },
});
