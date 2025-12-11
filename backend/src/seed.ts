// src/seed.ts
import { v4 as uuidv4 } from 'uuid';
import { initDb, bulkInsert } from './storage';
import { parseDiagnosticLine, DiagnosticEvent } from './parser';

async function seed() {
  await initDb();

  const rawLogs = [
    "[2025-12-12 09:30:00] [VEHICLE_ID:1111] [ERROR] [CODE:U0500] [Transmission fault]",
    "[2025-12-12 09:32:00] [VEHICLE_ID:2222] [WARN] [CODE:P0101] [Mass airflow sensor warning]",
    "[2025-12-12 09:33:00] [VEHICLE_ID:2222] [ERROR] [CODE:P0300] [Random misfire detected]",
    "[2025-12-12 09:34:00] [VEHICLE_ID:2222] [WARN] [CODE:P0101] [Mass airflow sensor warning]",
    "[2025-12-12 09:35:00] [VEHICLE_ID:1111] [INFO] [CODE:EVT03] [Battery check completed]",
    "[2025-12-12 09:36:00] [VEHICLE_ID:2222] [ERROR] [CODE:P0300] [Random misfire detected]",
  ];

  const events: DiagnosticEvent[] = rawLogs
    .map(line => parseDiagnosticLine(line))
    .filter((e): e is DiagnosticEvent => e !== null) // filter nulls and assert type
    .map(e => ({
      ...e,
      id: uuidv4(), // add unique id
    }));

  await bulkInsert(events);
  console.log('Seed data inserted:', events.length);
}

seed();
