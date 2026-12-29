import * as LocalAuthentication from 'expo-local-authentication';
import { Platform } from 'react-native';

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
