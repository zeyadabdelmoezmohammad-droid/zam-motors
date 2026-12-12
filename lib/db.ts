import fs from 'node:fs';
import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { DB_FILE, DATA_DIR, UPLOAD_DIR } from './paths';
import { SEED_CARS } from './seed-data';
import { hashPassword } from './password';
import type { Car, CarInput, CarStatus } from './types';

type Row = Record<string, unknown>;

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

const globalForDb = globalThis as unknown as { __showroomDb?: DatabaseSync };

export function getDb(): DatabaseSync {
  if (globalForDb.__showroomDb) return globalForDb.__showroomDb;

  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });

  const db = new DatabaseSync(DB_FILE);
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS cars (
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
    );
    CREATE TABLE IF NOT EXISTS car_images (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      car_id INTEGER NOT NULL REFERENCES cars(id) ON DELETE CASCADE,
      url TEXT NOT NULL,
      position INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_car_images_car ON car_images(car_id);
  `);

  seedIfNeeded(db);

  globalForDb.__showroomDb = db;
  return db;
}

function seedIfNeeded(db: DatabaseSync) {
  const seeded = db.prepare(`SELECT value FROM settings WHERE key = 'seeded'`).get() as Row | undefined;
  if (seeded) return;

  const defaults: Array<[string, string]> = [
    ['whatsapp', process.env.WHATSAPP_NUMBER || '201553456382'],
    ['admin_username', process.env.ADMIN_USERNAME || 'زياد'],
    ['admin_password_hash', hashPassword(process.env.ADMIN_PASSWORD || 'زياد77')],
    ['auth_secret', crypto.randomBytes(32).toString('hex')],
    ['seeded', '1'],
  ];
  const insertSetting = db.prepare('INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)');
  for (const [key, value] of defaults) insertSetting.run(key, value);

  db.exec('BEGIN');
  try {
    const now = Date.now();
    SEED_CARS.forEach((car, index) => {
      insertCar(db, car, now - index * 86_400_000);
    });
    db.exec('COMMIT');
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}

function insertCar(db: DatabaseSync, input: CarInput, createdAt: number): number {
  const result = db
    .prepare(
      `INSERT INTO cars
        (brand, name, year, price, kilometers, transmission, fuel, paint, color, engine, description, notes, status, hidden, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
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
      createdAt
    );
  const id = Number(result.lastInsertRowid);
  const insertImage = db.prepare('INSERT INTO car_images (car_id, url, position) VALUES (?, ?, ?)');
  input.images.forEach((url, index) => insertImage.run(id, url, index));
  return id;
}

function toCar(row: CarRow, images: string[]): Car {
  return {
    id: row.id,
    brand: row.brand,
    name: row.name,
    year: row.year,
    price: row.price,
    kilometers: row.kilometers,
    transmission: row.transmission,
    fuel: row.fuel,
    paint: row.paint,
    color: row.color,
    engine: row.engine,
    description: row.description,
    notes: row.notes,
    status: row.status,
    hidden: Boolean(row.hidden),
    createdAt: row.created_at,
    images,
  };
}

function imagesByCar(db: DatabaseSync, ids: number[]): Map<number, string[]> {
  const map = new Map<number, string[]>();
  if (ids.length === 0) return map;
  const rows = db
    .prepare('SELECT car_id, url FROM car_images ORDER BY position ASC, id ASC')
    .all() as Array<{ car_id: number; url: string }>;
  for (const row of rows) {
    if (!ids.includes(row.car_id)) continue;
    const list = map.get(row.car_id) ?? [];
    list.push(row.url);
    map.set(row.car_id, list);
  }
  return map;
}

export function listCars(includeHidden = false): Car[] {
  const db = getDb();
  const rows = (
    includeHidden
      ? db.prepare('SELECT * FROM cars ORDER BY created_at DESC, id DESC').all()
      : db.prepare('SELECT * FROM cars WHERE hidden = 0 ORDER BY created_at DESC, id DESC').all()
  ) as unknown as CarRow[];
  const images = imagesByCar(db, rows.map((row) => row.id));
  return rows.map((row) => toCar(row, images.get(row.id) ?? []));
}

export function getCar(id: number): Car | null {
  const db = getDb();
  const row = db.prepare('SELECT * FROM cars WHERE id = ?').get(id) as CarRow | undefined;
  if (!row) return null;
  const images = db
    .prepare('SELECT url FROM car_images WHERE car_id = ? ORDER BY position ASC, id ASC')
    .all(id) as Array<{ url: string }>;
  return toCar(row, images.map((image) => image.url));
}

export function createCar(input: CarInput): Car {
  const db = getDb();
  db.exec('BEGIN');
  let id: number;
  try {
    id = insertCar(db, input, Date.now());
    db.exec('COMMIT');
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
  return getCar(id) as Car;
}

export function updateCar(id: number, input: CarInput): Car | null {
  const db = getDb();
  const existing = getCar(id);
  if (!existing) return null;

  db.exec('BEGIN');
  try {
    db.prepare(
      `UPDATE cars SET
        brand = ?, name = ?, year = ?, price = ?, kilometers = ?, transmission = ?, fuel = ?,
        paint = ?, color = ?, engine = ?, description = ?, notes = ?, status = ?, hidden = ?
       WHERE id = ?`
    ).run(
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
      id
    );
    db.prepare('DELETE FROM car_images WHERE car_id = ?').run(id);
    const insertImage = db.prepare('INSERT INTO car_images (car_id, url, position) VALUES (?, ?, ?)');
    input.images.forEach((url, index) => insertImage.run(id, url, index));
    db.exec('COMMIT');
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
  return getCar(id);
}

export function updateCarFlags(id: number, flags: { status?: CarStatus; hidden?: boolean }): boolean {
  const car = getCar(id);
  if (!car) return false;
  const db = getDb();
  const status = flags.status ?? car.status;
  const hidden = flags.hidden ?? car.hidden;
  db.prepare('UPDATE cars SET status = ?, hidden = ? WHERE id = ?').run(status, hidden ? 1 : 0, id);
  return true;
}

export function deleteCar(id: number): boolean {
  const result = getDb().prepare('DELETE FROM cars WHERE id = ?').run(id);
  return Number(result.changes) > 0;
}

export function getSetting(key: string, fallback = ''): string {
  const row = getDb().prepare('SELECT value FROM settings WHERE key = ?').get(key) as
    | { value: string }
    | undefined;
  return row?.value ?? fallback;
}

export function setSetting(key: string, value: string) {
  getDb()
    .prepare(
      'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value'
    )
    .run(key, value);
}
