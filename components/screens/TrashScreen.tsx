import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { BrandIcon } from '@/components/BrandIcon';
import { BodyText, Button, Card, IconButton, Page, SectionTitle, Segmented } from '@/components/WebUI';
import { useApp } from '@/lib/app-context';
import { confirmAction } from '@/lib/confirm';
import { formatShortDate } from '@/lib/billing';
import { formatMoney } from '@/lib/money';
import { TRASH_RETENTION_DAYS, trashRetentionLabel } from '@/lib/settings';
import { useWebColors } from '@/lib/web-theme';
import { spacing, type ThemeColors } from '@/lib/theme';

export function TrashScreen() {
  const router = useRouter();
  const colors = useWebColors();
  const {
    settings,
    trashedSubscriptions,
    updateSettings,
    restoreSubscription,
    deleteForever,
    emptyTrash,
  } = useApp();
  const styles = createStyles(colors);

  function handleEmptyTrash() {
    confirmAction(
      'Empty trash?',
      'This permanently deletes every subscription in Trash.',
      () => {
        void emptyTrash();
      },
      'Empty trash',
    );
  }

  return (
    <Page
      title="Trash"
      subtitle="Restore deleted subscriptions or remove them forever"
      onBack={() => router.back()}
    >
      <Card>
        <SectionTitle icon="time-outline">Auto delete</SectionTitle>
        <BodyText muted size={13}>
          Subscriptions in Trash are removed automatically after this period.
        </BodyText>
        <Segmented
          value={String(settings.trashRetentionDays)}
          options={TRASH_RETENTION_DAYS.map((days) => ({
            value: String(days),
            label: trashRetentionLabel(days),
          }))}
          onChange={(value) => void updateSettings({ trashRetentionDays: Number(value) })}
        />
      </Card>

      <Card>
        <View style={styles.listHeader}>
          <SectionTitle icon="trash-outline">Deleted subscriptions</SectionTitle>
          {trashedSubscriptions.length > 0 ? (
            <Button
              label="Empty trash"
              variant="danger"
              onPress={handleEmptyTrash}
            />
          ) : null}
        </View>
        {trashedSubscriptions.length === 0 ? (
          <View style={styles.empty}>
            <Ionicons name="trash-outline" size={28} color={colors.muted} />
            <BodyText weight="600">Trash is empty</BodyText>
            <BodyText muted size={13}>
              Subscriptions you move to Trash will appear here.
            </BodyText>
          </View>
        ) : (
          <View style={styles.rows}>
            {trashedSubscriptions.map((row) => {
              const deletedAt = row.deletedAt ? new Date(row.deletedAt).getTime() : Date.now();
              const expiresAt = deletedAt + settings.trashRetentionDays * 86_400_000;
              const daysLeft = Math.max(0, Math.ceil((expiresAt - Date.now()) / 86_400_000));
              return (
                <View key={row.id} style={styles.row}>
                  <BrandIcon
                    name={row.name}
                    brandId={row.brandId}
                    brandImage={row.brandImage}
                    brandColor={row.brandColor}
                    category={row.category}
                    size={40}
                  />
                  <View style={{ flex: 1, gap: 2 }}>
                    <BodyText weight="600" numberOfLines={1}>
                      {row.name}
                    </BodyText>
                    <BodyText muted size={12} numberOfLines={1}>
                      {row.category} · {formatMoney(row.amountCents, row.currency)}
                    </BodyText>
                    <BodyText muted size={11}>
                      {row.deletedAt ? `Deleted ${formatShortDate(row.deletedAt.slice(0, 10))} · ` : ''}
                      {daysLeft === 0 ? 'Deletes today' : `${daysLeft} day${daysLeft === 1 ? '' : 's'} left`}
                    </BodyText>
                  </View>
                  <View style={styles.actions}>
                    <IconButton
                      icon="arrow-undo-outline"
                      label={`Restore ${row.name}`}
                      onPress={() => void restoreSubscription(row.id)}
                    />
                    <IconButton
                      icon="trash-outline"
                      label={`Delete ${row.name} forever`}
                      tint={colors.danger}
                      onPress={() =>
                        confirmAction(
                          'Delete forever?',
                          `This permanently removes ${row.name}.`,
                          () => {
                            void deleteForever(row.id);
                          },
                          'Delete forever',
                        )
                      }
                    />
                  </View>
                </View>
              );
            })}
          </View>
        )}
      </Card>
    </Page>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    listHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: spacing.md,
    },
    empty: { alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.xl },
    rows: { gap: spacing.sm },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
      paddingVertical: spacing.sm,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.hairline,
    },
    actions: { flexDirection: 'row', gap: 6 },
  });
}
