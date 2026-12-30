import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Linking, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { BodyText, Card, Page } from '@/components/WebUI';
import { useApp } from '@/lib/app-context';
import { findLicense } from '@/lib/licenses.generated';
import { radius, spacing, type ThemeColors } from '@/lib/theme';
import { fontSizeScale } from '@/lib/validation';
import { useWebColors } from '@/lib/web-theme';

export function LicenseDetailScreen() {
  const router = useRouter();
  const colors = useWebColors();
  const { settings } = useApp();
  const { name } = useLocalSearchParams<{ name?: string }>();
  const entry = findLicense(name ? decodeURIComponent(name) : '');
  const styles = createStyles(colors, settings);

  if (!entry) {
    return (
      <Page
        title="License notice"
        onBack={Platform.OS === 'web' ? () => router.back() : undefined}
        showHeader={Platform.OS === 'web'}
      >
        <BodyText muted size={13}>
          That package is not in the license list.
        </BodyText>
      </Page>
    );
  }

  return (
    <Page
      title="License notice"
      onBack={Platform.OS === 'web' ? () => router.back() : undefined}
      showHeader={Platform.OS === 'web'}
    >
      <View style={styles.content}>
      <View style={{ gap: 4 }}>
        <Text style={styles.name}>{entry.name}</Text>
        <BodyText muted size={13}>
          {entry.version} · {entry.license}
        </BodyText>
        <Pressable
          accessibilityRole="link"
          accessibilityLabel="Project source"
          onPress={() => void Linking.openURL(entry.source)}
          style={({ pressed }) => [styles.source, pressed && { opacity: 0.65 }]}
        >
          <Text style={styles.sourceText}>Project source</Text>
          <Ionicons name="open-outline" size={15} color={colors.accent} />
        </Pressable>
      </View>
      <Card>
        <Text style={styles.licenseTitle}>{entry.license} License</Text>
        <Text style={styles.licenseText}>
          {entry.text || `This package is licensed under ${entry.license}. See the project source for the full license text.`}
        </Text>
      </Card>
      </View>
    </Page>
  );
}

function createStyles(
  colors: ThemeColors,
  settings: { fontSize: 'small' | 'medium' | 'large'; dyslexicFont: boolean },
) {
  const scale = fontSizeScale(settings.fontSize);
  const regular = settings.dyslexicFont ? 'OpenDyslexic-Regular' : undefined;
  return StyleSheet.create({
    content: {
      paddingHorizontal: spacing.md,
      paddingBottom: spacing.xl,
      gap: spacing.lg,
    },
    name: {
      color: colors.ink,
      fontSize: 22 * scale,
      fontWeight: '700',
      fontFamily: settings.dyslexicFont ? 'OpenDyslexic-Bold' : undefined,
    },
    source: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingTop: 4 },
    sourceText: { color: colors.accent, fontSize: 13 * scale, fontWeight: '600', fontFamily: regular },
    licenseTitle: {
      color: colors.ink,
      fontSize: 14 * scale,
      fontWeight: '700',
      fontFamily: settings.dyslexicFont ? 'OpenDyslexic-Bold' : undefined,
    },
    licenseText: {
      color: colors.ink,
      fontSize: 13 * scale,
      lineHeight: 20 * scale,
      fontFamily: 'Courier',
    },
  });
}
