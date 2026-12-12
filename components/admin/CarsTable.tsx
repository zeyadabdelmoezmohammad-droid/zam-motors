'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { Car } from '@/lib/types';
import { carTitle, formatKm, formatPrice, normalizeArabic, transmissionLabels } from '@/lib/utils';
import {
  CheckIcon,
  EyeIcon,
  PencilIcon,
  QrIcon,
  SearchIcon,
  TrashIcon,
  UndoIcon,
} from '@/components/icons';

interface CarsTableProps {
  cars: Car[];
}

type Action = 'sold' | 'hidden' | 'delete';
type PendingAction = { id: number; action: Action } | null;

export function CarsTable({ cars }: CarsTableProps) {
  const router = useRouter();
  const [pending, setPending] = useState<PendingAction>(null);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');

  const needle = normalizeArabic(query.trim());
  const visibleCars = needle
    ? cars.filter((car) =>
        normalizeArabic(`${car.brand} ${car.name} ${car.year}`).includes(needle)
      )
    : cars;

  const request = async (id: number, action: Action, options: RequestInit) => {
    setError('');
    setPending({ id, action });
    try {
      const response = await fetch(`/api/cars/${id}`, options);
      if (response.status === 401) {
        router.replace('/admin/login');
        return;
      }
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        setError(data.error || 'تعذر تنفيذ العملية، جرّب مرة أخرى');
        return;
      }
      router.refresh();
    } catch {
      setError('تعذر الاتصال بالسيرفر، تأكد من اتصالك وأعد المحاولة');
    } finally {
      setPending(null);
    }
  };

  const toggleSold = (car: Car) =>
    request(car.id, 'sold', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: car.status === 'sold' ? 'available' : 'sold' }),
    });

  const toggleHidden = (car: Car) =>
    request(car.id, 'hidden', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ hidden: !car.hidden }),
    });

  const remove = (car: Car) => {
    const confirmed = window.confirm(
      `هل أنت متأكد من حذف «${carTitle(car)}» نهائياً؟ لا يمكن التراجع عن هذه العملية.`
    );
    if (!confirmed) return;
    request(car.id, 'delete', { method: 'DELETE' });
  };

  return (
    <div className="admin-card">
      <div className="admin-card-head">
        <h2>قائمة السيارات</h2>
        <span className="muted-note">{cars.length} سيارة مسجلة</span>
      </div>

      {error && (
        <div style={{ padding: '14px 20px 0' }}>
          <div className="alert alert-error">{error}</div>
        </div>
      )}

      {cars.length === 0 ? (
        <div className="admin-empty">
          <h3>لا توجد سيارات بعد</h3>
          <p>ابدأ بإضافة أول سيارة لتظهر في المعرض للزوار.</p>
          <Link href="/admin/cars/new" className="btn btn-primary">
            إضافة سيارة جديدة
          </Link>
        </div>
      ) : (
        <>
          <div className="admin-table-tools">
            <div className="admin-search">
              <SearchIcon size={16} />
              <input
                type="search"
                placeholder="ابحث بالماركة أو الموديل أو السنة..."
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                aria-label="بحث في قائمة السيارات"
              />
            </div>
            {needle && (
              <span className="muted-note">
                {visibleCars.length} من {cars.length} سيارة مطابقة
              </span>
            )}
          </div>
          <div className="table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>السيارة</th>
                  <th>السعر</th>
                  <th>العداد</th>
                  <th>الحالة</th>
                  <th>الإجراءات</th>
                </tr>
              </thead>
              <tbody>
                {visibleCars.length === 0 && (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center', padding: '34px 16px', color: 'var(--muted)' }}>
                      لا توجد سيارات مطابقة لهذا البحث.
                    </td>
                  </tr>
                )}
                {visibleCars.map((car) => {
                const busy = pending?.id === car.id;
                return (
                  <tr key={car.id}>
                    <td>
                      <div className="table-car">
                        <img
                          src={car.images[0] || '/car-placeholder.svg'}
                          alt={carTitle(car)}
                        />
                        <div>
                          <strong>{carTitle(car)}</strong>
                          <small>
                            موديل {car.year} • {transmissionLabels[car.transmission]}
                          </small>
                        </div>
                      </div>
                    </td>
                    <td className="table-price">{formatPrice(car.price)}</td>
                    <td>{formatKm(car.kilometers)}</td>
                    <td>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                        {car.hidden ? (
                          <span className="chip chip-hidden">مخفية من الموقع</span>
                        ) : car.status === 'sold' ? (
                          <span className="chip chip-sold">تم البيع</span>
                        ) : (
                          <span className="chip chip-available">متاحة</span>
                        )}
                      </div>
                    </td>
                    <td>
                      <div className="table-actions">
                        <Link
                          href={`/admin/cars/${car.id}/edit`}
                          className="table-action"
                          title="تعديل المواصفات والأسعار"
                          aria-label={`تعديل ${carTitle(car)}`}
                        >
                          <PencilIcon size={15} />
                          تعديل
                        </Link>
                        <Link
                          href={`/admin/cars/${car.id}/qr`}
                          className="table-action"
                          title="QR للطباعة ووضعه على السيارة"
                          aria-label={`QR لسيارة ${carTitle(car)}`}
                        >
                          <QrIcon size={15} />
                          QR
                        </Link>
                        <button
                          type="button"
                          className={`table-action ${car.status === 'sold' ? 'is-revert' : 'is-sold'}`}
                          onClick={() => toggleSold(car)}
                          disabled={busy}
                          title={car.status === 'sold' ? 'إرجاع للبيع' : 'تحديد كمباعة'}
                          aria-label={
                            car.status === 'sold'
                              ? `إرجاع ${carTitle(car)} للبيع`
                              : `تحديد ${carTitle(car)} كمباعة`
                          }
                        >
                          {car.status === 'sold' ? <UndoIcon size={15} /> : <CheckIcon size={15} />}
                          {car.status === 'sold' ? 'إرجاع للبيع' : 'تم البيع'}
                        </button>
                        <button
                          type="button"
                          className="table-action"
                          onClick={() => toggleHidden(car)}
                          disabled={busy}
                          title={car.hidden ? 'إظهار في الموقع' : 'إخفاء من الموقع'}
                          aria-label={
                            car.hidden ? `إظهار ${carTitle(car)}` : `إخفاء ${carTitle(car)}`
                          }
                        >
                          <EyeIcon size={15} />
                          {car.hidden ? 'إظهار' : 'إخفاء'}
                        </button>
                        <button
                          type="button"
                          className="table-action is-danger"
                          onClick={() => remove(car)}
                          disabled={busy}
                          title="حذف السيارة نهائياً"
                          aria-label={`حذف ${carTitle(car)}`}
                        >
                          <TrashIcon size={15} />
                          حذف
                        </button>
                      </div>
                    </td>
                  </tr>
                );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
