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
import { useApp } from '@/lib/app-context';
import { CUSTOM_BRAND_COLORS, pickBrandImage } from '@/lib/brand-image';
import { findBrandById } from '@/lib/catalog';
import { listPriceHistory } from '@/db/queries';
import { REMINDER_MODE_VALUES } from '@/db/schema';
import {
  BILLING_CYCLES,
  CYCLE_LABELS,
  formatLongDate,
  parseISODate,
  toISODate,
  todayISO,
  type BillingCycle,
} from '@/lib/billing';
import { ThemeSegmentedControl } from '@/components/ThemeSegmentedControl';
import { confirmAction } from '@/lib/confirm';
import { useResponsiveLayout } from '@/lib/responsive';
import type { AppSettings } from '@/lib/settings';
import { saveHaptic, tapHaptic } from '@/lib/haptics';
import { CURRENCIES, CURRENCY_LABELS, centsToInput, formatMoney, parseAmountToCents } from '@/lib/money';
import {
  CATEGORIES,
  REMINDER_MODE_LABELS,
  fontSizeScale,
  type SubscriptionInput,
} from '@/lib/validation';
import { useWebColors } from '@/lib/web-theme';
import { radius, spacing, type ThemeColors } from '@/lib/theme';

export function DetailScreen() {
  const router = useRouter();
  const colors = useWebColors();
  const layout = useResponsiveLayout();
  const { id } = useLocalSearchParams<{ id: string }>();
  const {
    settings,
    subscriptions,
    saveSubscription,
    cancelSubscription,
    reactivateSubscription,
    removeSubscription,
  } = useApp();
  const subscription = subscriptions.find((row) => row.id === Number(id));
  const closing = useRef(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [pickingIcon, setPickingIcon] = useState(false);
  const styles = createStyles(colors, settings);

  const [name, setName] = useState(subscription?.name ?? '');
  const [amount, setAmount] = useState(
    subscription ? centsToInput(subscription.amountCents) : '',
  );
  const [currency, setCurrency] = useState(subscription?.currency ?? settings.currency);
  const [billingCycle, setBillingCycle] = useState<BillingCycle>(
    (subscription?.billingCycle as BillingCycle | undefined) ?? 'monthly',
  );
  const [nextRenewalDate, setNextRenewalDate] = useState(
    subscription?.nextRenewalDate ?? todayISO(),
  );
  const [category, setCategory] = useState(subscription?.category ?? CATEGORIES[0]);
  const [brandId, setBrandId] = useState<string | null>(subscription?.brandId ?? null);
  const [brandImage, setBrandImage] = useState<string | null>(subscription?.brandImage ?? null);
  const [brandColor, setBrandColor] = useState(
    subscription?.brandColor ?? CUSTOM_BRAND_COLORS[0],
  );
  const [plan, setPlan] = useState(subscription?.plan ?? '');
  const [notes, setNotes] = useState(subscription?.notes ?? '');
  const [reminderMode, setReminderMode] = useState(
    subscription?.reminderMode ?? 'both',
  );

  function closeSheet() {
    if (closing.current) return;
    closing.current = true;
    router.back();
  }

  if (!subscription) {
    return (
      <View style={[styles.root, styles.center]}>
        <Text style={styles.notFoundTitle}>Subscription not found</Text>
        <Text style={styles.mutedText}>It may have been deleted.</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back"
          onPress={closeSheet}
          style={styles.backButton}
        >
          <Text style={styles.backButtonText}>Go back</Text>
        </Pressable>
      </View>
    );
  }

  const sub = subscription;
  const active = sub.status === 'active';
  const history = listPriceHistory(sub.id);
  const showCategory = !brandId || brandId === 'custom';

  function applyIcon(value: string) {
    if (value === 'auto') {
      setBrandId(null);
      return;
    }
    setBrandId(value);
    if (value === 'custom') {
      setCategory(category || 'Other');
      return;
    }
    const brand = findBrandById(value);
    if (brand) setCategory(brand.category);
  }

  async function handleSave() {
    setError(null);
    const amountCents = parseAmountToCents(amount);
    if (amountCents === null) {
      setError('Enter an amount greater than zero, like 12.99.');
      return;
    }
    const input: SubscriptionInput = {
      name,
      amountCents,
      currency: currency as SubscriptionInput['currency'],
      billingCycle,
      nextRenewalDate,
      category,
      plan,
      brandId,
      brandImage: brandId === 'custom' ? brandImage : null,
      brandColor: brandId === 'custom' ? brandColor : null,
      notes,
      reminderMode,
    };
    setSaving(true);
    const result = await saveSubscription(input, sub);
    setSaving(false);
    if (result.error || !result.id) {
      setError(result.error ?? 'Could not save the subscription.');
      return;
    }
    saveHaptic();
    closeSheet();
  }

  function handleCancel() {
    confirmAction(
      'Cancel subscription?',
      'This marks it cancelled and removes its calendar event and reminder.',
      () => {
        void cancelSubscription(sub.id).then(() => tapHaptic());
      },
      'Cancel subscription',
    );
  }

  function handleReactivate() {
    void reactivateSubscription(sub.id).then(() => saveHaptic());
  }

  function handleDelete() {
    confirmAction(
      'Move to Trash?',
      'This removes the subscription, its price history, and its calendar event.',
      () => {
        void removeSubscription(sub.id).then(() => {
          saveHaptic();
          closing.current = true;
          router.replace('/subscriptions');
        });
      },
      'Move to Trash',
    );
  }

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
              name={name || sub.name}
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
            <Text style={styles.headerTitle}>Edit subscription</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Save"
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
                  name={name || sub.name}
                  brandId={brandId}
                  brandImage={brandImage}
                  brandColor={brandColor}
                  category={category}
                  size={40}
                />
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={styles.identityName}>{name || sub.name}</Text>
                  <Text style={styles.mutedText}>{category}</Text>
                </View>
                <Text style={[styles.statusText, { color: colors.accent }]}>Change icon</Text>
                <Ionicons name="chevron-forward" size={18} color={colors.muted} />
              </Pressable>
              <TextRow
                label="Service Name"
                value={name}
                onChangeText={setName}
                placeholder="Service name"
              />
              {brandId === 'custom' ? (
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
                    <Text
                      style={{
                        color: colors.accent,
                        fontSize: 14 * fontSizeScale(settings.fontSize),
                        fontWeight: '600',
                      }}
                    >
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
                <InlinePicker
                  value={currency}
                  options={currencyOptions}
                  onChange={(value) => setCurrency(value)}
                />
              </PickerRow>
              {showCategory ? (
                <PickerRow label="Category">
                  <InlinePicker
                    value={category}
                    options={categoryOptions}
                    onChange={setCategory}
                  />
                </PickerRow>
              ) : null}
              <TextRow
                label="Plan or tag"
                value={plan}
                onChangeText={setPlan}
                placeholder="Optional"
              />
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
                    style={styles.rowInput}
                  />
                ) : Platform.OS === 'ios' ? (
                  <DateTimePicker
                    value={renewalDate}
                    mode="date"
                    display="compact"
                    accentColor={colors.accent}
                    onValueChange={(_event, date) => {
                      if (date) setNextRenewalDate(toISODate(date));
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
                  onValueChange={(_event, date) => {
                    setShowDatePicker(false);
                    if (date) setNextRenewalDate(toISODate(date));
                  }}
                  onDismiss={() => setShowDatePicker(false)}
                />
              ) : null}
              <PickerRow label="Reminder">
                <InlinePicker
                  value={reminderMode}
                  options={reminderOptions}
                  onChange={(value) =>
                    setReminderMode(value as typeof reminderMode)
                  }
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

            <EditorSection title="Other settings">
              <View style={styles.row}>
                <Text style={styles.rowLabel}>Calendar</Text>
                <Text style={styles.rowValue}>
                  {sub.calendarEventId
                    ? 'Event synced'
                    : settings.calendarId
                      ? 'No event yet'
                      : 'Not connected'}
                </Text>
              </View>
            </EditorSection>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel={active ? 'Cancel subscription' : 'Reactivate subscription'}
              onPress={active ? handleCancel : handleReactivate}
              style={({ pressed }) => [
                styles.cancelButton,
                active ? styles.cancelButtonOutline : styles.cancelButtonPrimary,
                pressed && { opacity: 0.65 },
              ]}
            >
              <Text
                style={[
                  styles.cancelButtonLabel,
                  { color: active ? colors.danger : colors.onAccent },
                ]}
              >
                {active ? 'Cancel subscription' : 'Reactivate subscription'}
              </Text>
            </Pressable>

            {history.length > 0 ? (
              <EditorSection title="Price history">
                {history.map((entry) => (
                  <View key={entry.id} style={styles.row}>
                    <Text style={styles.rowLabel}>
                      {formatLongDate(entry.effectiveDate)}
                    </Text>
                    <Text style={styles.rowValue}>
                      {formatMoney(entry.amountCents, sub.currency)}
                    </Text>
                  </View>
                ))}
              </EditorSection>
            ) : null}

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Delete subscription"
              onPress={handleDelete}
              style={styles.deleteButton}
            >
              <Text style={styles.deleteLabel}>Move to Trash</Text>
            </Pressable>
          </ScrollView>
            </>
          )}
        </BottomSheetView>
      </BottomSheet>
    </View>
  );
}

function EditorSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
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
        keyboardType={keyboardType}
        multiline={multiline}
        style={[styles.rowInput, multiline && { minHeight: 44 }]}
      />
    </View>
  );
}

function PickerRow({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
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
    center: { alignItems: 'center', justifyContent: 'center', gap: spacing.md, padding: spacing.xl },
    notFoundTitle: {
      color: colors.ink,
      fontSize: 20 * scale,
      fontWeight: '700',
      fontFamily: bold,
    },
    mutedText: {
      color: colors.muted,
      fontSize: 13 * scale,
      fontFamily: regular,
    },
    backButton: {
      paddingHorizontal: spacing.lg,
      paddingVertical: 10,
      borderRadius: radius.full,
      backgroundColor: colors.accent,
    },
    backButtonText: { color: colors.onAccent, fontSize: 14 * scale, fontWeight: '600', fontFamily: bold },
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
    headerTitle: {
      color: colors.ink,
      fontSize: 18 * scale,
      fontWeight: '700',
      fontFamily: bold,
    },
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
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: spacing.md,
      paddingHorizontal: spacing.lg,
      paddingVertical: 12,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.hairline,
      minHeight: 48,
    },
    segmentedRow: {
      gap: 10,
      paddingHorizontal: spacing.lg,
      paddingVertical: 12,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.hairline,
    },
    rowLabel: {
      color: colors.ink,
      fontSize: 14 * scale,
      fontWeight: '500',
      fontFamily: regular,
    },
    rowInput: {
      flex: 1,
      color: colors.ink,
      fontSize: 15 * scale,
      fontFamily: regular,
      textAlign: 'right',
      paddingVertical: 0,
      minWidth: 80,
    },
    rowValue: {
      color: colors.ink,
      fontSize: 14 * scale,
      fontFamily: regular,
      textAlign: 'right',
      flexShrink: 1,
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
    identityName: {
      color: colors.ink,
      fontSize: 16 * scale,
      fontWeight: '600',
      fontFamily: bold,
    },
    statusText: { fontSize: 12 * scale, fontWeight: '600', fontFamily: regular },
    pickerWrap: { flexShrink: 0, alignItems: 'flex-end' },
    segmented: { width: '100%' },
    dateButton: {
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderRadius: 10,
      backgroundColor: colors.surfaceAlt,
    },
    inlineAction: { paddingVertical: 4, paddingHorizontal: 4 },
    cancelButton: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 14,
      borderRadius: 16,
      borderWidth: 1,
    },
    cancelButtonOutline: {
      backgroundColor: colors.surface,
      borderColor: colors.hairline,
    },
    cancelButtonPrimary: {
      backgroundColor: colors.accent,
      borderColor: colors.accent,
    },
    cancelButtonLabel: { fontSize: 15 * scale, fontWeight: '600', fontFamily: bold },
    deleteButton: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 14,
      borderRadius: 16,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.hairline,
    },
    deleteLabel: {
      color: colors.danger,
      fontSize: 15 * scale,
      fontWeight: '600',
      fontFamily: bold,
    },
  });
}
