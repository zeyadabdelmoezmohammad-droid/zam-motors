import type { Transmission, Car } from './types';

export const transmissionLabels: Record<Transmission, string> = {
  automatic: 'أوتوماتيك',
  manual: 'مانيوال',
};

export function formatNumber(value: number): string {
  return value.toLocaleString('en-US');
}

export function formatPrice(price: number): string {
  return `${formatNumber(price)} جنيه`;
}

export function formatKm(km: number): string {
  return `${formatNumber(km)} كم`;
}

export function normalizeArabic(value: string): string {
  return value
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/\s+/g, ' ')
    .trim();
}

export function normalizeWhatsApp(input: string): string {
  let digits = (input || '').replace(/\D/g, '');
  if (digits.startsWith('00')) digits = digits.slice(2);
  if (digits.startsWith('0')) digits = `20${digits.slice(1)}`;
  return digits;
}

export function formatWhatsApp(raw: string): string {
  const digits = normalizeWhatsApp(raw);
  if (!digits) return '';
  return `+${digits}`;
}

export function buildWhatsAppLink(
  whatsapp: string,
  car: Pick<Car, 'brand' | 'name' | 'year' | 'price'>
): string {
  const digits = normalizeWhatsApp(whatsapp);
  const number = digits || '201553456382';
  const message = `السلام عليكم، أستفسر عن سيارة ${car.brand} ${car.name} موديل ${car.year} المعروضة بسعر ${formatPrice(car.price)}.`;
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

export function carTitle(car: Pick<Car, 'brand' | 'name'>): string {
  return `${car.brand} ${car.name}`.trim();
}

export function buildMapEmbed(address: string, mapLink = ''): string | null {
  let query = '';

  if (mapLink) {
    const coords = mapLink.match(/@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/);
    if (coords) {
      query = `${coords[1]},${coords[2]}`;
    } else {
      try {
        const url = new URL(mapLink);
        query = url.searchParams.get('q') || url.searchParams.get('query') || '';
      } catch {
        // ليس رابطًا؛ نستخدم النص كما هو
      }
      if (!query && !/^https?:/i.test(mapLink)) query = mapLink.trim();
    }
  }

  if (!query) query = address.trim();
  if (!query) return null;

  return `https://maps.google.com/maps?q=${encodeURIComponent(query)}&z=15&output=embed`;
}
