import { Ionicons } from '@expo/vector-icons';
import { useRouter, type Href } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { BodyText, Card, Page, SectionTitle } from '@/components/WebUI';
import {
  SETTINGS_GROUPS,
  settingsGroupSections,
  type SettingsSectionId,
} from '@/lib/settings-sections';
import { radius, spacing, type ThemeColors } from '@/lib/theme';
import { useWebColors } from '@/lib/web-theme';

const SECTION_ICONS: Record<SettingsSectionId, keyof typeof Ionicons.glyphMap> = {
  appearance: 'color-palette-outline',
  security: 'shield-checkmark-outline',
  preferences: 'options-outline',
  data: 'server-outline',
  about: 'information-circle-outline',
};

export function SettingsHomeScreen() {
  const router = useRouter();
  const colors = useWebColors();
  const styles = createStyles(colors);

  return (
    <Page
      title="Settings"
      subtitle="Choose a category"
      onBack={() => router.back()}
    >
      {SETTINGS_GROUPS.map((group) => (
        <Card key={group}>
          <SectionTitle>{group}</SectionTitle>
          <View style={styles.rows}>
            {settingsGroupSections(group).map((section) => (
              <Pressable
                key={section.id}
                accessibilityRole="button"
                accessibilityLabel={section.title}
                onPress={() => router.push(`/settings/${section.id}` as Href)}
                style={({ pressed }) => [styles.row, pressed && styles.pressed]}
              >
                <View style={[styles.iconWrap, { backgroundColor: colors.surfaceAlt }]}>
                  <Ionicons
                    name={SECTION_ICONS[section.id]}
                    size={18}
                    color={colors.ink}
                  />
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <BodyText weight="500">{section.title}</BodyText>
                  <BodyText muted size={12}>
                    {section.subtitle}
                  </BodyText>
                </View>
                <Ionicons name="chevron-forward" size={18} color={colors.muted} />
              </Pressable>
            ))}
          </View>
        </Card>
      ))}
    </Page>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    rows: { gap: 2 },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
      paddingVertical: 10,
      paddingHorizontal: 4,
      borderRadius: radius.md,
    },
    iconWrap: {
      width: 36,
      height: 36,
      borderRadius: 10,
      alignItems: 'center',
      justifyContent: 'center',
    },
    pressed: { opacity: 0.65 },
  });
}
