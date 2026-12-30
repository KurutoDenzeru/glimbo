import { Ionicons } from '@expo/vector-icons';
import { useRouter, type Href } from 'expo-router';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { BodyText, Page } from '@/components/WebUI';
import { LICENSES } from '@/lib/licenses.generated';
import { useApp } from '@/lib/app-context';
import { radius, spacing, type ThemeColors } from '@/lib/theme';
import { fontSizeScale } from '@/lib/validation';
import { useWebColors } from '@/lib/web-theme';

export function LicensesScreen() {
  const router = useRouter();
  const colors = useWebColors();
  const { settings } = useApp();
  const [query, setQuery] = useState('');
  const styles = createStyles(colors, settings);
  const needle = query.trim().toLowerCase();
  const entries = needle
    ? LICENSES.filter(
        (entry) =>
          entry.name.toLowerCase().includes(needle) ||
          entry.license.toLowerCase().includes(needle),
      )
    : LICENSES;

  return (
    <Page
      title="Open source licenses"
      onBack={Platform.OS === 'web' ? () => router.back() : undefined}
      showHeader={Platform.OS === 'web'}
    >
      <View style={styles.content}>
        <View style={styles.searchWrap}>
        <Ionicons name="search" size={18} color={colors.muted} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search packages"
          placeholderTextColor={colors.muted}
          accessibilityLabel="Search packages"
          style={styles.searchInput}
        />
      </View>
      <View style={styles.list}>
        {entries.map((entry, index) => (
          <Pressable
            key={entry.name}
            accessibilityRole="button"
            accessibilityLabel={`${entry.name} license`}
            onPress={() => router.push(`/licenses/${encodeURIComponent(entry.name)}` as Href)}
            style={({ pressed }) => [
              styles.row,
              index < entries.length - 1 && styles.rowBorder,
              pressed && styles.pressed,
            ]}
          >
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={styles.name}>{entry.name}</Text>
              <BodyText muted size={12}>
                {entry.version} · {entry.license}
              </BodyText>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.muted} />
          </Pressable>
        ))}
        {entries.length === 0 ? (
          <BodyText muted size={13}>
            No packages match that search.
          </BodyText>
        ) : null}
        </View>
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
    searchWrap: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      borderWidth: 1,
      borderColor: colors.hairline,
      backgroundColor: colors.surface,
      borderRadius: radius.full,
      paddingHorizontal: spacing.md,
      paddingVertical: 10,
    },
    searchInput: {
      flex: 1,
      color: colors.ink,
      fontSize: 14 * scale,
      fontFamily: regular,
      paddingVertical: 0,
    },
    list: {
      borderWidth: 1,
      borderColor: colors.hairline,
      borderRadius: radius.lg,
      backgroundColor: colors.surface,
      overflow: 'hidden',
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
      paddingHorizontal: spacing.md,
      paddingVertical: 14,
    },
    rowBorder: { borderBottomWidth: 1, borderBottomColor: colors.hairline },
    name: {
      color: colors.ink,
      fontSize: 15 * scale,
      fontWeight: '600',
      fontFamily: settings.dyslexicFont ? 'OpenDyslexic-Bold' : undefined,
    },
    pressed: { opacity: 0.65 },
  });
}
