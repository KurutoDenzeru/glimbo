import {
  Button,
  DatePicker,
  Form,
  HStack,
  Image,
  Picker,
  RNHostView,
  ScrollView,
  Section,
  Text,
  TextField,
  VStack,
  useNativeState,
} from '@expo/ui/swift-ui';
import {
  background,
  buttonStyle,
  controlSize,
  font,
  foregroundStyle,
  frame,
  keyboardType,
  lineLimit,
  multilineTextAlignment,
  onTapGesture,
  padding,
  pickerStyle,
  scrollContentBackground,
  shapes,
  tag,
} from '@expo/ui/swift-ui/modifiers';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { BrandIcon } from '@/components/BrandIcon';
import { IosPrimaryButton } from '@/components/native/IosPrimaryButton';
import { IosHost, IosSheetHeader, useIosPalette } from '@/components/native/ios';
import { useApp } from '@/lib/app-context';
import { CUSTOM_BRAND_COLORS, pickBrandImage } from '@/lib/brand-image';
import {
  brandsForCategory,
  findBrandById,
  findBrandByName,
  normalizeCategory,
  type BrandPreset,
} from '@/lib/catalog';
import { BILLING_CYCLES, CYCLE_LABELS, parseISODate, toISODate, type BillingCycle } from '@/lib/billing';
import { saveHaptic } from '@/lib/haptics';
import { CURRENCIES, CURRENCY_LABELS, centsToInput, parseAmountToCents } from '@/lib/money';
import { CATEGORIES, REMINDER_MODE_LABELS, type SubscriptionInput } from '@/lib/validation';
import { REMINDER_MODE_VALUES } from '@/db/schema';

function defaultRenewalDate(): string {
  const date = new Date();
  date.setDate(date.getDate() + 30);
  return toISODate(date);
}

type BrandTile = { kind: 'brand'; brand: BrandPreset } | { kind: 'custom' };

function chunkTiles(tiles: BrandTile[]): BrandTile[][] {
  const rows: BrandTile[][] = [];
  for (let index = 0; index < tiles.length; index += 3) {
    rows.push(tiles.slice(index, index + 3));
  }
  return rows;
}

