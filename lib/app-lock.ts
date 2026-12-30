import * as LocalAuthentication from 'expo-local-authentication';
import { Platform } from 'react-native';

export interface AppLockSupport {
  available: boolean;
  label: string;
}

export async function getAppLockSupport(): Promise<AppLockSupport> {
  if (Platform.OS === 'web') {
    return { available: false, label: 'App lock works on iOS and Android.' };
  }
  const [hasHardware, enrolled, types] = await Promise.all([
    LocalAuthentication.hasHardwareAsync(),
    LocalAuthentication.isEnrolledAsync(),
    LocalAuthentication.supportedAuthenticationTypesAsync(),
  ]);
  if (!hasHardware || !enrolled) {
    return {
      available: false,
      label: hasHardware
        ? 'Set up a screen lock on this device first.'
        : 'This device has no biometric hardware.',
    };
  }
  const label = types.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)
    ? 'Face ID'
    : types.includes(LocalAuthentication.AuthenticationType.FINGERPRINT)
      ? 'Fingerprint'
      : 'Device passcode';
  return { available: true, label };
}

export async function authenticateAppLock(): Promise<boolean> {
  if (Platform.OS === 'web') return true;
  const [hasHardware, enrolled] = await Promise.all([
    LocalAuthentication.hasHardwareAsync(),
    LocalAuthentication.isEnrolledAsync(),
  ]);
  if (!hasHardware || !enrolled) return true;
  const result = await LocalAuthentication.authenticateAsync({
    promptMessage: 'Unlock Glimbo',
    fallbackLabel: 'Use passcode',
    disableDeviceFallback: false,
  });
  return result.success;
}
