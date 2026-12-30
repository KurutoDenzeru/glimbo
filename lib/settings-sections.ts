export const SETTINGS_SECTIONS = [
  {
    id: 'appearance',
    title: 'Appearance & accessibility',
    subtitle: 'Theme, typography, and motion',
    group: 'General',
  },
  {
    id: 'security',
    title: 'Privacy & security',
    subtitle: 'App lock and protection',
    group: 'General',
  },
  {
    id: 'preferences',
    title: 'Preferences',
    subtitle: 'Currency, reminders, and calendar',
    group: 'General',
  },
  {
    id: 'data',
    title: 'Data',
    subtitle: 'Trash, backups, import, and reset',
    group: 'Data & about',
  },
  {
    id: 'about',
    title: 'About',
    subtitle: 'Glimbo and links',
    group: 'Data & about',
  },
] as const;

export type SettingsSectionId = (typeof SETTINGS_SECTIONS)[number]['id'];

export function isSettingsSection(value: string | undefined): value is SettingsSectionId {
  return SETTINGS_SECTIONS.some((section) => section.id === value);
}

export function settingsSection(id: SettingsSectionId) {
  return SETTINGS_SECTIONS.find((section) => section.id === id) ?? SETTINGS_SECTIONS[0];
}

export const SETTINGS_GROUPS = Array.from(
  new Set(SETTINGS_SECTIONS.map((section) => section.group)),
);

export function settingsGroupSections(group: string) {
  return SETTINGS_SECTIONS.filter((section) => section.group === group);
}
