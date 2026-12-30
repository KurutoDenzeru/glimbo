import { FieldGroup, ListItem } from '@expo/ui';
import { Box, Column, Icon, IconButton, Row } from '@expo/ui/jetpack-compose';
import { fillMaxSize, fillMaxWidth, padding, weight } from '@expo/ui/jetpack-compose/modifiers';
import AnimationIcon from '@expo/material-symbols/animation.xml';
import ArrowBackIcon from '@expo/material-symbols/arrow_back.xml';
import CalendarMonthIcon from '@expo/material-symbols/calendar_month.xml';
import ChevronRightIcon from '@expo/material-symbols/chevron_right.xml';
import FolderIcon from '@expo/material-symbols/folder.xml';
import FormatSizeIcon from '@expo/material-symbols/format_size.xml';
import InfoIcon from '@expo/material-symbols/info.xml';
import LockIcon from '@expo/material-symbols/lock.xml';
import NotificationsIcon from '@expo/material-symbols/notifications.xml';
import PaletteIcon from '@expo/material-symbols/palette.xml';
import PaymentsIcon from '@expo/material-symbols/payments.xml';
import { useRouter, type Href } from 'expo-router';
import { AppText as Text } from '@/components/native/AppText.android';
import { AndroidHost, useAndroidPalette } from '@/components/native/android';
import { useResponsiveLayout } from '@/lib/responsive';
import {
  SETTINGS_GROUPS,
  settingsGroupSections,
  type SettingsSectionId,
} from '@/lib/settings-sections';

const SECTION_ICONS: Record<SettingsSectionId, number> = {
  appearance: PaletteIcon,
  security: LockIcon,
  preferences: PaymentsIcon,
  data: FolderIcon,
  about: InfoIcon,
};

export function SettingsHomeScreen() {
  const router = useRouter();
  const palette = useAndroidPalette();
  const layout = useResponsiveLayout();
  const side = Math.max(layout.gutter, (layout.width - layout.contentWidth) / 2);

  return (
    <AndroidHost forceTopInset>
      <Column modifiers={[fillMaxSize()]}>
        <Row
          verticalAlignment="center"
          horizontalArrangement={{ spacedBy: 12 }}
          modifiers={[fillMaxWidth(), padding(side, 12, side, 8)]}
        >
          <IconButton onClick={() => router.back()}>
            <Icon source={ArrowBackIcon} size={22} tint={palette.ink} contentDescription="Back" />
          </IconButton>
          <Column modifiers={[weight(1)]} verticalArrangement={{ spacedBy: 2 }}>
            <Text color={palette.ink} style={{ fontSize: 22, fontWeight: '700' }}>
              Settings
            </Text>
            <Text color={palette.muted} style={{ fontSize: 12 }}>
              Choose a category
            </Text>
          </Column>
        </Row>
        <Box modifiers={[weight(1), fillMaxWidth(), padding(side, 0, side, 0)]}>
          <FieldGroup style={{ backgroundColor: palette.background }}>
            {SETTINGS_GROUPS.map((group) => (
              <FieldGroup.Section key={group}>
                <FieldGroup.SectionHeader>
                  <Text color={palette.muted} style={{ fontSize: 12, fontWeight: '600' }}>
                    {group.toUpperCase()}
                  </Text>
                </FieldGroup.SectionHeader>
                {settingsGroupSections(group).map((section) => (
                  <ListItem
                    key={section.id}
                    onPress={() => router.push(`/settings/${section.id}` as Href)}
                    leading={
                      <Icon
                        source={SECTION_ICONS[section.id]}
                        size={22}
                        tint={palette.ink}
                        contentDescription=""
                      />
                    }
                    trailing={
                      <Icon
                        source={ChevronRightIcon}
                        size={20}
                        tint={palette.muted}
                        contentDescription=""
                      />
                    }
                    supportingText={
                      <Text color={palette.muted} style={{ fontSize: 12 }}>
                        {section.subtitle}
                      </Text>
                    }
                  >
                    <Text color={palette.ink} style={{ fontSize: 15, fontWeight: '600' }}>
                      {section.title}
                    </Text>
                  </ListItem>
                ))}
              </FieldGroup.Section>
            ))}
          </FieldGroup>
        </Box>
      </Column>
    </AndroidHost>
  );
}
