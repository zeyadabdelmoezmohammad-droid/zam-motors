'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Car } from '@/lib/types';
import { carTitle, normalizeArabic, normalizeWhatsApp } from '@/lib/utils';
import { copyText } from '@/lib/clipboard';
import { CarIcon, CloseIcon, EyeOffIcon, HeartIcon } from '@/components/icons';
import { FilterBar, type Filters } from './FilterBar';
import { CarCard } from './CarCard';
import { CarModal } from './CarModal';

const FAVORITES_KEY = 'zam:favorites';

const defaultFilters: Filters = {
  q: '',
  brand: '',
  year: '',
  transmission: '',
  fuel: '',
  maxKm: '',
  min: '',
  max: '',
  sort: 'newest',
};

const transmissionText: Record<string, string> = {
  automatic: 'أوتوماتيك',
  manual: 'مانيوال',
};

function readFavorites(): Set<number> {
  try {
    const raw = window.localStorage.getItem(FAVORITES_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return new Set();
    return new Set(parsed.filter((id): id is number => typeof id === 'number'));
  } catch {
    return new Set();
  }
}

interface Chip {
  key: string;
  label: string;
  clear: () => void;
}

export function Showroom({ cars, whatsapp }: { cars: Car[]; whatsapp: string }) {
  const [filters, setFilters] = useState<Filters>(defaultFilters);
  const [favorites, setFavorites] = useState<Set<number>>(() => new Set());
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [hideSold, setHideSold] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [toast, setToast] = useState('');
  const [ready, setReady] = useState(false);
  const toastTimer = useRef<number | undefined>(undefined);

  const showToast = (message: string) => {
    setToast(message);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(''), 2800);
  };

  useEffect(() => {
    setFavorites(readFavorites());
    const param = Number(new URLSearchParams(window.location.search).get('car'));
    if (param && cars.some((car) => car.id === param)) setSelectedId(param);
    setReady(true);
    return () => window.clearTimeout(toastTimer.current);
  }, [cars]);

  useEffect(() => {
    if (!ready) return;
    const url = new URL(window.location.href);
    if (selectedId) url.searchParams.set('car', String(selectedId));
    else url.searchParams.delete('car');
    window.history.replaceState(null, '', url.toString());
  }, [selectedId, ready]);

  const brands = useMemo(
    () => Array.from(new Set(cars.map((car) => car.brand))).sort((a, b) => a.localeCompare(b, 'ar')),
    [cars]
  );

  const years = useMemo(
    () => Array.from(new Set(cars.map((car) => car.year))).sort((a, b) => b - a),
    [cars]
  );

  const fieldFiltersActive = Boolean(
    filters.q ||
      filters.brand ||
      filters.year ||
      filters.transmission ||
      filters.fuel ||
      filters.maxKm ||
      filters.min ||
      filters.max
  );

  const filteredCars = useMemo(() => {
    const query = normalizeArabic(filters.q);
    const min = filters.min ? Number(filters.min) : null;
    const max = filters.max ? Number(filters.max) : null;
    const maxKm = filters.maxKm ? Number(filters.maxKm) : null;

    const result = cars.filter((car) => {
      if (hideSold && car.status === 'sold') return false;
      if (favoritesOnly && !favorites.has(car.id)) return false;
      if (filters.brand && car.brand !== filters.brand) return false;
      if (filters.year && car.year !== Number(filters.year)) return false;
      if (filters.transmission && car.transmission !== filters.transmission) return false;
      if (filters.fuel && car.fuel !== filters.fuel) return false;
      if (maxKm !== null && car.kilometers > maxKm) return false;
      if (min !== null && car.price < min) return false;
      if (max !== null && car.price > max) return false;
      if (
        query &&
        !normalizeArabic(`${car.brand} ${car.name} ${car.color} ${car.year}`).includes(query)
      ) {
        return false;
      }
      return true;
    });

    if (filters.sort === 'price-asc') result.sort((a, b) => a.price - b.price);
    else if (filters.sort === 'price-desc') result.sort((a, b) => b.price - a.price);
    else if (filters.sort === 'km-asc') result.sort((a, b) => a.kilometers - b.kilometers);
    else result.sort((a, b) => b.createdAt - a.createdAt || b.id - a.id);

    return result;
  }, [cars, filters, favorites, favoritesOnly, hideSold]);

  const updateFilters = (patch: Partial<Filters>) => {
    setFilters((current) => ({ ...current, ...patch }));
  };

  const resetFilters = () => setFilters(defaultFilters);

  const resetAll = () => {
    setFilters(defaultFilters);
    setFavoritesOnly(false);
    setHideSold(false);
  };

  const toggleFavorite = (id: number) => {
    setFavorites((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      try {
        window.localStorage.setItem(FAVORITES_KEY, JSON.stringify([...next]));
      } catch {
        showToast('تعذّر حفظ المفضلة في هذا المتصفح');
      }
      return next;
    });
  };

  const shareCar = useCallback(async (car: Car) => {
    const title = carTitle(car);
    const url = `${window.location.origin}/?car=${car.id}`;
    const text = `${title} موديل ${car.year} — معرض Z@M MOTORS`;
    if (typeof navigator.share === 'function' && navigator.maxTouchPoints > 0) {
      try {
        await navigator.share({ title, text, url });
        return;
      } catch (error) {
        if ((error as Error).name === 'AbortError') return;
      }
    }
    const copied = await copyText(url);
    showToast(
      copied ? 'تم نسخ رابط السيارة — شاركه مع من تحب' : 'تعذّر نسخ الرابط تلقائيًا'
    );
  }, []);

  const chips = useMemo<Chip[]>(() => {
    const list: Chip[] = [];
    if (favoritesOnly) {
      list.push({ key: 'fav', label: 'المفضلة', clear: () => setFavoritesOnly(false) });
    }
    if (hideSold) {
      list.push({ key: 'sold', label: 'بدون المباع', clear: () => setHideSold(false) });
    }
    if (filters.q.trim()) {
      list.push({
        key: 'q',
        label: `بحث: ${filters.q.trim()}`,
        clear: () => updateFilters({ q: '' }),
      });
    }
    if (filters.brand) {
      list.push({
        key: 'brand',
        label: `الماركة: ${filters.brand}`,
        clear: () => updateFilters({ brand: '' }),
      });
    }
    if (filters.year) {
      list.push({
        key: 'year',
        label: `موديل ${filters.year}`,
        clear: () => updateFilters({ year: '' }),
      });
    }
    if (filters.transmission) {
      list.push({
        key: 'gear',
        label: transmissionText[filters.transmission] ?? filters.transmission,
        clear: () => updateFilters({ transmission: '' }),
      });
    }
    if (filters.fuel) {
      list.push({ key: 'fuel', label: filters.fuel, clear: () => updateFilters({ fuel: '' }) });
    }
    if (filters.maxKm) {
      list.push({
        key: 'km',
        label: `حتى ${Number(filters.maxKm).toLocaleString('en-US')} كم`,
        clear: () => updateFilters({ maxKm: '' }),
      });
    }
    if (filters.min || filters.max) {
      const from = filters.min ? Number(filters.min).toLocaleString('en-US') : '0';
      const to = filters.max ? Number(filters.max).toLocaleString('en-US') : '∞';
      list.push({
        key: 'price',
        label: `السعر: ${from} — ${to} جنيه`,
        clear: () => updateFilters({ min: '', max: '' }),
      });
    }
    return list;
  }, [favoritesOnly, hideSold, filters]);

  const selectedCar = useMemo(
    () => cars.find((car) => car.id === selectedId) ?? null,
    [cars, selectedId]
  );

  const waDigits = normalizeWhatsApp(whatsapp);

  return (
    <section className="showroom" id="cars">
      <div className="container">
        <FilterBar
          filters={filters}
          brands={brands}
          years={years}
          hasFilters={fieldFiltersActive}
          resultCount={filteredCars.length}
          totalCount={cars.length}
          onChangeFilters={updateFilters}
          onReset={resetFilters}
        />

        <div className="results-head">
          <h2>
            السيارات المتاحة
            <span className="results-count">{filteredCars.length}</span>
          </h2>
          <div className="results-tools">
            <button
              type="button"
              className={`tool-toggle${favoritesOnly ? ' is-active' : ''}`}
              onClick={() => setFavoritesOnly((value) => !value)}
              aria-pressed={favoritesOnly}
            >
              <HeartIcon size={17} filled={favoritesOnly} />
              المفضلة
              {favorites.size > 0 && <span className="tool-badge">{favorites.size}</span>}
            </button>
            <button
              type="button"
              className={`tool-toggle${hideSold ? ' is-active' : ''}`}
              onClick={() => setHideSold((value) => !value)}
              aria-pressed={hideSold}
            >
              <EyeOffIcon size={17} />
              إخفاء المباع
            </button>
            <label className="sort-label" htmlFor="sort">
              ترتيب حسب
            </label>
            <select
              id="sort"
              className="select sort-select"
              value={filters.sort}
              onChange={(event) => updateFilters({ sort: event.target.value as Filters['sort'] })}
            >
              <option value="newest">الأحدث</option>
              <option value="price-asc">السعر: من الأقل للأعلى</option>
              <option value="price-desc">السعر: من الأعلى للأقل</option>
              <option value="km-asc">العداد: من الأقل للأعلى</option>
            </select>
          </div>
        </div>

        {chips.length > 0 && (
          <div className="filter-chips">
            {chips.map((chip) => (
              <button
                key={chip.key}
                type="button"
                className="filter-chip"
                onClick={chip.clear}
                aria-label={`إزالة فلتر ${chip.label}`}
              >
                {chip.label}
                <CloseIcon size={13} />
              </button>
            ))}
            <button type="button" className="filter-chip is-clear" onClick={resetAll}>
              مسح الكل
            </button>
          </div>
        )}

        {filteredCars.length > 0 ? (
          <div className="cars-grid">
            {filteredCars.map((car) => (
              <CarCard
                key={car.id}
                car={car}
                whatsapp={whatsapp}
                isFavorite={favorites.has(car.id)}
                onToggleFavorite={() => toggleFavorite(car.id)}
                onShare={() => shareCar(car)}
                onDetails={() => setSelectedId(car.id)}
              />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <span className="empty-icon">
              {favoritesOnly ? <HeartIcon size={44} /> : <CarIcon size={44} />}
            </span>
            <h3>{favoritesOnly ? 'لا توجد سيارات في المفضلة بعد' : 'لا توجد سيارات مطابقة للبحث'}</h3>
            <p>
              {favoritesOnly
                ? 'اضغط على القلب في أي سيارة تعجبك، وهتلاقيها هنا في أي وقت.'
                : 'جرّب تغيير كلمات البحث أو إزالة بعض الفلاتر لعرض المزيد من السيارات.'}
            </p>
            <button type="button" className="btn btn-primary" onClick={resetAll}>
              <CloseIcon size={17} />
              إزالة كل الفلاتر
            </button>
          </div>
        )}
      </div>

      {waDigits && (
        <a
          className="floating-wa"
          href={`https://wa.me/${waDigits}?text=${encodeURIComponent(
            'السلام عليكم، أستفسر عن السيارات المعروضة في معرض Z@M MOTORS.'
          )}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="تواصل معنا عبر واتساب"
        >
          <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M12.04 2c-5.5 0-9.96 4.46-9.96 9.95 0 1.75.46 3.46 1.32 4.97L2 22l5.23-1.37a9.9 9.9 0 0 0 4.81 1.23h.01c5.5 0 9.96-4.46 9.96-9.95 0-2.66-1.04-5.16-2.92-7.04A9.9 9.9 0 0 0 12.04 2Zm0 18.17h-.01a8.2 8.2 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.05-.2-.31a8.24 8.24 0 0 1-1.26-4.35 8.27 8.27 0 0 1 8.25-8.25c2.2 0 4.27.86 5.83 2.42a8.2 8.2 0 0 1 2.41 5.84 8.27 8.27 0 0 1-8.24 8.21Zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.13-.16.24-.64.8-.79.97-.14.16-.29.18-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.24-1.47-1.38-1.72-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.12-.14.16-.25.25-.41.08-.16.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.43h-.48c-.16 0-.43.06-.66.31-.22.25-.86.85-.86 2.07 0 1.22.89 2.4 1.01 2.56.12.16 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.15-1.18-.06-.1-.23-.16-.48-.28Z" />
          </svg>
        </a>
      )}

      {selectedCar && (
        <CarModal
          key={selectedCar.id}
          car={selectedCar}
          whatsapp={whatsapp}
          isFavorite={favorites.has(selectedCar.id)}
          onToggleFavorite={() => toggleFavorite(selectedCar.id)}
          onShare={() => shareCar(selectedCar)}
          onClose={() => setSelectedId(null)}
        />
      )}

      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
    </section>
  );
}
