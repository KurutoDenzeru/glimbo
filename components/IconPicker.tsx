import { Ionicons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { BrandIcon } from '@/components/BrandIcon';
import { useApp } from '@/lib/app-context';
import { searchBrands } from '@/lib/catalog';
import { tapHaptic } from '@/lib/haptics';
import type { AppSettings } from '@/lib/settings';
import { fontSizeScale } from '@/lib/validation';
import { radius, spacing, type ThemeColors } from '@/lib/theme';
import { useWebColors } from '@/lib/web-theme';

export interface IconPickerValueProps {
  value: string;
  name: string;
  category: string;
  brandImage: string | null;
  brandColor: string | null;
}

interface IconOption {
  id: string;
  label: string;
  brandId: string | null;
  category: string;
  brandImage: string | null;
  brandColor: string | null;
}

export function IconPickerPage({
  value,
  name,
  category,
  brandImage,
  brandColor,
  onSelect,
  onClose,
}: IconPickerValueProps & { onSelect: (value: string) => void; onClose: () => void }) {
  const colors = useWebColors();
  const { settings } = useApp();
  const styles = createStyles(colors, settings);
  const [query, setQuery] = useState('');
  const brands = useMemo(() => searchBrands(query), [query]);
  const search = query.trim().toLowerCase();
  const options: IconOption[] = [
    ...(!search || 'automatic'.includes(search)
      ? [
          {
            id: 'auto',
            label: 'Automatic',
            brandId: null,
            category,
            brandImage: null,
            brandColor: null,
          },
        ]
      : []),
    ...(!search || 'custom'.includes(search)
      ? [
          {
            id: 'custom',
            label: 'Custom',
            brandId: 'custom',
            category,
            brandImage,
            brandColor,
          },
        ]
      : []),
    ...brands.map((brand) => ({
      id: brand.id,
      label: brand.name,
      brandId: brand.id,
      category: brand.category,
      brandImage: null,
      brandColor: null,
    })),
  ];

  return (
    <View style={styles.page}>
      <View style={styles.pageHeader}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back"
          hitSlop={10}
          onPress={onClose}
          style={styles.backButton}
        >
          <Ionicons name="chevron-back" size={22} color={colors.ink} />
        </Pressable>
        <Text style={styles.pageTitle}>Choose an icon</Text>
      </View>
      <View style={styles.pageSearch}>
        <View style={styles.searchBox}>
          <Ionicons name="search" size={16} color={colors.muted} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search services"
            placeholderTextColor={colors.muted}
            accessibilityLabel="Search services"
            autoCapitalize="none"
            autoCorrect={false}
            style={styles.searchInput}
          />
        </View>
      </View>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={styles.pageContent}
        keyboardShouldPersistTaps="handled"
      >
        {options.length === 0 ? (
          <Text style={styles.empty}>No services match that search.</Text>
        ) : (
          <View style={styles.grid}>
            {options.map((option) => {
              const selected = value === option.id;
              return (
                <View key={option.id} style={styles.cell}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Select ${option.label} icon`}
                    accessibilityState={{ selected }}
                    onPress={() => {
                      tapHaptic();
                      onSelect(option.id);
                    }}
                    style={({ pressed }) => [
                      styles.option,
                      selected && styles.optionSelected,
                      pressed && { opacity: 0.65 },
                    ]}
                  >
                    <BrandIcon
                      name={
                        option.brandId && option.brandId !== 'custom'
                          ? option.label
                          : name || 'New'
                      }
                      brandId={option.brandId}
                      brandImage={option.brandImage}
                      brandColor={option.brandColor}
                      category={option.category}
                      size={40}
                    />
                    <Text
                      numberOfLines={2}
                      style={[styles.optionLabel, selected && styles.optionLabelSelected]}
                    >
                      {option.label}
                    </Text>
                  </Pressable>
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

function createStyles(colors: ThemeColors, settings: Pick<AppSettings, 'fontSize' | 'dyslexicFont'>) {
  const scale = fontSizeScale(settings.fontSize);
  const regular = settings.dyslexicFont ? 'OpenDyslexic-Regular' : undefined;
  const bold = settings.dyslexicFont ? 'OpenDyslexic-Bold' : undefined;
  return StyleSheet.create({
    page: { flex: 1 },
    pageHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.md,
      paddingBottom: spacing.sm,
    },
    backButton: {
      width: 38,
      height: 38,
      borderRadius: 19,
      borderWidth: 1,
      borderColor: colors.hairline,
      alignItems: 'center',
      justifyContent: 'center',
    },
    pageTitle: {
      color: colors.ink,
      fontSize: 18 * scale,
      fontWeight: '700',
      fontFamily: bold,
    },
    pageSearch: { paddingHorizontal: spacing.lg, paddingBottom: spacing.sm },
    pageContent: { paddingHorizontal: spacing.lg, paddingBottom: 40 },
    searchBox: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      backgroundColor: colors.surfaceAlt,
      borderRadius: radius.sm,
      borderWidth: 1,
      borderColor: colors.hairline,
      paddingHorizontal: 10,
      paddingVertical: 8,
    },
    searchInput: {
      flex: 1,
      minWidth: 0,
      color: colors.ink,
      fontSize: 14 * scale,
      fontFamily: regular,
      paddingVertical: 0,
    },
    empty: {
      color: colors.muted,
      fontSize: 12 * scale,
      fontFamily: regular,
      textAlign: 'center',
      paddingVertical: spacing.md,
    },
    grid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -4 },
    cell: { width: '25%', paddingHorizontal: 4, paddingVertical: 4 },
    option: {
      alignItems: 'center',
      gap: 6,
      paddingHorizontal: 4,
      paddingVertical: 8,
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: colors.hairline,
      backgroundColor: colors.surface,
    },
    optionSelected: {
      borderWidth: 2,
      borderColor: colors.accent,
      backgroundColor: colors.accentSoft,
    },
    optionLabel: {
      color: colors.muted,
      fontSize: 10 * scale,
      lineHeight: 12 * scale,
      fontFamily: regular,
      textAlign: 'center',
    },
    optionLabelSelected: { color: colors.ink, fontWeight: '600', fontFamily: bold },
  });
}
