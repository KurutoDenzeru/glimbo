import { Ionicons } from '@expo/vector-icons';
import BottomSheet, { BottomSheetView } from '@expo/ui/community/bottom-sheet';
import DateTimePicker from '@expo/ui/community/datetime-picker';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { BrandIcon } from '@/components/BrandIcon';
import { IconPickerPage } from '@/components/IconPicker';
import { InlinePicker } from '@/components/native/InlinePicker';
import { ThemeSegmentedControl } from '@/components/ThemeSegmentedControl';
import { useApp } from '@/lib/app-context';
import { CUSTOM_BRAND_COLORS, pickBrandImage } from '@/lib/brand-image';
import { findBrandById } from '@/lib/catalog';
import {
  BILLING_CYCLES,
  CYCLE_LABELS,
  parseISODate,
  toISODate,
  todayISO,
  type BillingCycle,
} from '@/lib/billing';
import { saveHaptic, tapHaptic } from '@/lib/haptics';
import { CURRENCIES, CURRENCY_LABELS, parseAmountToCents } from '@/lib/money';
import { inferCategory } from '@/lib/merchant';
import { useResponsiveLayout } from '@/lib/responsive';
import type { AppSettings } from '@/lib/settings';
import { CATEGORIES, REMINDER_MODE_LABELS, fontSizeScale, type SubscriptionInput } from '@/lib/validation';
import { REMINDER_MODE_VALUES } from '@/db/schema';
import { radius, spacing, type ThemeColors } from '@/lib/theme';
import { useWebColors } from '@/lib/web-theme';

function defaultRenewalDate(): string {
  const date = new Date();
  date.setDate(date.getDate() + 30);
  return toISODate(date);
}

