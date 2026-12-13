import fs from 'node:fs';
import crypto from 'node:crypto';
import { pathToFileURL } from 'node:url';
import type { Client, Transaction } from '@libsql/client';
import { DB_FILE, DATA_DIR, UPLOAD_DIR } from './paths';
import { SEED_CARS } from './seed-data';
import { hashPassword } from './password';
import type { Car, CarInput, CarStatus } from './types';

interface CarRow {
  id: number;
  brand: string;
  name: string;
  year: number;
  price: number;
  kilometers: number;
  transmission: Car['transmission'];
  fuel: string;
  paint: string;
  color: string;
  engine: string;
  description: string;
  notes: string;
  status: CarStatus;
  hidden: number;
  created_at: number;
}

const globalForDb = globalThis as unknown as { __showroomDb?: Promise<Client> };

async function initClient(): Promise<Client> {
  const remoteUrl = process.env.TURSO_DATABASE_URL;
  let client: Client;
  if (remoteUrl) {
    const { createClient } = await import('@libsql/client/web');
    client = createClient({
      url: remoteUrl.replace(/^libsql:\/\//, 'https://'),
      authToken: process.env.TURSO_AUTH_TOKEN,
    });
  } else {
    const { createClient } = await import('@libsql/client');
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
    client = createClient({ url: pathToFileURL(DB_FILE).href });
  }
  await migrate(client);
  await seedIfNeeded(client);
  return client;
}

export function getDb(): Promise<Client> {
  if (!globalForDb.__showroomDb) {
    globalForDb.__showroomDb = initClient();
  }
  return globalForDb.__showroomDb;
}

async function migrate(client: Client) {
  await client.batch(
    [
      `CREATE TABLE IF NOT EXISTS cars (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        brand TEXT NOT NULL,
        name TEXT NOT NULL,
        year INTEGER NOT NULL,
        price INTEGER NOT NULL,
        kilometers INTEGER NOT NULL,
        transmission TEXT NOT NULL DEFAULT 'automatic',
        fuel TEXT NOT NULL DEFAULT 'بنزين',
        paint TEXT NOT NULL DEFAULT '',
        color TEXT NOT NULL DEFAULT '',
        engine TEXT NOT NULL DEFAULT '',
        description TEXT NOT NULL DEFAULT '',
        notes TEXT NOT NULL DEFAULT '',
        status TEXT NOT NULL DEFAULT 'available',
        hidden INTEGER NOT NULL DEFAULT 0,
        created_at INTEGER NOT NULL
      )`,
      `CREATE TABLE IF NOT EXISTS car_images (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        car_id INTEGER NOT NULL,
        url TEXT NOT NULL,
        position INTEGER NOT NULL DEFAULT 0
      )`,
      `CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      )`,
      `CREATE INDEX IF NOT EXISTS idx_car_images_car ON car_images(car_id)`,
    ],
    'write'
  );
}

async function seedIfNeeded(client: Client) {
  const claim = await client.execute({
    sql: `INSERT OR IGNORE INTO settings (key, value) VALUES ('seeded', '1')`,
    args: [],
  });
  if (Number(claim.rowsAffected) === 0) return;

  const defaults: Array<[string, string]> = [
    ['whatsapp', process.env.WHATSAPP_NUMBER || '201553456382'],
    ['admin_username', process.env.ADMIN_USERNAME || 'زياد'],
    ['admin_password_hash', hashPassword(process.env.ADMIN_PASSWORD || 'زياد77')],
    ['auth_secret', crypto.randomBytes(32).toString('hex')],
  ];
  for (const [key, value] of defaults) {
    await client.execute({
      sql: 'INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)',
      args: [key, value],
    });
  }

  const now = Date.now();
  for (const [index, car] of SEED_CARS.entries()) {
    await insertCar(client, car, now - index * 86_400_000);
  }
}

type Executor = Client | Transaction;

async function insertCar(db: Executor, input: CarInput, createdAt: number): Promise<number> {
  const result = await db.execute({
    sql: `INSERT INTO cars
      (brand, name, year, price, kilometers, transmission, fuel, paint, color, engine, description, notes, status, hidden, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [
      input.brand,
      input.name,
      input.year,
      input.price,
      input.kilometers,
      input.transmission,
      input.fuel,
      input.paint,
      input.color,
      input.engine,
      input.description,
      input.notes,
      input.status,
      input.hidden ? 1 : 0,
      createdAt,
    ],
  });
  const id = Number(result.lastInsertRowid);
  for (const [index, url] of input.images.entries()) {
    await db.execute({
      sql: 'INSERT INTO car_images (car_id, url, position) VALUES (?, ?, ?)',
      args: [id, url, index],
    });
  }
  return id;
}

function toCar(row: CarRow, images: string[]): Car {
  return {
    id: Number(row.id),
    brand: row.brand,
    name: row.name,
    year: Number(row.year),
    price: Number(row.price),
    kilometers: Number(row.kilometers),
    transmission: row.transmission,
    fuel: row.fuel,
    paint: row.paint,
    color: row.color,
    engine: row.engine,
    description: row.description,
    notes: row.notes,
    status: row.status,
    hidden: Boolean(row.hidden),
    createdAt: Number(row.created_at),
    images,
  };
}

async function imagesByCar(db: Client, ids: number[]): Promise<Map<number, string[]>> {
  const map = new Map<number, string[]>();
  if (ids.length === 0) return map;
  const result = await db.execute(
    'SELECT car_id, url FROM car_images ORDER BY position ASC, id ASC'
  );
  for (const row of result.rows) {
    const carId = Number(row.car_id);
    if (!ids.includes(carId)) continue;
    const list = map.get(carId) ?? [];
    list.push(String(row.url));
    map.set(carId, list);
  }
  return map;
}

export async function listCars(includeHidden = false): Promise<Car[]> {
  const db = await getDb();
  const result = await db.execute(
    includeHidden
      ? 'SELECT * FROM cars ORDER BY created_at DESC, id DESC'
      : 'SELECT * FROM cars WHERE hidden = 0 ORDER BY created_at DESC, id DESC'
  );
  const rows = result.rows as unknown as CarRow[];
  const images = await imagesByCar(db, rows.map((row) => Number(row.id)));
  return rows.map((row) => toCar(row, images.get(Number(row.id)) ?? []));
}

export async function getCar(id: number): Promise<Car | null> {
  const db = await getDb();
  const result = await db.execute({ sql: 'SELECT * FROM cars WHERE id = ?', args: [id] });
  const row = result.rows[0] as unknown as CarRow | undefined;
  if (!row) return null;
  const images = await db.execute({
    sql: 'SELECT url FROM car_images WHERE car_id = ? ORDER BY position ASC, id ASC',
    args: [id],
  });
  return toCar(
    row,
    images.rows.map((image) => String(image.url))
  );
}

export async function createCar(input: CarInput): Promise<Car> {
  const db = await getDb();
  const tx = await db.transaction('write');
  let id: number;
  try {
    id = await insertCar(tx, input, Date.now());
    await tx.commit();
  } catch (error) {
    await tx.rollback();
    throw error;
  }
  return (await getCar(id)) as Car;
}

export async function updateCar(id: number, input: CarInput): Promise<Car | null> {
  const existing = await getCar(id);
  if (!existing) return null;

  const db = await getDb();
  const tx = await db.transaction('write');
  try {
    await tx.execute({
      sql: `UPDATE cars SET
        brand = ?, name = ?, year = ?, price = ?, kilometers = ?, transmission = ?, fuel = ?,
        paint = ?, color = ?, engine = ?, description = ?, notes = ?, status = ?, hidden = ?
       WHERE id = ?`,
      args: [
        input.brand,
        input.name,
        input.year,
        input.price,
        input.kilometers,
        input.transmission,
        input.fuel,
        input.paint,
        input.color,
        input.engine,
        input.description,
        input.notes,
        input.status,
        input.hidden ? 1 : 0,
        id,
      ],
    });
    await tx.execute({ sql: 'DELETE FROM car_images WHERE car_id = ?', args: [id] });
    for (const [index, url] of input.images.entries()) {
      await tx.execute({
        sql: 'INSERT INTO car_images (car_id, url, position) VALUES (?, ?, ?)',
        args: [id, url, index],
      });
    }
    await tx.commit();
  } catch (error) {
    await tx.rollback();
    throw error;
  }
  return getCar(id);
}

export async function updateCarFlags(
  id: number,
  flags: { status?: CarStatus; hidden?: boolean }
): Promise<boolean> {
  const car = await getCar(id);
  if (!car) return false;
  const status = flags.status ?? car.status;
  const hidden = flags.hidden ?? car.hidden;
  const db = await getDb();
  await db.execute({
    sql: 'UPDATE cars SET status = ?, hidden = ? WHERE id = ?',
    args: [status, hidden ? 1 : 0, id],
  });
  return true;
}

export async function deleteCar(id: number): Promise<boolean> {
  const db = await getDb();
  const results = await db.batch(
    [
      { sql: 'DELETE FROM car_images WHERE car_id = ?', args: [id] },
      { sql: 'DELETE FROM cars WHERE id = ?', args: [id] },
    ],
    'write'
  );
  return Number(results[1]?.rowsAffected ?? 0) > 0;
}

export async function getSetting(key: string, fallback = ''): Promise<string> {
  const db = await getDb();
  const result = await db.execute({ sql: 'SELECT value FROM settings WHERE key = ?', args: [key] });
  const row = result.rows[0];
  return row ? String(row.value) : fallback;
}

export async function setSetting(key: string, value: string): Promise<void> {
  const db = await getDb();
  await db.execute({
    sql: 'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value',
    args: [key, value],
  });
}
