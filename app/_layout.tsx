import FontAwesome6 from '@expo/vector-icons/FontAwesome6';
import { Ionicons } from '@expo/vector-icons';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { isRunningInExpoGo } from 'expo';
import * as Font from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import * as SystemUI from 'expo-system-ui';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppLogo } from '@/components/AppLogo';
import { FoldableHinge } from '@/components/FoldableHinge';
import { OnboardingScreen } from '@/components/screens/OnboardingScreen';
import { WebShell } from '@/components/WebShell';
import { AppProvider, useApp } from '@/lib/app-context';
import { colorsFor, radius, spacing } from '@/lib/theme';
import { fontSizeScale } from '@/lib/validation';

SplashScreen.preventAutoHideAsync().catch(() => {});
SplashScreen.setOptions({ duration: 400, fade: true });

const APP_FONTS = {
  ...Ionicons.font,
  ...MaterialCommunityIcons.font,
  'FontAwesome6Free-Regular': FontAwesome6.font['FontAwesome6Free-Regular'],
  'FontAwesome6Free-Solid': FontAwesome6.font['FontAwesome6Free-Solid'],
  'FontAwesome6Brands-Regular': FontAwesome6.font['FontAwesome6Brands-Regular'],
  'OpenDyslexic-Regular': require('../assets/fonts/OpenDyslexic-Regular.otf'),
  'OpenDyslexic-Bold': require('../assets/fonts/OpenDyslexic-Bold.otf'),
};

let appFontsPromise: Promise<void> | null = null;

function loadAppFonts(): Promise<void> {
  appFontsPromise ??= Font.loadAsync(APP_FONTS);
  return appFontsPromise;
}

function LockScreen() {
  const { scheme, settings, unlock } = useApp();
  const colors = colorsFor(scheme, settings.highContrast);
  return (
    <View style={[styles.center, { backgroundColor: colors.background }]}>
      <AppLogo size={72} />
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
  const { ready, error, scheme, settings, locked, onboardingVisible } = useApp();
  const colors = colorsFor(scheme, settings.highContrast);
  const expoGo = isRunningInExpoGo();

  useEffect(() => {
    if (ready || error) SplashScreen.hideAsync().catch(() => {});
  }, [ready, error]);

  useEffect(() => {
    if (Platform.OS === 'web') return;
    SystemUI.setBackgroundColorAsync(colors.background).catch(() => {});
  }, [colors.background]);

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return undefined;
    const scale = fontSizeScale(settings.fontSize);
    document.body.style.setProperty('zoom', scale === 1 ? '' : String(scale));
    const styleId = 'glimbo-dyslexic-font';
    let style = document.getElementById(styleId) as HTMLStyleElement | null;
    if (settings.dyslexicFont) {
      if (!style) {
        style = document.createElement('style');
        style.id = styleId;
        document.head.appendChild(style);
      }
      style.textContent =
        '[dir="auto"]:not([style*="font-family"]), input, textarea { font-family: "OpenDyslexic-Regular", "OpenDyslexic", "Comic Sans MS", sans-serif !important; }';
    } else if (style) {
      style.remove();
    }
    return () => {
      document.body.style.setProperty('zoom', '');
    };
  }, [settings.fontSize, settings.dyslexicFont]);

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
    <StatusBar key={scheme} style={scheme === 'dark' ? 'light' : 'dark'} animated />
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
        ...(expoGo ? {} : { statusBarStyle: scheme === 'dark' ? 'light' : 'dark' }),
      }}
    >
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="settings/index" options={{ title: 'Settings', headerShown: false }} />
      <Stack.Screen
        name="settings/[section]"
        options={{
          title: 'Settings',
          headerShown: false,
          animation: 'slide_from_right',
        }}
      />
      <Stack.Screen
        name="subscription/new"
        options={{
          title: 'Add subscription',
          headerShown: false,
          presentation: 'transparentModal',
          animation: 'fade',
          contentStyle: { backgroundColor: 'transparent' },
        }}
      />
      <Stack.Screen
        name="subscription/[id]/index"
        options={{
          title: 'Subscription',
          headerShown: false,
          presentation: 'transparentModal',
          animation: 'fade',
          contentStyle: { backgroundColor: 'transparent' },
        }}
      />
      <Stack.Screen
        name="subscription/[id]/edit"
        options={{
          title: 'Edit subscription',
          headerShown: false,
          presentation: 'transparentModal',
          animation: 'fade',
          contentStyle: { backgroundColor: 'transparent' },
        }}
      />
      <Stack.Screen
        name="licenses/index"
        options={{
          title: 'Open source licenses',
          headerShown: Platform.OS !== 'web',
          animation: 'slide_from_right',
        }}
      />
      <Stack.Screen
        name="licenses/[name]"
        options={{
          title: 'License notice',
          headerShown: Platform.OS !== 'web',
          animation: 'slide_from_right',
        }}
      />
      <Stack.Screen
        name="month-summary"
        options={{ title: 'Month summary', headerShown: false }}
      />
      <Stack.Screen
        name="day/[date]"
        options={{ title: 'Day renewals', headerShown: false }}
      />
      <Stack.Screen
        name="privacy"
        options={{
          title: 'Privacy policy',
          headerShown: Platform.OS !== 'web',
          animation: 'slide_from_right',
        }}
      />
      <Stack.Screen
        name="trash"
        options={{
          title: 'Trash',
          headerShown: false,
          animation: 'slide_from_right',
        }}
      />
    </Stack>
  );

  return (
    <View style={{ flex: 1 }}>
      {statusBar}
      {Platform.OS === 'web' ? <WebShell>{stack}</WebShell> : stack}
      <FoldableHinge />
    </View>
  );
}

export default function RootLayout() {
  const [fontsLoaded, setFontsLoaded] = useState(false);
  const [fontError, setFontError] = useState<Error | null>(null);

  useEffect(() => {
    let active = true;
    loadAppFonts()
      .then(() => {
        if (active) setFontsLoaded(true);
      })
      .catch((cause: unknown) => {
        if (active) {
          setFontError(cause instanceof Error ? cause : new Error('Could not load fonts.'));
        }
      });
    return () => {
      active = false;
    };
  }, []);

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