export function AddSubscriptionSheet() {
  const router = useRouter();
  const colors = useWebColors();
  const layout = useResponsiveLayout();
  const { date } = useLocalSearchParams<{ date?: string }>();
  const { settings, saveSubscription } = useApp();
  const closing = useRef(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState<string>(settings.currency);
  const [billingCycle, setBillingCycle] = useState<BillingCycle>('monthly');
  const [nextRenewalDate, setNextRenewalDate] = useState(date ?? defaultRenewalDate());
  const [category, setCategory] = useState<string>('AI');
  const [brandId, setBrandId] = useState<string | null>(null);
  const [brandImage, setBrandImage] = useState<string | null>(null);
  const [brandColor, setBrandColor] = useState(CUSTOM_BRAND_COLORS[0]);
  const [plan, setPlan] = useState('');
  const [notes, setNotes] = useState('');
  const [reminderMode, setReminderMode] = useState<SubscriptionInput['reminderMode']>('both');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [pickingIcon, setPickingIcon] = useState(false);
  const styles = createStyles(colors, settings);
  const showCategory = !brandId || brandId === 'custom';
  const custom = brandId === 'custom';
  const currencyOptions = CURRENCIES.map((item) => ({
    value: item,
    label: CURRENCY_LABELS[item],
  }));
  const categoryOptions = CATEGORIES.map((item) => ({ value: item, label: item }));
  const reminderOptions = REMINDER_MODE_VALUES.map((mode) => ({
    value: mode,
    label: REMINDER_MODE_LABELS[mode],
  }));
  const renewalDate = parseISODate(nextRenewalDate);

  function closeSheet() {
    if (closing.current) return;
    closing.current = true;
    router.back();
  }

  function applyIcon(value: string) {
    if (value === 'auto') {
      setBrandId(null);
      return;
    }
    if (value === 'custom') {
      setBrandId('custom');
      return;
    }
    const brand = findBrandById(value);
    setBrandId(value);
    if (brand) {
      setName(brand.name);
      setCategory(brand.category);
    }
  }

  async function handleSave() {
    setError(null);
    if (!name.trim()) {
      setError('Add a name for the subscription.');
      return;
    }
    const amountCents = parseAmountToCents(amount);
    if (amountCents === null) {
      setError('Enter an amount greater than zero, like 12.99.');
      return;
    }
    const resolvedBrandId = custom ? 'custom' : (brandId ?? null);
    const resolvedCategory =
      !resolvedBrandId && (category === 'AI' || category === 'Other')
        ? (inferCategory(name) ?? category)
        : category;
    const input: SubscriptionInput = {
      name: name.trim(),
      amountCents,
      currency: currency as SubscriptionInput['currency'],
      billingCycle,
      nextRenewalDate,
      category: resolvedCategory,
      plan: plan.trim() || null,
      brandId: resolvedBrandId,
      brandImage: custom ? brandImage : null,
      brandColor: custom ? brandColor : null,
      notes: notes.trim(),
      reminderMode,
    };
    setSaving(true);
    const result = await saveSubscription(input);
    setSaving(false);
    if (result.error || !result.id) {
      setError(result.error ?? 'Could not save the subscription.');
      return;
    }
    saveHaptic();
    closing.current = true;
    router.replace(`/subscription/${result.id}`);
  }

  return (
    <View style={styles.root}>
      <BottomSheet
        index={0}
        snapPoints={['90%']}
        enableDynamicSizing={false}
        enablePanDownToClose
        backgroundStyle={{ backgroundColor: colors.background }}
        onClose={closeSheet}
      >
        <BottomSheetView style={[styles.sheet, { backgroundColor: colors.background }]}>
          {pickingIcon ? (
            <IconPickerPage
              value={brandId ?? 'auto'}
              name={name}
              category={category}
              brandImage={brandImage}
              brandColor={brandColor}
              onClose={() => setPickingIcon(false)}
              onSelect={(value) => {
                applyIcon(value);
                setPickingIcon(false);
              }}
            />
          ) : (
            <>
          <View style={[styles.header, layout.isWide && styles.centered]}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close"
              hitSlop={10}
              onPress={closeSheet}
              style={styles.headerButton}
            >
              <Ionicons name="close" size={20} color={colors.ink} />
            </Pressable>
            <Text style={styles.headerTitle}>Add subscription</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Save subscription"
              disabled={saving}
              onPress={() => void handleSave()}
              style={[styles.saveButton, saving && styles.disabled]}
            >
              <Ionicons name="checkmark" size={22} color={colors.onAccent} />
            </Pressable>
          </View>

          <ScrollView
            style={{ flex: 1 }}
            contentContainerStyle={[styles.content, layout.isWide && styles.centeredContent]}
            keyboardShouldPersistTaps="handled"
          >
            {error ? (
              <View style={[styles.errorBox, { backgroundColor: colors.dangerSoft }]}>
                <Text style={{ color: colors.danger, fontSize: 13 * fontSizeScale(settings.fontSize) }}>
                  {error}
                </Text>
              </View>
            ) : null}

            <EditorSection title="Service Information">
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Change icon"
                onPress={() => {
                  tapHaptic();
                  setPickingIcon(true);
                }}
                style={({ pressed }) => [styles.identityRow, pressed && { opacity: 0.65 }]}
              >
                <BrandIcon
                  name={name || 'New'}
                  brandId={brandId}
                  brandImage={brandImage}
                  brandColor={brandColor}
                  category={category}
                  size={40}
                />
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={styles.identityName}>{name || 'New subscription'}</Text>
                  <Text style={styles.mutedText}>{category}</Text>
                </View>
                <Text
                  style={{
                    color: colors.accent,
                    fontSize: 12 * fontSizeScale(settings.fontSize),
                    fontWeight: '600',
                  }}
                >
                  Change icon
                </Text>
                <Ionicons name="chevron-forward" size={18} color={colors.muted} />
              </Pressable>
              <TextRow
                label="Service Name"
                value={name}
                onChangeText={setName}
                placeholder="Subscription name"
              />
              {custom ? (
                <View style={styles.row}>
                  <Text style={styles.rowLabel}>Custom image</Text>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Choose custom image"
                    onPress={() => {
                      void pickBrandImage().then((uri) => {
                        if (uri) setBrandImage(uri);
                      });
                    }}
                    style={styles.inlineAction}
                  >
                    <Text style={styles.inlineActionLabel}>
                      {brandImage ? 'Change image' : 'Choose image'}
                    </Text>
                  </Pressable>
                </View>
              ) : null}
              <TextRow
                label="Amount"
                value={amount}
                onChangeText={setAmount}
                placeholder="0.00"
                keyboardType="decimal-pad"
              />
              <PickerRow label="Currency">
                <InlinePicker value={currency} options={currencyOptions} onChange={setCurrency} />
              </PickerRow>
              {showCategory ? (
                <PickerRow label="Category">
                  <InlinePicker value={category} options={categoryOptions} onChange={setCategory} />
                </PickerRow>
              ) : null}
              <TextRow label="Plan or tag" value={plan} onChangeText={setPlan} placeholder="Optional" />
            </EditorSection>

            <EditorSection title="Billing and renewal">
              <View style={styles.segmentedRow}>
                <Text style={styles.rowLabel}>Billing cycle</Text>
                <ThemeSegmentedControl
                  value={billingCycle}
                  options={BILLING_CYCLES.map((cycle) => ({
                    value: cycle,
                    label: CYCLE_LABELS[cycle],
                  }))}
                  onChange={(cycle) => {
                    tapHaptic();
                    setBillingCycle(cycle);
                  }}
                  accessibilityLabel="Billing cycle"
                />
              </View>
              <View style={styles.row}>
                <Text style={styles.rowLabel}>Next renewal</Text>
                {Platform.OS === 'web' ? (
                  <TextInput
                    value={nextRenewalDate}
                    onChangeText={setNextRenewalDate}
                    placeholder="YYYY-MM-DD"
                    placeholderTextColor={colors.muted}
                    accessibilityLabel="Next renewal date"
                    style={styles.rowInput}
                  />
                ) : Platform.OS === 'ios' ? (
                  <DateTimePicker
                    value={renewalDate}
                    mode="date"
                    display="compact"
                    accentColor={colors.accent}
                    onValueChange={(_event, picked) => {
                      if (picked) setNextRenewalDate(toISODate(picked));
                    }}
                  />
                ) : (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Pick next renewal date"
                    onPress={() => setShowDatePicker(true)}
                    style={styles.dateButton}
                  >
                    <Text style={styles.rowValue}>{nextRenewalDate}</Text>
                  </Pressable>
                )}
              </View>
              {Platform.OS === 'android' && showDatePicker ? (
                <DateTimePicker
                  value={renewalDate}
                  mode="date"
                  presentation="dialog"
                  accentColor={colors.accent}
                  onValueChange={(_event, picked) => {
                    setShowDatePicker(false);
                    if (picked) setNextRenewalDate(toISODate(picked));
                  }}
                  onDismiss={() => setShowDatePicker(false)}
                />
              ) : null}
              <PickerRow label="Reminder">
                <InlinePicker
                  value={reminderMode}
                  options={reminderOptions}
                  onChange={(value) => setReminderMode(value as SubscriptionInput['reminderMode'])}
                />
              </PickerRow>
              <TextRow
                label="Notes"
                value={notes}
                onChangeText={setNotes}
                placeholder="Optional notes"
                multiline
              />
            </EditorSection>
          </ScrollView>
            </>
          )}
        </BottomSheetView>
      </BottomSheet>
    </View>
  );
}

function EditorSection({ title, children }: { title: string; children: React.ReactNode }) {
  const colors = useWebColors();
  const { settings } = useApp();
  const styles = createStyles(colors, settings);
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.card}>{children}</View>
    </View>
  );
}

