import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { BrandIcon } from '@/components/BrandIcon';
import { BodyText, Button, Card, Chip, Field, Input, Page, SectionTitle } from '@/components/WebUI';
import { useApp } from '@/lib/app-context';
import { CUSTOM_BRAND_COLORS, pickBrandImage } from '@/lib/brand-image';
import { brandsForCategory, findBrandById, findBrandByName, normalizeCategory } from '@/lib/catalog';
import { BILLING_CYCLES, CYCLE_LABELS, todayISO, type BillingCycle } from '@/lib/billing';
import { saveHaptic, tapHaptic } from '@/lib/haptics';
import { CURRENCIES, centsToInput, parseAmountToCents } from '@/lib/money';
import { CATEGORIES, REMINDER_MODE_LABELS, type SubscriptionInput } from '@/lib/validation';
import { useWebColors } from '@/lib/web-theme';
import { spacing, type ThemeColors } from '@/lib/theme';
import { REMINDER_MODE_VALUES } from '@/db/schema';

export function SubscriptionFormScreen() {
  const router = useRouter();
  const colors = useWebColors();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { subscriptions, settings, saveSubscription } = useApp();
  const existing = id ? subscriptions.find((row) => row.id === Number(id)) : undefined;
  const isEdit = Boolean(existing);
  const styles = createStyles(colors);

  const initialBrand = existing
    ? existing.brandId ?? findBrandByName(existing.name)?.id ?? null
    : null;
  const [name, setName] = useState(existing?.name ?? '');
  const [amount, setAmount] = useState(existing ? centsToInput(existing.amountCents) : '');
  const [currency, setCurrency] = useState(existing?.currency ?? settings.currency);
  const [billingCycle, setBillingCycle] = useState<BillingCycle>(
    (existing?.billingCycle as BillingCycle | undefined) ?? 'monthly',
  );
  const [nextRenewalDate, setNextRenewalDate] = useState(existing?.nextRenewalDate ?? defaultRenewalDate());
  const [category, setCategory] = useState(existing ? normalizeCategory(existing.category) : 'AI');
  const [categoryFilter, setCategoryFilter] = useState(
    existing ? normalizeCategory(existing.category) : 'AI',
  );
  const [plan, setPlan] = useState(existing?.plan ?? '');
  const [brandId, setBrandId] = useState<string | null>(initialBrand);
  const [customImage, setCustomImage] = useState<string | null>(existing?.brandImage ?? null);
  const [customColor, setCustomColor] = useState(existing?.brandColor ?? CUSTOM_BRAND_COLORS[0]);
  const [notes, setNotes] = useState(existing?.notes ?? '');
  const [reminderMode, setReminderMode] = useState(existing?.reminderMode ?? 'calendar');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    setError(null);
    const amountCents = parseAmountToCents(amount);
    if (amountCents === null) {
      setError('Enter an amount greater than zero, like 12.99.');
      return;
    }
    const custom = brandId === 'custom';
    const input: SubscriptionInput = {
      name,
      amountCents,
      currency: currency as SubscriptionInput['currency'],
      billingCycle,
      nextRenewalDate,
      category,
      plan,
      brandId: custom ? 'custom' : (brandId ?? findBrandByName(name)?.id ?? null),
      brandImage: custom ? customImage : null,
      brandColor: custom ? customColor : null,
      notes,
      reminderMode,
    };
    setSaving(true);
    const result = await saveSubscription(input, existing);
    setSaving(false);
    if (result.error || !result.id) {
      setError(result.error ?? 'Could not save the subscription.');
      return;
    }
    saveHaptic();
    if (isEdit) router.back();
    else router.replace(`/subscription/${result.id}`);
  }

  const custom = brandId === 'custom';
  const selectedBrand = custom ? undefined : (findBrandById(brandId) ?? findBrandByName(name));
  const brands = brandsForCategory(categoryFilter);

  function chooseBrand(brandIdToSelect: string, brandName: string, brandCategory: string) {
    tapHaptic();
    setBrandId(brandIdToSelect);
    setName(brandName);
    setCategory(brandCategory);
    setCategoryFilter(brandCategory);
  }

  const brandPicker = (
    <Card>
      <SectionTitle icon="pricetags-outline">Choose a subscription</SectionTitle>
      <BodyText muted size={13}>
        Pick a provider to fill the name and category, or add a custom one with your own image.
      </BodyText>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={styles.categoryRow}>
          {['All', ...CATEGORIES].map((item) => (
            <Chip
              key={item}
              label={item}
              selected={categoryFilter === item}
              onPress={() => setCategoryFilter(item)}
            />
          ))}
        </View>
      </ScrollView>
      <View style={styles.brandGrid}>
        {brands.map((brand) => {
          const selected = !custom && selectedBrand?.id === brand.id;
          return (
            <Pressable
              key={brand.id}
              accessibilityRole="button"
              accessibilityLabel={brand.name}
              onPress={() => chooseBrand(brand.id, brand.name, brand.category)}
              style={[
                styles.brandTile,
                {
                  backgroundColor: selected ? colors.accentSoft : colors.surfaceAlt,
                  borderColor: selected ? colors.accent : colors.hairline,
                },
              ]}
            >
              <BrandIcon name={brand.name} brandId={brand.id} category={brand.category} size={36} />
              <Text
                numberOfLines={2}
                style={[styles.brandName, { color: selected ? colors.accent : colors.ink }]}
              >
                {brand.name}
              </Text>
            </Pressable>
          );
        })}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Custom provider"
          onPress={() => {
            tapHaptic();
            setBrandId('custom');
            setName('');
            setCategory(categoryFilter === 'All' ? 'Other' : categoryFilter);
          }}
          style={[
            styles.brandTile,
            {
              backgroundColor: custom ? colors.accentSoft : colors.surfaceAlt,
              borderColor: custom ? colors.accent : colors.hairline,
            },
          ]}
        >
          {custom ? (
            <BrandIcon
              name={name || 'Custom'}
              brandId="custom"
              brandImage={customImage}
              brandColor={customColor}
              size={36}
            />
          ) : (
            <View style={[styles.customPlus, { backgroundColor: colors.surface }]}>
              <Ionicons name="add" size={22} color={colors.accent} />
            </View>
          )}
          <Text style={[styles.brandName, { color: custom ? colors.accent : colors.ink }]}>
            Custom
          </Text>
        </Pressable>
      </View>

      {custom ? (
        <View
          style={[
            styles.customPanel,
            { backgroundColor: colors.surfaceAlt, borderColor: colors.hairline },
          ]}
        >
          <View style={styles.customRow}>
            <BrandIcon
              name={name || 'Custom'}
              brandId="custom"
              brandImage={customImage}
              brandColor={customColor}
              size={48}
            />
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={[styles.customTitle, { color: colors.ink }]}>Custom provider</Text>
              <Text style={{ color: colors.muted, fontSize: 12 }}>
                Add a photo and pick a tile color. Enter the name below.
              </Text>
            </View>
          </View>
          <View style={styles.customActions}>
            <Button
              label={customImage ? 'Change image' : 'Choose image'}
              icon="image-outline"
              variant="secondary"
              onPress={async () => {
                const uri = await pickBrandImage();
                if (uri) setCustomImage(uri);
              }}
            />
            {customImage ? (
              <Button
                label="Remove"
                variant="ghost"
                onPress={() => setCustomImage(null)}
              />
            ) : null}
          </View>
          <View style={styles.swatches}>
            {CUSTOM_BRAND_COLORS.map((color) => (
              <Pressable
                key={color}
                accessibilityRole="button"
                accessibilityLabel={`Tile color ${color}`}
                onPress={() => setCustomColor(color)}
                style={[
                  styles.swatch,
                  {
                    backgroundColor: color,
                    borderColor: customColor === color ? colors.ink : 'transparent',
                  },
                ]}
              />
            ))}
          </View>
        </View>
      ) : null}
    </Card>
  );

  const planField = (
    <Field label="Plan or tag" hint="Optional, for example Pro, Family, or Student.">
      <Input
        value={plan}
        onChangeText={setPlan}
        placeholder="Pro"
        accessibilityLabel="Plan or tag"
      />
    </Field>
  );

  const quickFields = (
    <Card>
      <Field label="Name">
        <Input
          value={name}
          onChangeText={setName}
          placeholder={custom ? 'My subscription' : 'Claude'}
          accessibilityLabel="Subscription name"
        />
      </Field>
      <View style={styles.twoCol}>
        <View style={{ flex: 1, minWidth: 140 }}>
          <Field label="Amount" hint={`Billed in ${currency}.`}>
            <Input
              value={amount}
              onChangeText={setAmount}
              placeholder="20.00"
              keyboardType="decimal-pad"
              accessibilityLabel="Amount"
            />
          </Field>
        </View>
        <View style={{ flex: 1, minWidth: 140 }}>
          <Field label="Next renewal date">
            <Input
              value={nextRenewalDate}
              onChangeText={setNextRenewalDate}
              placeholder={todayISO()}
              accessibilityLabel="Next renewal date"
            />
          </Field>
        </View>
      </View>
      {planField}

      <Field label="Billing cycle">
        <View style={styles.chips}>
          {BILLING_CYCLES.map((cycle) => (
            <Chip
              key={cycle}
              label={CYCLE_LABELS[cycle]}
              selected={billingCycle === cycle}
              onPress={() => {
                tapHaptic();
                setBillingCycle(cycle);
              }}
            />
          ))}
        </View>
      </Field>

      <Field label="Category">
        <View style={styles.chips}>
          {CATEGORIES.map((item) => (
            <Chip
              key={item}
              label={item}
              selected={category === item}
              onPress={() => {
                tapHaptic();
                setCategory(item);
              }}
            />
          ))}
        </View>
      </Field>

      {error ? <Text style={{ color: colors.danger, fontSize: 13 }}>{error}</Text> : null}
      <View style={styles.actions}>
        <Button label="Add subscription" icon="checkmark" onPress={handleSave} disabled={saving} />
        <Button label="Cancel" variant="secondary" onPress={() => router.back()} />
      </View>
    </Card>
  );

  if (!isEdit) {
    return (
      <View style={styles.sheetRoot}>
        <Pressable
          style={styles.scrim}
          accessibilityRole="button"
          accessibilityLabel="Close add subscription"
          onPress={() => router.back()}
        />
        <View style={styles.sheet}>
          <View style={styles.sheetHeader}>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={[styles.sheetTitle, { color: colors.ink }]}>Add subscription</Text>
              <Text style={{ color: colors.muted, fontSize: 13 }}>
                Pick a provider and fill the basics.
              </Text>
            </View>
            <Pressable
              style={styles.closeButton}
              accessibilityRole="button"
              accessibilityLabel="Close"
              onPress={() => router.back()}
            >
              <Ionicons name="close" size={20} color={colors.muted} />
            </Pressable>
          </View>
          <ScrollView contentContainerStyle={styles.sheetContent}>
            {brandPicker}
            {quickFields}
          </ScrollView>
        </View>
      </View>
    );
  }

  return (
    <Page title="Edit subscription" subtitle="Update details and renewal sync">
      {brandPicker}

      <Card>
        <Field label="Name">
          <Input
            value={name}
            onChangeText={setName}
            placeholder="Claude"
            accessibilityLabel="Subscription name"
          />
        </Field>
        <View style={styles.twoCol}>
          <View style={{ flex: 1, minWidth: 140 }}>
            <Field label="Amount">
              <Input
                value={amount}
                onChangeText={setAmount}
                placeholder="15.99"
                keyboardType="decimal-pad"
                accessibilityLabel="Amount"
              />
            </Field>
          </View>
          <View style={{ flex: 1, minWidth: 200 }}>
            <Field label="Currency">
              <View style={styles.chips}>
                {CURRENCIES.map((item) => (
                  <Chip
                    key={item}
                    label={item}
                    selected={currency === item}
                    onPress={() => {
                      tapHaptic();
                      setCurrency(item);
                    }}
                  />
                ))}
              </View>
            </Field>
          </View>
        </View>

        {planField}

        <Field label="Billing cycle">
          <View style={styles.chips}>
            {BILLING_CYCLES.map((cycle) => (
              <Chip
                key={cycle}
                label={CYCLE_LABELS[cycle]}
                selected={billingCycle === cycle}
                onPress={() => {
                  tapHaptic();
                  setBillingCycle(cycle);
                }}
              />
            ))}
          </View>
        </Field>

        <Field label="Next renewal date" hint="Use YYYY-MM-DD.">
          <Input
            value={nextRenewalDate}
            onChangeText={setNextRenewalDate}
            placeholder={todayISO()}
            accessibilityLabel="Next renewal date"
          />
        </Field>

        <Field label="Category">
          <View style={styles.chips}>
            {CATEGORIES.map((item) => (
              <Chip
                key={item}
                label={item}
                selected={category === item}
                onPress={() => {
                  tapHaptic();
                  setCategory(item);
                }}
              />
            ))}
          </View>
        </Field>

        <Field label="Reminder">
          <View style={styles.chips}>
            {REMINDER_MODE_VALUES.map((mode) => (
              <Chip
                key={mode}
                label={REMINDER_MODE_LABELS[mode]}
                selected={reminderMode === mode}
                onPress={() => {
                  tapHaptic();
                  setReminderMode(mode);
                }}
              />
            ))}
          </View>
        </Field>

        <Field label="Notes">
          <Input
            value={notes}
            onChangeText={setNotes}
            placeholder="Shared family plan"
            multiline
            style={{ minHeight: 80 }}
            accessibilityLabel="Notes"
          />
        </Field>

        {error ? <Text style={{ color: colors.danger, fontSize: 13 }}>{error}</Text> : null}
        <View style={styles.actions}>
          <Button label="Save changes" icon="checkmark" onPress={handleSave} disabled={saving} />
          <Button label="Cancel" variant="secondary" onPress={() => router.back()} />
        </View>
      </Card>
    </Page>
  );
}

