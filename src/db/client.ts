import { drizzle } from 'drizzle-orm/expo-sqlite';
import { openDatabaseSync } from 'expo-sqlite';
import * as schema from './schema';

export const DATABASE_NAME = 'proyecto7.db';

export const sqlite = openDatabaseSync(DATABASE_NAME);

// Garantizar integridad referencial y mejor rendimiento de lectura/escritura en SQLite local.
sqlite.execSync('PRAGMA foreign_keys = ON; PRAGMA journal_mode = WAL;');

export const db = drizzle(sqlite, { schema });