function TextRow({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType,
  multiline,
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  keyboardType?: 'decimal-pad';
  multiline?: boolean;
}) {
  const colors = useWebColors();
  const { settings } = useApp();
  const styles = createStyles(colors, settings);
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.muted}
        accessibilityLabel={label}
        keyboardType={keyboardType}
        multiline={multiline}
        style={[styles.rowInput, multiline && { minHeight: 44 }]}
      />
    </View>
  );
}

function PickerRow({ label, children }: { label: string; children: React.ReactNode }) {
  const colors = useWebColors();
  const { settings } = useApp();
  const styles = createStyles(colors, settings);
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <View style={styles.pickerWrap}>{children}</View>
    </View>
  );
}

function createStyles(colors: ThemeColors, settings: Pick<AppSettings, 'fontSize' | 'dyslexicFont'>) {
  const scale = fontSizeScale(settings.fontSize);
  const regular = settings.dyslexicFont ? 'OpenDyslexic-Regular' : undefined;
  const bold = settings.dyslexicFont ? 'OpenDyslexic-Bold' : undefined;
  return StyleSheet.create({
    root: {
      flex: 1,
      backgroundColor: Platform.OS === 'web' ? colors.background : 'transparent',
    },
    sheet: { flex: 1 },
    centered: { width: '100%', maxWidth: 720, alignSelf: 'center' },
    centeredContent: { width: '100%', maxWidth: 720, alignSelf: 'center' },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.md,
      paddingBottom: spacing.sm,
    },
    headerButton: {
      width: 38,
      height: 38,
      borderRadius: 19,
      borderWidth: 1,
      borderColor: colors.hairline,
      alignItems: 'center',
      justifyContent: 'center',
    },
    headerTitle: { color: colors.ink, fontSize: 18 * scale, fontWeight: '700', fontFamily: bold },
    saveButton: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: colors.accent,
      alignItems: 'center',
      justifyContent: 'center',
    },
    disabled: { opacity: 0.5 },
    content: { paddingHorizontal: spacing.lg, paddingBottom: 48, gap: 18 },
    errorBox: { padding: spacing.md, borderRadius: 12 },
    section: { gap: 8 },
    sectionTitle: {
      color: colors.muted,
      fontSize: 13 * scale,
      fontWeight: '600',
      fontFamily: regular,
      paddingHorizontal: 4,
    },
    card: {
      backgroundColor: colors.surface,
      borderRadius: 18,
      borderWidth: 1,
      borderColor: colors.hairline,
      overflow: 'hidden',
    },
    identityRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
      paddingHorizontal: spacing.lg,
      paddingVertical: 12,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.hairline,
    },
    identityName: { color: colors.ink, fontSize: 16 * scale, fontWeight: '600', fontFamily: bold },
    mutedText: { color: colors.muted, fontSize: 12 * scale, fontFamily: regular },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: spacing.md,
      paddingHorizontal: spacing.lg,
      paddingVertical: 12,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.hairline,
      minHeight: 52,
    },
    rowLabel: { color: colors.ink, fontSize: 14 * scale, fontWeight: '500', fontFamily: regular },
    rowInput: {
      flex: 1,
      color: colors.ink,
      fontSize: 15 * scale,
      fontFamily: regular,
      textAlign: 'right',
      paddingVertical: 0,
      minWidth: 80,
    },
    rowValue: { color: colors.ink, fontSize: 14 * scale, fontFamily: regular, textAlign: 'right' },
    pickerWrap: { flexShrink: 0, alignItems: 'flex-end' },
    segmentedRow: { paddingHorizontal: spacing.lg, paddingVertical: 12, gap: 10 },
    dateButton: { paddingVertical: 4, paddingHorizontal: 8, borderRadius: radius.sm },
    inlineAction: { paddingVertical: 4, paddingHorizontal: 6 },
    inlineActionLabel: { color: colors.accent, fontSize: 14 * scale, fontWeight: '600', fontFamily: bold },
  });
}