function defaultRenewalDate(): string {
  const date = new Date();
  date.setDate(date.getDate() + 30);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    twoCol: { flexDirection: 'row', gap: spacing.md, flexWrap: 'wrap' },
    chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
    categoryRow: { flexDirection: 'row', gap: spacing.sm, paddingVertical: 2 },
    brandGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
    brandTile: {
      width: 102,
      minHeight: 88,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      paddingHorizontal: spacing.sm,
      paddingVertical: spacing.md,
      borderRadius: 16,
      borderWidth: 1,
    },
    brandName: { fontSize: 11, fontWeight: '600', textAlign: 'center' },
    customPlus: {
      width: 36,
      height: 36,
      borderRadius: 10,
      alignItems: 'center',
      justifyContent: 'center',
    },
    customPanel: {
      borderWidth: 1,
      borderRadius: 16,
      padding: spacing.md,
      gap: spacing.md,
    },
    customRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
    customTitle: { fontSize: 14, fontWeight: '600' },
    customActions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
    swatches: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
    swatch: { width: 28, height: 28, borderRadius: 14, borderWidth: 2 },
    actions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, alignItems: 'center' },
    sheetRoot: {
      flex: 1,
      justifyContent: 'flex-end',
      alignItems: 'center',
      backgroundColor: 'rgba(15, 21, 18, 0.5)',
    },
    scrim: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
    sheet: {
      width: '100%',
      maxWidth: 720,
      maxHeight: '90%',
      backgroundColor: colors.background,
      borderTopLeftRadius: 28,
      borderTopRightRadius: 28,
      borderWidth: 1,
      borderBottomWidth: 0,
      borderColor: colors.hairline,
      overflow: 'hidden',
    },
    sheetHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
      paddingHorizontal: spacing.xl,
      paddingTop: spacing.lg,
      paddingBottom: spacing.md,
    },
    sheetTitle: { fontSize: 20, fontWeight: '700' },
    closeButton: {
      width: 36,
      height: 36,
      alignItems: 'center',
      justifyContent: 'center',
    },
    sheetContent: { padding: spacing.xl, paddingTop: spacing.sm, gap: spacing.lg },
  });
}
