import { FieldGroup, ListItem } from '@expo/ui';
import { VStack } from '@expo/ui/swift-ui';
import { background, font, frame } from '@expo/ui/swift-ui/modifiers';
import { useRouter, type Href } from 'expo-router';
import { AppText as Text } from '@/components/native/AppText.ios';
import { IosHost, IosSheetHeader, useIosPalette } from '@/components/native/ios';
import { useResponsiveLayout } from '@/lib/responsive';
import {
  SETTINGS_GROUPS,
  settingsGroupSections,
  type SettingsSectionId,
} from '@/lib/settings-sections';

const SECTION_GLYPHS: Record<SettingsSectionId, string> = {
  appearance: '◐',
  security: '🔒',
  preferences: '⚙',
  data: '▤',
  about: 'ⓘ',
};

export function SettingsHomeScreen() {
  const router = useRouter();
  const palette = useIosPalette();
  const layout = useResponsiveLayout();
  const maxWidth = layout.isWide ? 760 : 9999;

  return (
    <IosHost>
      <VStack spacing={0} modifiers={[frame({ maxWidth })]}>
        <IosSheetHeader title="Settings" onClose={() => router.back()} />
        <VStack
          spacing={0}
          modifiers={[frame({ maxWidth }), background(palette.background)]}
        >
          <FieldGroup style={{ backgroundColor: palette.background }}>
            {SETTINGS_GROUPS.map((group) => (
              <FieldGroup.Section key={group} title={group}>
                {settingsGroupSections(group).map((section) => (
                  <ListItem
                    key={section.id}
                    onPress={() => router.push(`/settings/${section.id}` as Href)}
                    leading={SECTION_GLYPHS[section.id]}
                    trailing="›"
                    supportingText={
                      <Text modifiers={[font({ size: 12 })]}>
                        {section.subtitle}
                      </Text>
                    }
                  >
                    <Text modifiers={[font({ size: 16, weight: 'medium' })]}>
                      {section.title}
                    </Text>
                  </ListItem>
                ))}
              </FieldGroup.Section>
            ))}
          </FieldGroup>
        </VStack>
      </VStack>
    </IosHost>
  );
}
