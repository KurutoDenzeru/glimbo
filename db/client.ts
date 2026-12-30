import { openDatabaseAsync, openDatabaseSync, type SQLiteDatabase } from 'expo-sqlite';
import { Platform } from 'react-native';

let database: SQLiteDatabase | null = null;
let pending: Promise<void> | null = null;

export function getDb(): SQLiteDatabase {
  if (!database) throw new Error('Database is not ready.');
  return database;
}

const SCHEMA_SQL = `
PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS subscriptions (
  id integer PRIMARY KEY AUTOINCREMENT NOT NULL,
  name text NOT NULL,
  amount_cents integer NOT NULL,
  currency text DEFAULT 'USD' NOT NULL,
  billing_cycle text NOT NULL,
  next_renewal_date text NOT NULL,
  category text DEFAULT 'Other' NOT NULL,
  plan text,
  brand_id text,
  brand_image text,
  brand_color text,
  notes text,
  status text DEFAULT 'active' NOT NULL,
  calendar_event_id text,
  reminder_mode text DEFAULT 'calendar' NOT NULL,
  created_at text NOT NULL,
  deleted_at text
);
CREATE TABLE IF NOT EXISTS price_history (
  id integer PRIMARY KEY AUTOINCREMENT NOT NULL,
  subscription_id integer NOT NULL,
  amount_cents integer NOT NULL,
  effective_date text NOT NULL,
  FOREIGN KEY (subscription_id) REFERENCES subscriptions(id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS settings (
  key text PRIMARY KEY NOT NULL,
  value text NOT NULL
);
`;

const SUBSCRIPTION_COLUMNS: [string, string][] = [
  ['plan', 'plan text'],
  ['brand_id', 'brand_id text'],
  ['brand_image', 'brand_image text'],
  ['brand_color', 'brand_color text'],
  ['deleted_at', 'deleted_at text'],
];

async function migrate(client: SQLiteDatabase): Promise<void> {
  await client.execAsync(SCHEMA_SQL);
  const columns = await client.getAllAsync<{ name: string }>('PRAGMA table_info(subscriptions)');
  const names = new Set(columns.map((column) => column.name));
  for (const [name, ddl] of SUBSCRIPTION_COLUMNS) {
    if (!names.has(name)) {
      await client.execAsync(`ALTER TABLE subscriptions ADD COLUMN ${ddl}`);
    }
  }
  await client.execAsync('PRAGMA user_version = 1');
}

export function runMigrations(): Promise<void> {
  pending ??= (async () => {
    const client =
      Platform.OS === 'web'
        ? await openDatabaseAsync('glimbo.db')
        : openDatabaseSync('glimbo.db');
    database = client;
    await migrate(client);
  })();
  return pending;
}
