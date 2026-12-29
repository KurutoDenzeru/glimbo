import {
  Box,
  Button,
  Card,
  Column,
  DatePickerDialog,
  FilterChip,
  FlowRow,
  Icon,
  IconButton,
  LazyColumn,
  OutlinedButton,
  OutlinedTextField,
  RNHostView,
  Row,
  Text,
  useNativeState,
} from '@expo/ui/jetpack-compose';
import {
  Shapes,
  background,
  border,
  clickable,
  clip,
  fillMaxSize,
  fillMaxWidth,
  horizontalScroll,
  imePadding,
  paddingAll,
  size,
  weight,
} from '@expo/ui/jetpack-compose/modifiers';
import AddIcon from '@expo/material-symbols/add.xml';
import CalendarMonthIcon from '@expo/material-symbols/calendar_month.xml';
import CheckIcon from '@expo/material-symbols/check.xml';
import CloseIcon from '@expo/material-symbols/close.xml';
import EditNoteIcon from '@expo/material-symbols/edit_note.xml';
import ImageIcon from '@expo/material-symbols/image.xml';
import InfoIcon from '@expo/material-symbols/info.xml';
import SellIcon from '@expo/material-symbols/sell.xml';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { BrandIcon } from '@/components/BrandIcon';
import { AndroidHost, AndroidSectionHeader, useAndroidPalette } from '@/components/native/android';
import { useApp } from '@/lib/app-context';
import { CUSTOM_BRAND_COLORS, pickBrandImage } from '@/lib/brand-image';
import {
  brandsForCategory,
  findBrandById,
  findBrandByName,
  normalizeCategory,
} from '@/lib/catalog';
import { BILLING_CYCLES, CYCLE_LABELS, toISODate, type BillingCycle } from '@/lib/billing';
import { saveHaptic } from '@/lib/haptics';
import { CURRENCIES, CURRENCY_LABELS, centsToInput, parseAmountToCents } from '@/lib/money';
import { CATEGORIES, REMINDER_MODE_LABELS, type SubscriptionInput } from '@/lib/validation';
import { REMINDER_MODE_VALUES } from '@/db/schema';

function defaultRenewalDate(): string {
  const date = new Date();
  date.setDate(date.getDate() + 30);
  return toISODate(date);
}

