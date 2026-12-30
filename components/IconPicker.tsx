import { Ionicons } from '@expo/vector-icons';
import { useEffect, useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { BrandIcon } from '@/components/BrandIcon';
import { useApp } from '@/lib/app-context';
import { BRANDS, searchBrands } from '@/lib/catalog';
import { tapHaptic } from '@/lib/haptics';
import { inferCategory } from '@/lib/merchant';
import { searchSimpleIcons, simpleIconSlug } from '@/lib/simple-icons';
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

const PAGE_SIZE = 120;

const CURATED_SLUGS = new Set(
  BRANDS.map((brand) => simpleIconSlug(brand.id)).filter((slug): slug is string => Boolean(slug)),
);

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
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const brands = useMemo(() => searchBrands(query), [query]);
  const simpleIcons = useMemo(
    () => searchSimpleIcons(query).filter((icon) => !CURATED_SLUGS.has(icon.slug)),
    [query],
  );
  const search = query.trim().toLowerCase();
  const brandOptions: IconOption[] = [
    ...brands.map((brand) => ({
      id: brand.id,
      label: brand.name,
      brandId: brand.id,
      category: brand.category,
      brandImage: null,
      brandColor: null,
    })),
    ...simpleIcons.map((icon) => ({
      id: `simple:${icon.slug}`,
      label: icon.title,
      brandId: `simple:${icon.slug}`,
      category: inferCategory(icon.title) ?? 'Other',
      brandImage: null,
      brandColor: null,
    })),
  ].sort((a, b) => a.label.localeCompare(b.label));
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
    ...brandOptions,
  ];
  const visibleOptions = options.slice(0, visibleCount);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [query]);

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
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Add custom icon"
          onPress={() => {
            tapHaptic();
            onSelect('custom');
          }}
          style={({ pressed }) => [styles.customButton, pressed && { opacity: 0.65 }]}
        >
          <Ionicons name="add" size={16} color={colors.accent} />
          <Text style={styles.customButtonLabel}>Add custom</Text>
        </Pressable>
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
      <FlatList
        style={{ flex: 1 }}
        data={visibleOptions}
        keyExtractor={(option) => option.id}
        numColumns={4}
        initialNumToRender={16}
        maxToRenderPerBatch={16}
        windowSize={5}
        contentContainerStyle={styles.pageContent}
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={<Text style={styles.empty}>No services match that search.</Text>}
        ListFooterComponent={
          options.length > visibleCount ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Show more icons"
              onPress={() =>
                setVisibleCount((count) => Math.min(options.length, count + PAGE_SIZE))
              }
              style={styles.showMore}
            >
              <Text style={styles.showMoreLabel}>Show more icons</Text>
            </Pressable>
          ) : undefined
        }
        renderItem={({ item: option }) => {
          const selected = value === option.id;
          return (
            <View style={styles.cell}>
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
                {option.id === 'auto' ? (
                  <View style={styles.autoTile}>
                    <Ionicons name="sparkles" size={20} color={colors.accent} />
                  </View>
                ) : (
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
                )}
                <Text
                  numberOfLines={2}
                  style={[styles.optionLabel, selected && styles.optionLabelSelected]}
                >
                  {option.label}
                </Text>
              </Pressable>
            </View>
          );
        }}
      />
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
      flex: 1,
      color: colors.ink,
      fontSize: 18 * scale,
      fontWeight: '700',
      fontFamily: bold,
    },
    customButton: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      paddingHorizontal: 10,
      paddingVertical: 7,
      borderRadius: radius.full,
      backgroundColor: colors.accentSoft,
    },
    customButtonLabel: {
      color: colors.accent,
      fontSize: 12 * scale,
      fontWeight: '600',
      fontFamily: bold,
    },
    autoTile: {
      width: 40,
      height: 40,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.accentSoft,
      borderWidth: 1,
      borderColor: colors.hairline,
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
    showMore: { alignItems: 'center', paddingVertical: 14 },
    showMoreLabel: {
      color: colors.accent,
      fontSize: 14 * scale,
      fontWeight: '600',
      fontFamily: bold,
    },
  });
}
