import * as ImagePicker from 'expo-image-picker';

export const CUSTOM_BRAND_COLORS = [
  '#0E7C66',
  '#2563EB',
  '#7C3AED',
  '#DB2777',
  '#DC2626',
  '#D97706',
  '#0D9488',
  '#475569',
] as const;

export async function pickBrandImage(): Promise<string | null> {
  try {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.25,
      base64: true,
    });
    if (result.canceled) return null;
    const asset = result.assets[0];
    if (!asset) return null;
    if (asset.base64) {
      return `data:${asset.mimeType ?? 'image/jpeg'};base64,${asset.base64}`;
    }
    return asset.uri;
  } catch {
    return null;
  }
}