export function SubscriptionFormScreen() {
  const router = useRouter();
  const palette = useIosPalette();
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
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const nameState = useNativeState(existing?.name ?? '');
  const amountState = useNativeState(existing ? centsToInput(existing.amountCents) : '');
  const planState = useNativeState(existing?.plan ?? '');
  const notesState = useNativeState(existing?.notes ?? '');
  const custom = brandId === 'custom';
  const selectedBrand = custom ? undefined : (findBrandById(brandId) ?? findBrandByName(name));
  const brands = brandsForCategory(categoryFilter);
  const tiles: BrandTile[] = [
    ...brands.map((brand): BrandTile => ({ kind: 'brand', brand })),
    { kind: 'custom' },
  ];
  const tileRows = chunkTiles(tiles);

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

  const form = (
      <Form
        modifiers={[
          scrollContentBackground('hidden'),
          background(palette.background),
          frame({ maxWidth: 9999 }),
        ]}
      >
        <Section
          header={
            <HStack spacing={6}>
              <Image systemName="square.grid.2x2" size={13} color={palette.accent} />
              <Text modifiers={[font({ size: 13, weight: 'semibold' }), foregroundStyle(palette.ink)]}>
                Choose a subscription
              </Text>
            </HStack>
          }
        >
          <ScrollView axes="horizontal" showsIndicators={false}>
            <HStack spacing={8}>
              {['All', ...CATEGORIES].map((item) => (
                <Button
                  key={item}
                  onPress={() => {
                    setCategoryFilter(item);
                    if (custom && item !== 'All') setCategory(item);
                  }}
                  modifiers={[
                    buttonStyle(categoryFilter === item ? 'borderedProminent' : 'bordered'),
                    controlSize('small'),
                  ]}
                >
                  <Text
                    modifiers={[
                      font({ size: 13, weight: 'semibold' }),
                      foregroundStyle(
                        categoryFilter === item ? palette.onAccent : palette.accent,
                      ),
                    ]}
                  >
                    {item}
                  </Text>
                </Button>
              ))}
            </HStack>
          </ScrollView>

          <VStack spacing={8} alignment="leading" modifiers={[frame({ maxWidth: 9999 })]}>
            {tileRows.map((row, rowIndex) => (
              <HStack key={rowIndex} spacing={8} modifiers={[frame({ maxWidth: 9999 })]}>
                {row.map((tile) => {
                  if (tile.kind === 'custom') {
                    return (
                      <VStack
                        key="custom"
                        spacing={4}
                        alignment="center"
                        modifiers={[
                          frame({ maxWidth: 9999, minHeight: 84 }),
                          padding({ all: 8 }),
                          background(
                            custom ? palette.accentSoft : palette.surfaceAlt,
                            shapes.roundedRectangle({ cornerRadius: 14 }),
                          ),
                          onTapGesture(() => {
                            setBrandId('custom');
                            setName('');
                            setCategory(categoryFilter === 'All' ? 'Other' : categoryFilter);
                            setCustomColor(CUSTOM_BRAND_COLORS[0]);
                            setCustomImage(null);
                          }),
                        ]}
                      >
                        {custom ? (
                          <RNHostView matchContents>
                            <BrandIcon
                              name={name || 'Custom'}
                              brandId="custom"
                              brandImage={customImage}
                              brandColor={customColor}
                              size={34}
                            />
                          </RNHostView>
                        ) : (
                          <Image systemName="plus.circle.fill" size={30} color={palette.accent} />
                        )}
                        <Text
                          modifiers={[
                            font({ size: 11, weight: custom ? 'semibold' : 'regular' }),
                            foregroundStyle(custom ? palette.accent : palette.ink),
                            lineLimit(1),
                            multilineTextAlignment('center'),
                          ]}
                        >
                          Custom
                        </Text>
                      </VStack>
                    );
                  }
                  const brand = tile.brand;
                  const selected = !custom && selectedBrand?.id === brand.id;
                  return (
                    <VStack
                      key={brand.id}
                      spacing={4}
                      alignment="center"
                      modifiers={[
                        frame({ maxWidth: 9999, minHeight: 84 }),
                        padding({ all: 8 }),
                        background(
                          selected ? palette.accentSoft : palette.surfaceAlt,
                          shapes.roundedRectangle({ cornerRadius: 14 }),
                        ),
                        onTapGesture(() => chooseBrand(brand.id, brand.name, brand.category)),
                      ]}
                    >
                      <RNHostView matchContents>
                        <BrandIcon
                          name={brand.name}
                          brandId={brand.id}
                          category={brand.category}
                          size={34}
                        />
                      </RNHostView>
                      <Text
                        modifiers={[
                          font({ size: 11, weight: selected ? 'semibold' : 'regular' }),
                          foregroundStyle(selected ? palette.accent : palette.ink),
                          lineLimit(2),
                          multilineTextAlignment('center'),
                        ]}
                      >
                        {brand.name}
                      </Text>
                    </VStack>
                  );
                })}
                {Array.from({ length: 3 - row.length }).map((_, index) => (
                  <VStack
                    key={`empty-${index}`}
                    spacing={0}
                    modifiers={[frame({ maxWidth: 9999, minHeight: 84 })]}
                  >
                    {null}
                  </VStack>
                ))}
              </HStack>
            ))}
          </VStack>

          {custom ? (
            <VStack
              spacing={10}
              alignment="leading"
              modifiers={[
                frame({ maxWidth: 9999 }),
                padding({ all: 12 }),
                background(palette.surfaceAlt, shapes.roundedRectangle({ cornerRadius: 16 })),
              ]}
            >
              <HStack spacing={12}>
                <RNHostView matchContents>
                  <BrandIcon
                    name={name || 'Custom'}
                    brandId="custom"
                    brandImage={customImage}
                    brandColor={customColor}
                    size={46}
                  />
                </RNHostView>
                <VStack spacing={2} alignment="leading">
                  <Text modifiers={[font({ size: 14, weight: 'semibold' }), foregroundStyle(palette.ink)]}>
                    Custom provider
                  </Text>
                  <Text modifiers={[font({ size: 12 }), foregroundStyle(palette.muted)]}>
                    Add a photo and pick a tile color.
                  </Text>
                </VStack>
              </HStack>
              <HStack spacing={8}>
                <Button
                  label={customImage ? 'Change image' : 'Choose image'}
                  systemImage="photo"
                  onPress={async () => {
                    const uri = await pickBrandImage();
                    if (uri) setCustomImage(uri);
                  }}
                  modifiers={[buttonStyle('bordered'), controlSize('small')]}
                />
                {customImage ? (
                  <Button
                    label="Remove"
                    role="destructive"
                    onPress={() => setCustomImage(null)}
                    modifiers={[buttonStyle('plain'), controlSize('small')]}
                  />
                ) : null}
              </HStack>
              <HStack spacing={10}>
                {CUSTOM_BRAND_COLORS.map((color) => (
                  <Image
                    key={color}
                    systemName={customColor === color ? 'checkmark.circle.fill' : 'circle.fill'}
                    size={24}
                    color={color}
                    onPress={() => setCustomColor(color)}
                  />
                ))}
              </HStack>
            </VStack>
          ) : null}
        </Section>

        <Section
          header={
            <HStack spacing={6}>
              <Image systemName="info.circle" size={13} color={palette.accent} />
              <Text modifiers={[font({ size: 13, weight: 'semibold' }), foregroundStyle(palette.ink)]}>
                Details
              </Text>
            </HStack>
          }
        >
          <TextField
            placeholder={custom ? 'Provider name' : 'Name'}
            text={nameState}
            onTextChange={setName}
          />
          <TextField
            placeholder="Amount"
            text={amountState}
            onTextChange={setAmount}
            modifiers={[keyboardType('decimal-pad')]}
          />
          <TextField
            placeholder="Plan or tag (optional)"
            text={planState}
            onTextChange={setPlan}
          />
          {isEdit ? (
            <Picker
              label="Currency"
              selection={currency}
              onSelectionChange={(value) => setCurrency(String(value))}
              modifiers={[pickerStyle('menu')]}
            >
              {CURRENCIES.map((item) => (
                <Text key={item} modifiers={[tag(item)]}>
                  {CURRENCY_LABELS[item]}
                </Text>
              ))}
            </Picker>
          ) : null}
          <Picker
            label="Billing cycle"
            selection={billingCycle}
            onSelectionChange={(value) => setBillingCycle(value as BillingCycle)}
            modifiers={[pickerStyle('menu')]}
          >
            {BILLING_CYCLES.map((cycle) => (
              <Text key={cycle} modifiers={[tag(cycle)]}>
                {CYCLE_LABELS[cycle]}
              </Text>
            ))}
          </Picker>
          <Picker
            label="Category"
            selection={category}
            onSelectionChange={(value) => setCategory(String(value))}
            modifiers={[pickerStyle('menu')]}
          >
            {CATEGORIES.map((item) => (
              <Text key={item} modifiers={[tag(item)]}>
                {item}
              </Text>
            ))}
          </Picker>
        </Section>

        <Section
          header={
            <HStack spacing={6}>
              <Image systemName="calendar" size={13} color={palette.accent} />
              <Text modifiers={[font({ size: 13, weight: 'semibold' }), foregroundStyle(palette.ink)]}>
                Renewal
              </Text>
            </HStack>
          }
        >
          <DatePicker
            title="Next renewal"
            selection={parseISODate(nextRenewalDate)}
            displayedComponents={['date']}
            onDateChange={(date) => setNextRenewalDate(toISODate(date))}
          />
          {isEdit ? (
            <Picker
              label="Reminder"
              selection={reminderMode}
              onSelectionChange={(value) => setReminderMode(value as typeof reminderMode)}
              modifiers={[pickerStyle('menu')]}
            >
              {REMINDER_MODE_VALUES.map((mode) => (
                <Text key={mode} modifiers={[tag(mode)]}>
                  {REMINDER_MODE_LABELS[mode]}
                </Text>
              ))}
            </Picker>
          ) : null}
        </Section>

        {isEdit ? (
          <Section
            header={
              <HStack spacing={6}>
                <Image systemName="note.text" size={13} color={palette.accent} />
                <Text modifiers={[font({ size: 13, weight: 'semibold' }), foregroundStyle(palette.ink)]}>
                  Notes
                </Text>
              </HStack>
            }
          >
            <TextField
              placeholder="Optional notes"
              text={notesState}
              onTextChange={setNotes}
              axis="vertical"
              modifiers={[lineLimit(4)]}
            />
          </Section>
        ) : null}

        <Section>
          {error ? (
            <Text modifiers={[font({ size: 13 }), foregroundStyle(palette.danger)]}>{error}</Text>
          ) : null}
          <IosPrimaryButton
            label={isEdit ? 'Save changes' : 'Add subscription'}
            systemImage="checkmark"
            large
            onPress={handleSave}
          />
        </Section>
      </Form>
  );

  return (
    <IosHost>
      {isEdit ? (
        form
      ) : (
        <VStack spacing={0} modifiers={[frame({ maxWidth: 9999 })]}>
          <IosSheetHeader title="Add subscription" onClose={() => router.back()} />
          {form}
        </VStack>
      )}
    </IosHost>
  );
}
