import { FUELS, type CarInput, type CarStatus, type Transmission } from './types';

type ParseResult = { ok: true; value: CarInput } | { ok: false; error: string };

function asString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function asNumber(value: unknown): number {
  if (typeof value === 'number') return value;
  const cleaned = String(value ?? '').replace(/,/g, '').trim();
  return cleaned ? Number(cleaned) : NaN;
}

function isValidImage(url: string): boolean {
  return (
    url.startsWith('/api/media/') ||
    url.startsWith('/seed/') ||
    url.startsWith('https://') ||
    url.startsWith('http://')
  );
}

export function parseCarInput(body: unknown): ParseResult {
  const data = (body ?? {}) as Record<string, unknown>;

  const brand = asString(data.brand).slice(0, 60);
  const name = asString(data.name).slice(0, 80);
  if (!brand) return { ok: false, error: 'ماركة السيارة مطلوبة' };
  if (!name) return { ok: false, error: 'اسم السيارة مطلوب' };

  const year = Math.trunc(asNumber(data.year));
  const currentYear = new Date().getFullYear();
  if (!Number.isFinite(year) || year < 1980 || year > currentYear + 1) {
    return { ok: false, error: 'سنة الصنع غير صحيحة' };
  }

  const price = Math.trunc(asNumber(data.price));
  if (!Number.isFinite(price) || price < 10_000 || price > 100_000_000) {
    return { ok: false, error: 'السعر غير صحيح' };
  }

  const kilometers = Math.trunc(asNumber(data.kilometers));
  if (!Number.isFinite(kilometers) || kilometers < 0 || kilometers > 2_000_000) {
    return { ok: false, error: 'عداد الكيلومترات غير صحيح' };
  }

  const transmission: Transmission = data.transmission === 'manual' ? 'manual' : 'automatic';
  const fuelRaw = asString(data.fuel);
  const fuel = (FUELS as readonly string[]).includes(fuelRaw) ? fuelRaw : 'بنزين';
  const status: CarStatus = data.status === 'sold' ? 'sold' : 'available';
  const hidden = data.hidden === true || data.hidden === 'true' || data.hidden === 1;

  const images = Array.isArray(data.images)
    ? Array.from(
        new Set(
          data.images
            .filter((image): image is string => typeof image === 'string' && isValidImage(image))
            .slice(0, 12)
        )
      )
    : [];

  return {
    ok: true,
    value: {
      brand,
      name,
      year,
      price,
      kilometers,
      transmission,
      fuel,
      paint: asString(data.paint).slice(0, 60),
      color: asString(data.color).slice(0, 60),
      engine: asString(data.engine).slice(0, 60),
      description: asString(data.description).slice(0, 4000),
      notes: asString(data.notes).slice(0, 2000),
      status,
      hidden,
      images,
    },
  };
}
