// backend/src/storage.ts
import sqlite3 from 'sqlite3';
import { open, Database } from 'sqlite';
import { DiagnosticEvent } from './parser';

let db: Database<sqlite3.Database, sqlite3.Statement>;

export async function initDb() {
  db = await open({
    filename: 'fleet.db',
    driver: sqlite3.Database
  });

  await db.exec(`
    CREATE TABLE IF NOT EXISTS events (
      id TEXT PRIMARY KEY,
      timestamp TEXT,
      vehicleId TEXT,
      level TEXT,
      code TEXT,
      message TEXT
    )
  `);
}

export async function insertEvent(e: DiagnosticEvent) {
  await db.run(
    'INSERT INTO events (id, timestamp, vehicleId, level, code, message) VALUES (?, ?, ?, ?, ?, ?)',
    e.id, e.timestamp, e.vehicleId, e.level, e.code, e.message
  );
}

export async function bulkInsert(events: DiagnosticEvent[]) {
  const insert = await db.prepare(
    'INSERT INTO events (id, timestamp, vehicleId, level, code, message) VALUES (?, ?, ?, ?, ?, ?)'
  );

  try {
    await db.run('BEGIN TRANSACTION');
    for (const e of events) {
      await insert.run(e.id, e.timestamp, e.vehicleId, e.level, e.code, e.message);
    }
    await db.run('COMMIT');
  } catch (err) {
    await db.run('ROLLBACK');
    throw err;
  } finally {
    await insert.finalize();
  }
}

export async function queryEvents(options: {
  vehicle?: string;
  code?: string;
  level?: string;
  from?: string;
  to?: string;
  limit?: number;
  offset?: number;
}) {
  const conditions: string[] = [];
  const params: any[] = [];

  if (options.vehicle) { conditions.push('vehicleId=?'); params.push(options.vehicle); }
  if (options.code) { conditions.push('code=?'); params.push(options.code); }
  if (options.level) { conditions.push('level=?'); params.push(options.level); }
  if (options.from) { conditions.push('timestamp>=?'); params.push(options.from); }
  if (options.to) { conditions.push('timestamp<=?'); params.push(options.to); }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const limit = options.limit ?? 100;
  const offset = options.offset ?? 0;

  const items = await db.all(
    `SELECT * FROM events ${where} ORDER BY timestamp DESC LIMIT ? OFFSET ?`,
    ...params, limit, offset
  );

  const totalResult = await db.get(
    `SELECT COUNT(*) as count FROM events ${where}`,
    ...params
  );

  return { total: totalResult.count, items };
}

export async function aggregateErrorsPerVehicle(from?: string, to?: string) {
  const conditions: string[] = ['level="ERROR"'];
  const params: any[] = [];

  if (from) { conditions.push('timestamp>=?'); params.push(from); }
  if (to) { conditions.push('timestamp<=?'); params.push(to); }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  return await db.all(`SELECT vehicleId, COUNT(*) as errors FROM events ${where} GROUP BY vehicleId`, ...params);
}

export async function mostFrequentCodes(from?: string, to?: string, top: number = 10) {
  const conditions: string[] = [];
  const params: any[] = [];

  if (from) { conditions.push('timestamp>=?'); params.push(from); }
  if (to) { conditions.push('timestamp<=?'); params.push(to); }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  return await db.all(
    `SELECT code, COUNT(*) as count FROM events ${where} GROUP BY code ORDER BY count DESC LIMIT ?`,
    ...params, top
  );
}

export async function vehiclesInCriticalState(threshold: number = 3, from?: string, to?: string) {
  const conditions: string[] = ['level="ERROR"'];
  const params: any[] = [];

  if (from) { conditions.push('timestamp>=?'); params.push(from); }
  if (to) { conditions.push('timestamp<=?'); params.push(to); }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const result = await db.all(
    `SELECT vehicleId, COUNT(*) as errors FROM events ${where} GROUP BY vehicleId HAVING COUNT(*) >= ?`,
    ...params, threshold
  );
  return result;
}
