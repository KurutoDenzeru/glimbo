import { drizzle, type ExpoSQLiteDatabase } from 'drizzle-orm/expo-sqlite';
import { migrate } from 'drizzle-orm/expo-sqlite/migrator';
import { openDatabaseAsync, openDatabaseSync, type SQLiteDatabase } from 'expo-sqlite';
import { Platform } from 'react-native';
import migrations from '@/drizzle/migrations';
import * as schema from './schema';

let database: ExpoSQLiteDatabase<typeof schema> | null = null;
let pending: Promise<void> | null = null;

export function getDb(): ExpoSQLiteDatabase<typeof schema> {
  if (!database) throw new Error('Database is not ready.');
  return database;
}

export function runMigrations(): Promise<void> {
  pending ??= (async () => {
    const client: SQLiteDatabase =
      Platform.OS === 'web'
        ? await openDatabaseAsync('glimbo.db')
        : openDatabaseSync('glimbo.db');
    database = drizzle(client, { schema });
    await migrate(database, migrations);
  })();
  return pending;
}
