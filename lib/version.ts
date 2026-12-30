import Constants from 'expo-constants';

export function appVersion(): string {
  return Constants.nativeAppVersion ?? Constants.expoConfig?.version ?? '1.0.0';
}

export function appBuildVersion(): string | null {
  return (
    Constants.nativeBuildVersion ??
    Constants.expoConfig?.ios?.buildNumber ??
    Constants.expoConfig?.android?.versionCode?.toString() ??
    null
  );
}

export function appRuntimeVersion(): string | null {
  const runtime = Constants.expoConfig?.runtimeVersion;
  return typeof runtime === 'string' ? runtime : appVersion();
}

export function appManifestId(): string | null {
  return Constants.manifest2?.id ?? Constants.manifest?.id ?? 'embedded';
}
