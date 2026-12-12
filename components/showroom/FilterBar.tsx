'use client';

import { CloseIcon, SearchIcon } from '@/components/icons';
import { FUELS } from '@/lib/types';

export type SortOption = 'newest' | 'price-asc' | 'price-desc' | 'km-asc';

export interface Filters {
  q: string;
  brand: string;
  year: string;
  transmission: string;
  fuel: string;
  maxKm: string;
  min: string;
  max: string;
  sort: SortOption;
}

interface FilterBarProps {
  filters: Filters;
  brands: string[];
  years: number[];
  hasFilters: boolean;
  resultCount: number;
  totalCount: number;
  onChangeFilters: (patch: Partial<Filters>) => void;
  onReset: () => void;
}

const KM_OPTIONS = [
  { value: '50000', label: 'حتى 50 ألف كم' },
  { value: '100000', label: 'حتى 100 ألف كم' },
  { value: '150000', label: 'حتى 150 ألف كم' },
  { value: '200000', label: 'حتى 200 ألف كم' },
];

export function FilterBar({
  filters,
  brands,
  years,
  hasFilters,
  resultCount,
  totalCount,
  onChangeFilters,
  onReset,
}: FilterBarProps) {
  const digitsOnly = (value: string) => value.replace(/[^\d]/g, '');

  return (
    <div className="filters-wrap">
      <form className="filters-card" onSubmit={(event) => event.preventDefault()}>
        <div className="filters-grid">
          <div className="field field-search">
            <label htmlFor="filter-q">ابحث عن سيارة</label>
            <div className="input-with-icon">
              <SearchIcon size={18} />
              <input
                id="filter-q"
                type="search"
                placeholder="اكتب اسم السيارة أو الموديل..."
                value={filters.q}
                onChange={(event) => onChangeFilters({ q: event.target.value })}
                autoComplete="off"
              />
            </div>
          </div>

          <div className="field field-brand">
            <label htmlFor="filter-brand">الماركة</label>
            <select
              id="filter-brand"
              className="select"
              value={filters.brand}
              onChange={(event) => onChangeFilters({ brand: event.target.value })}
            >
              <option value="">كل الماركات</option>
              {brands.map((brand) => (
                <option key={brand} value={brand}>
                  {brand}
                </option>
              ))}
            </select>
          </div>

          <div className="field field-year">
            <label htmlFor="filter-year">سنة الصنع</label>
            <select
              id="filter-year"
              className="select"
              value={filters.year}
              onChange={(event) => onChangeFilters({ year: event.target.value })}
            >
              <option value="">كل السنوات</option>
              {years.map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>
          </div>

          <div className="field field-gear">
            <label htmlFor="filter-gear">ناقل الحركة</label>
            <select
              id="filter-gear"
              className="select"
              value={filters.transmission}
              onChange={(event) => onChangeFilters({ transmission: event.target.value })}
            >
              <option value="">الكل</option>
              <option value="automatic">أوتوماتيك</option>
              <option value="manual">مانيوال</option>
            </select>
          </div>

          <div className="field field-fuel">
            <label htmlFor="filter-fuel">نوع الوقود</label>
            <select
              id="filter-fuel"
              className="select"
              value={filters.fuel}
              onChange={(event) => onChangeFilters({ fuel: event.target.value })}
            >
              <option value="">كل الأنواع</option>
              {FUELS.map((fuel) => (
                <option key={fuel} value={fuel}>
                  {fuel}
                </option>
              ))}
            </select>
          </div>

          <div className="field field-km">
            <label htmlFor="filter-km">عداد الكيلومترات</label>
            <select
              id="filter-km"
              className="select"
              value={filters.maxKm}
              onChange={(event) => onChangeFilters({ maxKm: event.target.value })}
            >
              <option value="">أي عدّاد</option>
              {KM_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div className="field field-price">
            <label>نطاق السعر (جنيه)</label>
            <div className="price-range">
              <input
                type="text"
                inputMode="numeric"
                placeholder="من"
                aria-label="أقل سعر"
                value={filters.min}
                onChange={(event) => onChangeFilters({ min: digitsOnly(event.target.value) })}
              />
              <span className="price-range-sep">—</span>
              <input
                type="text"
                inputMode="numeric"
                placeholder="إلى"
                aria-label="أعلى سعر"
                value={filters.max}
                onChange={(event) => onChangeFilters({ max: digitsOnly(event.target.value) })}
              />
            </div>
          </div>
        </div>

        <div className="filters-foot">
          <span className="filters-summary">
            {hasFilters ? (
              <>
                <strong>{resultCount}</strong> من أصل <strong>{totalCount}</strong> سيارة
              </>
            ) : (
              <>
                إجمالي <strong>{totalCount}</strong> سيارة معروضة
              </>
            )}
          </span>
          {hasFilters && (
            <button type="button" className="link-reset" onClick={onReset}>
              <CloseIcon size={15} />
              إعادة تعيين الفلاتر
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