export function SubscriptionFormScreen() {
  const router = useRouter();
  const palette = useAndroidPalette();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { subscriptions, settings, saveSubscription } = useApp();
  const existing = id ? subscriptions.find((row) => row.id === Number(id)) : undefined;
  const isEdit = Boolean(existing);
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
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const nameState = useNativeState(existing?.name ?? '');
  const amountState = useNativeState(existing ? centsToInput(existing.amountCents) : '');
  const planState = useNativeState(existing?.plan ?? '');
  const notesState = useNativeState(existing?.notes ?? '');
  const custom = brandId === 'custom';
  const selectedBrand = custom ? undefined : (findBrandById(brandId) ?? findBrandByName(name));
  const brands = brandsForCategory(categoryFilter);

  function chooseBrand(nextId: string, nextName: string, nextCategory: string) {
    setBrandId(nextId);
    setName(nextName);
    setCategory(nextCategory);
    setCategoryFilter(nextCategory);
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

  return (
    <AndroidHost>
      <Column modifiers={[fillMaxSize(), imePadding()]}>
        <LazyColumn
          contentPadding={{ start: 16, top: 16, end: 16, bottom: 32 }}
          verticalArrangement={{ spacedBy: 12 }}
          modifiers={[fillMaxWidth()]}
        >
          {!isEdit ? (
            <Row verticalAlignment="center" horizontalArrangement={{ spacedBy: 12 }} modifiers={[fillMaxWidth()]}>
              <Column modifiers={[weight(1)]} verticalArrangement={{ spacedBy: 2 }}>
                <Text color={palette.ink} style={{ fontSize: 20, fontWeight: '700' }}>
                  Add subscription
                </Text>
                <Text color={palette.muted} style={{ fontSize: 12 }}>
                  Pick a provider and fill the basics.
                </Text>
              </Column>
              <IconButton onClick={() => router.back()}>
                <Icon source={CloseIcon} size={22} tint={palette.muted} contentDescription="Close" />
              </IconButton>
            </Row>
          ) : null}

          <Card modifiers={[fillMaxWidth()]}>
            <Column modifiers={[paddingAll(16)]} verticalArrangement={{ spacedBy: 12 }}>
              <AndroidSectionHeader icon={SellIcon} title="Choose a subscription" color={palette.ink} />
              <Text color={palette.muted} style={{ fontSize: 12 }}>
                Pick a provider to fill the name and category, or add a custom one with your own image.
              </Text>
              <Row modifiers={[fillMaxWidth(), horizontalScroll()]}>
                <Row horizontalArrangement={{ spacedBy: 8 }} verticalAlignment="center">
                  {['All', ...CATEGORIES].map((item) => (
                    <FilterChip
                      key={item}
                      selected={categoryFilter === item}
                      onClick={() => {
                        setCategoryFilter(item);
                        if (custom && item !== 'All') setCategory(item);
                      }}
                    >
                      <FilterChip.Label>
                        <Text style={{ fontSize: 13 }}>{item}</Text>
                      </FilterChip.Label>
                    </FilterChip>
                  ))}
                </Row>
              </Row>

              <FlowRow horizontalArrangement={{ spacedBy: 8 }} verticalArrangement={{ spacedBy: 8 }}>
                {brands.map((brand) => {
                  const selected = !custom && selectedBrand?.id === brand.id;
                  return (
                    <Card
                      key={brand.id}
                      colors={{ containerColor: selected ? palette.accentSoft : palette.surfaceAlt }}
                      border={selected ? { width: 1.5, color: palette.accent } : undefined}
                      modifiers={[size(100, 88), clickable(() => chooseBrand(brand.id, brand.name, brand.category))]}
                    >
                      <Column
                        horizontalAlignment="center"
                        verticalArrangement="center"
                        modifiers={[fillMaxSize(), paddingAll(6)]}
                      >
                        <RNHostView matchContents>
                          <BrandIcon
                            name={brand.name}
                            brandId={brand.id}
                            category={brand.category}
                            size={32}
                          />
                        </RNHostView>
                        <Text
                          color={selected ? palette.accent : palette.ink}
                          style={{ fontSize: 11, fontWeight: '600', textAlign: 'center' }}
                          maxLines={2}
                          modifiers={[paddingAll(2)]}
                        >
                          {brand.name}
                        </Text>
                      </Column>
                    </Card>
                  );
                })}
                <Card
                  colors={{ containerColor: custom ? palette.accentSoft : palette.surfaceAlt }}
                  border={custom ? { width: 1.5, color: palette.accent } : undefined}
                  modifiers={[
                    size(100, 88),
                    clickable(() => {
                      setBrandId('custom');
                      setName('');
                      setCategory(categoryFilter === 'All' ? 'Other' : categoryFilter);
                      setCustomColor(CUSTOM_BRAND_COLORS[0]);
                      setCustomImage(null);
                    }),
                  ]}
                >
                  <Column
                    horizontalAlignment="center"
                    verticalArrangement="center"
                    modifiers={[fillMaxSize(), paddingAll(6)]}
                  >
                    {custom ? (
                      <RNHostView matchContents>
                        <BrandIcon
                          name={name || 'Custom'}
                          brandId="custom"
                          brandImage={customImage}
                          brandColor={customColor}
                          size={32}
                        />
                      </RNHostView>
                    ) : (
                      <Icon source={AddIcon} size={26} tint={palette.accent} contentDescription="" />
                    )}
                    <Text
                      color={custom ? palette.accent : palette.ink}
                      style={{ fontSize: 11, fontWeight: '600', textAlign: 'center' }}
                      modifiers={[paddingAll(2)]}
                    >
                      Custom
                    </Text>
                  </Column>
                </Card>
              </FlowRow>

              {custom ? (
                <Card
                  colors={{ containerColor: palette.surfaceAlt }}
                  modifiers={[fillMaxWidth()]}
                >
                  <Column
                    verticalArrangement={{ spacedBy: 10 }}
                    modifiers={[fillMaxWidth(), paddingAll(12)]}
                  >
                  <Row verticalAlignment="center" horizontalArrangement={{ spacedBy: 12 }}>
                    <RNHostView matchContents>
                      <BrandIcon
                        name={name || 'Custom'}
                        brandId="custom"
                        brandImage={customImage}
                        brandColor={customColor}
                        size={46}
                      />
                    </RNHostView>
                    <Column modifiers={[weight(1)]} verticalArrangement={{ spacedBy: 2 }}>
                      <Text color={palette.ink} style={{ fontSize: 14, fontWeight: '600' }}>
                        Custom provider
                      </Text>
                      <Text color={palette.muted} style={{ fontSize: 12 }}>
                        Add a photo and pick a tile color.
                      </Text>
                    </Column>
                  </Row>
                  <Row horizontalArrangement={{ spacedBy: 8 }} verticalAlignment="center">
                    <OutlinedButton
                      onClick={async () => {
                        const uri = await pickBrandImage();
                        if (uri) setCustomImage(uri);
                      }}
                    >
                      <Row verticalAlignment="center" horizontalArrangement={{ spacedBy: 6 }}>
                        <Icon source={ImageIcon} size={16} tint={palette.accent} contentDescription="" />
                        <Text color={palette.accent} style={{ fontSize: 13, fontWeight: '600' }}>
                          {customImage ? 'Change image' : 'Choose image'}
                        </Text>
                      </Row>
                    </OutlinedButton>
                    {customImage ? (
                      <OutlinedButton onClick={() => setCustomImage(null)}>
                        <Text color={palette.danger} style={{ fontSize: 13, fontWeight: '600' }}>
                          Remove
                        </Text>
                      </OutlinedButton>
                    ) : null}
                  </Row>
                  <Row horizontalArrangement={{ spacedBy: 8 }} verticalAlignment="center">
                    {CUSTOM_BRAND_COLORS.map((color) => (
                      <Box
                        key={color}
                        modifiers={[
                          size(28, 28),
                          clip(Shapes.Circle),
                          background(color),
                          ...(customColor === color ? [border(2, palette.ink)] : []),
                          clickable(() => setCustomColor(color)),
                        ]}
                      />
                    ))}
                  </Row>
                  </Column>
                </Card>
              ) : null}
            </Column>
          </Card>

          <Card modifiers={[fillMaxWidth()]}>
            <Column modifiers={[paddingAll(16)]} verticalArrangement={{ spacedBy: 12 }}>
              <AndroidSectionHeader icon={InfoIcon} title="Details" color={palette.ink} />
              <OutlinedTextField value={nameState} onValueChange={setName} modifiers={[fillMaxWidth()]}>
                <OutlinedTextField.Label>
                  <Text>{custom ? 'Provider name' : 'Name'}</Text>
                </OutlinedTextField.Label>
              </OutlinedTextField>
              <OutlinedTextField
                value={amountState}
                onValueChange={setAmount}
                keyboardOptions={{ keyboardType: 'decimal' }}
                modifiers={[fillMaxWidth()]}
              >
                <OutlinedTextField.Label>
                  <Text>Amount</Text>
                </OutlinedTextField.Label>
              </OutlinedTextField>
              <OutlinedTextField value={planState} onValueChange={setPlan} modifiers={[fillMaxWidth()]}>
                <OutlinedTextField.Label>
                  <Text>Plan or tag (optional)</Text>
                </OutlinedTextField.Label>
              </OutlinedTextField>
              {isEdit ? (
                <>
                  <Text color={palette.ink} style={{ fontSize: 13, fontWeight: '500' }}>
                    Currency
                  </Text>
                  <FlowRow horizontalArrangement={{ spacedBy: 8 }} verticalArrangement={{ spacedBy: 8 }}>
                    {CURRENCIES.map((item) => (
                      <FilterChip
                        key={item}
                        selected={currency === item}
                        onClick={() => setCurrency(item)}
                      >
                        <FilterChip.Label>
                          <Text style={{ fontSize: 13 }}>{item}</Text>
                        </FilterChip.Label>
                      </FilterChip>
                    ))}
                  </FlowRow>
                  <Text color={palette.muted} style={{ fontSize: 12 }}>
                    {CURRENCY_LABELS[currency as keyof typeof CURRENCY_LABELS]}
                  </Text>
                </>
              ) : null}
              <Text color={palette.ink} style={{ fontSize: 13, fontWeight: '500' }}>
                Billing cycle
              </Text>
              <FlowRow horizontalArrangement={{ spacedBy: 8 }} verticalArrangement={{ spacedBy: 8 }}>
                {BILLING_CYCLES.map((cycle) => (
                  <FilterChip
                    key={cycle}
                    selected={billingCycle === cycle}
                    onClick={() => setBillingCycle(cycle)}
                  >
                    <FilterChip.Label>
                      <Text style={{ fontSize: 13 }}>{CYCLE_LABELS[cycle]}</Text>
                    </FilterChip.Label>
                  </FilterChip>
                ))}
              </FlowRow>
              <Text color={palette.ink} style={{ fontSize: 13, fontWeight: '500' }}>
                Category
              </Text>
              <FlowRow horizontalArrangement={{ spacedBy: 8 }} verticalArrangement={{ spacedBy: 8 }}>
                {CATEGORIES.map((item) => (
                  <FilterChip
                    key={item}
                    selected={category === item}
                    onClick={() => setCategory(item)}
                  >
                    <FilterChip.Label>
                      <Text style={{ fontSize: 13 }}>{item}</Text>
                    </FilterChip.Label>
                  </FilterChip>
                ))}
              </FlowRow>
            </Column>
          </Card>

          <Card modifiers={[fillMaxWidth()]}>
            <Column modifiers={[paddingAll(16)]} verticalArrangement={{ spacedBy: 12 }}>
              <AndroidSectionHeader icon={CalendarMonthIcon} title="Renewal" color={palette.ink} />
              <OutlinedButton onClick={() => setShowDatePicker(true)} modifiers={[fillMaxWidth()]}>
                <Text color={palette.accent} style={{ fontSize: 14, fontWeight: '600' }}>
                  Next renewal: {nextRenewalDate}
                </Text>
              </OutlinedButton>
              {isEdit ? (
                <>
                  <Text color={palette.ink} style={{ fontSize: 13, fontWeight: '500' }}>
                    Reminder
                  </Text>
                  <FlowRow horizontalArrangement={{ spacedBy: 8 }} verticalArrangement={{ spacedBy: 8 }}>
                    {REMINDER_MODE_VALUES.map((mode) => (
                      <FilterChip
                        key={mode}
                        selected={reminderMode === mode}
                        onClick={() => setReminderMode(mode)}
                      >
                        <FilterChip.Label>
                          <Text style={{ fontSize: 13 }}>{REMINDER_MODE_LABELS[mode]}</Text>
                        </FilterChip.Label>
                      </FilterChip>
                    ))}
                  </FlowRow>
                </>
              ) : null}
            </Column>
          </Card>

          {isEdit ? (
            <Card modifiers={[fillMaxWidth()]}>
              <Column modifiers={[paddingAll(16)]} verticalArrangement={{ spacedBy: 12 }}>
                <AndroidSectionHeader icon={EditNoteIcon} title="Notes" color={palette.ink} />
                <OutlinedTextField
                  value={notesState}
                  onValueChange={setNotes}
                  singleLine={false}
                  minLines={3}
                  maxLines={5}
                  modifiers={[fillMaxWidth()]}
                >
                  <OutlinedTextField.Placeholder>
                    <Text>Optional notes</Text>
                  </OutlinedTextField.Placeholder>
                </OutlinedTextField>
              </Column>
            </Card>
          ) : null}

          <Card modifiers={[fillMaxWidth()]}>
            <Column modifiers={[paddingAll(16)]} verticalArrangement={{ spacedBy: 10 }}>
              {error ? (
                <Text color={palette.danger} style={{ fontSize: 13 }}>
                  {error}
                </Text>
              ) : null}
              <Button onClick={handleSave} enabled={!saving} modifiers={[fillMaxWidth()]}>
                <Row verticalAlignment="center" horizontalArrangement={{ spacedBy: 8 }}>
                  <Icon source={CheckIcon} size={18} tint={palette.onAccent} contentDescription="" />
                  <Text color={palette.onAccent} style={{ fontSize: 14, fontWeight: '600' }}>
                    {isEdit ? 'Save changes' : 'Add subscription'}
                  </Text>
                </Row>
              </Button>
            </Column>
          </Card>
        </LazyColumn>
        {showDatePicker ? (
          <DatePickerDialog
            initialDate={nextRenewalDate}
            onDateSelected={(date) => {
              setNextRenewalDate(toISODate(date));
              setShowDatePicker(false);
            }}
            onDismissRequest={() => setShowDatePicker(false)}
          />
        ) : null}
      </Column>
    </AndroidHost>
  );
}
