'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import type { Car, CarStatus, Transmission } from '@/lib/types';
import { FUELS, PAINT_OPTIONS } from '@/lib/types';
import { ImageManager } from './ImageManager';
import {
  CarIcon,
  ChevronIcon,
  CheckIcon,
  ImageIcon,
  InfoIcon,
  SettingsIcon,
} from '@/components/icons';

interface CarFormProps {
  mode: 'create' | 'edit';
  car?: Car;
}

interface FormValues {
  brand: string;
  name: string;
  year: string;
  price: string;
  kilometers: string;
  transmission: Transmission;
  fuel: string;
  paint: string;
  color: string;
  engine: string;
  description: string;
  notes: string;
  status: CarStatus;
  hidden: boolean;
  images: string[];
}

export function CarForm({ mode, car }: CarFormProps) {
  const router = useRouter();
  const [values, setValues] = useState<FormValues>(() => ({
    brand: car?.brand ?? '',
    name: car?.name ?? '',
    year: car ? String(car.year) : String(new Date().getFullYear()),
    price: car ? String(car.price) : '',
    kilometers: car ? String(car.kilometers) : '',
    transmission: car?.transmission ?? 'automatic',
    fuel: car?.fuel ?? 'بنزين',
    paint: car?.paint ?? 'فبريكا بالكامل',
    color: car?.color ?? '',
    engine: car?.engine ?? '',
    description: car?.description ?? '',
    notes: car?.notes ?? '',
    status: car?.status ?? 'available',
    hidden: car?.hidden ?? false,
    images: car?.images ?? [],
  }));
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);

  const update = <K extends keyof FormValues>(key: K, value: FormValues[K]) => {
    setValues((current) => ({ ...current, [key]: value }));
  };

  const digitsOnly = (value: string) => value.replace(/[^\d]/g, '');

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');

    const price = Number(values.price);
    const kilometers = Number(values.kilometers);
    const year = Number(values.year);
    const maxYear = new Date().getFullYear() + 1;

    if (!values.brand.trim() || !values.name.trim()) {
      setError('اكتب ماركة السيارة واسمها أولاً');
      return;
    }
    if (!Number.isFinite(year) || year < 1980 || year > maxYear) {
      setError('سنة الصنع غير صحيحة');
      return;
    }
    if (!Number.isFinite(price) || price < 10000) {
      setError('اكتب سعراً صحيحاً بالجنيه');
      return;
    }
    if (!Number.isFinite(kilometers) || kilometers < 0) {
      setError('اكتب عداد كيلومترات صحيحاً');
      return;
    }

    setPending(true);
    try {
      const payload = {
        ...values,
        brand: values.brand.trim(),
        name: values.name.trim(),
        year,
        price,
        kilometers,
      };
      const response = await fetch(mode === 'create' ? '/api/cars' : `/api/cars/${car?.id}`, {
        method: mode === 'create' ? 'POST' : 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (response.status === 401) {
        router.replace('/admin/login');
        return;
      }

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(data.error || 'تعذر حفظ السيارة، جرّب مرة أخرى');
        return;
      }

      router.push('/admin');
      router.refresh();
    } catch {
      setError('تعذر الاتصال بالسيرفر، تأكد من اتصالك وأعد المحاولة');
    } finally {
      setPending(false);
    }
  };

  return (
    <>
      <div className="admin-page-head">
        <div>
          <Link href="/admin" className="login-back" style={{ marginTop: 0, marginBottom: 8 }}>
            <ChevronIcon size={15} />
            رجوع لقائمة السيارات
          </Link>
          <h1>{mode === 'create' ? 'إضافة سيارة جديدة' : 'تعديل بيانات السيارة'}</h1>
          <p>
            {mode === 'create'
              ? 'املأ بيانات السيارة وأضف صورها، وستظهر في المعرض فور الحفظ.'
              : 'عدّل أي بيانات ثم اضغط حفظ، وستُحدَّث على الموقع مباشرة.'}
          </p>
        </div>
      </div>

      <form onSubmit={submit}>
        {error && (
          <div className="alert alert-error" style={{ marginBottom: 16 }}>
            {error}
          </div>
        )}

        <div className="form-card">
          <h2 className="form-section-title">
            <CarIcon size={18} />
            بيانات السيارة
          </h2>
          <div className="form-grid">
            <div className="field">
              <label htmlFor="brand">الماركة *</label>
              <input
                id="brand"
                className="input"
                value={values.brand}
                onChange={(event) => update('brand', event.target.value)}
                placeholder="مثال: تويوتا"
                required
              />
            </div>
            <div className="field">
              <label htmlFor="name">اسم السيارة / الموديل *</label>
              <input
                id="name"
                className="input"
                value={values.name}
                onChange={(event) => update('name', event.target.value)}
                placeholder="مثال: كورولا"
                required
              />
            </div>
            <div className="field">
              <label htmlFor="year">سنة الصنع *</label>
              <input
                id="year"
                className="input"
                inputMode="numeric"
                value={values.year}
                onChange={(event) => update('year', digitsOnly(event.target.value))}
                placeholder="2019"
                required
              />
            </div>

            <div className="field">
              <label htmlFor="price">السعر (بالجنيه) *</label>
              <input
                id="price"
                className="input"
                inputMode="numeric"
                value={values.price}
                onChange={(event) => update('price', digitsOnly(event.target.value))}
                placeholder="1390000"
                required
              />
            </div>
            <div className="field">
              <label htmlFor="kilometers">عداد الكيلومترات *</label>
              <input
                id="kilometers"
                className="input"
                inputMode="numeric"
                value={values.kilometers}
                onChange={(event) => update('kilometers', digitsOnly(event.target.value))}
                placeholder="148000"
                required
              />
            </div>
            <div className="field">
              <label htmlFor="transmission">ناقل الحركة</label>
              <select
                id="transmission"
                className="select"
                value={values.transmission}
                onChange={(event) => update('transmission', event.target.value as Transmission)}
              >
                <option value="automatic">أوتوماتيك</option>
                <option value="manual">مانيوال</option>
              </select>
            </div>

            <div className="field">
              <label htmlFor="fuel">نوع الوقود</label>
              <select
                id="fuel"
                className="select"
                value={values.fuel}
                onChange={(event) => update('fuel', event.target.value)}
              >
                {FUELS.map((fuel) => (
                  <option key={fuel} value={fuel}>
                    {fuel}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="paint">حالة الفبريكا / الدهان</label>
              <input
                id="paint"
                className="input"
                list="paint-options"
                value={values.paint}
                onChange={(event) => update('paint', event.target.value)}
                placeholder="فبريكا بالكامل"
              />
              <datalist id="paint-options">
                {PAINT_OPTIONS.map((option) => (
                  <option key={option} value={option} />
                ))}
              </datalist>
            </div>
            <div className="field">
              <label htmlFor="color">اللون</label>
              <input
                id="color"
                className="input"
                value={values.color}
                onChange={(event) => update('color', event.target.value)}
                placeholder="مثال: أبيض لؤلؤي"
              />
            </div>
            <div className="field">
              <label htmlFor="engine">سعة المحرك</label>
              <input
                id="engine"
                className="input"
                value={values.engine}
                onChange={(event) => update('engine', event.target.value)}
                placeholder="مثال: 1600 سي سي"
              />
            </div>
          </div>
        </div>

        <div className="form-card">
          <h2 className="form-section-title">
            <InfoIcon size={18} />
            الوصف والملاحظات
          </h2>
          <div className="form-grid">
            <div className="field span-3">
              <label htmlFor="description">وصف تفصيلي للسيارة</label>
              <textarea
                id="description"
                className="input"
                rows={5}
                value={values.description}
                onChange={(event) => update('description', event.target.value)}
                placeholder="اكتب أهم مميزات السيارة: الصيانة، الفبريكا، الكماليات، حالة التكييف..."
              />
            </div>
            <div className="field span-3">
              <label htmlFor="notes">ملاحظات إضافية (تظهر في تفاصيل السيارة)</label>
              <textarea
                id="notes"
                className="input"
                rows={3}
                value={values.notes}
                onChange={(event) => update('notes', event.target.value)}
                placeholder="مثال: متاحة للمعاينة يومياً مع إمكانية تجربة القيادة."
              />
            </div>
          </div>
        </div>

        <div className="form-card">
          <h2 className="form-section-title">
            <ImageIcon size={18} />
            صور السيارة
          </h2>
          <ImageManager
            images={values.images}
            onChange={(images) => update('images', images)}
          />
        </div>

        <div className="form-card">
          <h2 className="form-section-title">
            <SettingsIcon size={18} />
            حالة العرض
          </h2>
          <div className="form-grid">
            <div className="field">
              <label htmlFor="status">حالة السيارة</label>
              <select
                id="status"
                className="select"
                value={values.status}
                onChange={(event) => update('status', event.target.value as CarStatus)}
              >
                <option value="available">متاحة للبيع</option>
                <option value="sold">تم البيع (يظهر شريط «مباع»)</option>
              </select>
            </div>
            <div className="field span-2">
              <label>الظهور في الموقع</label>
              <div className="checkbox-row">
                <input
                  id="hidden"
                  type="checkbox"
                  checked={values.hidden}
                  onChange={(event) => update('hidden', event.target.checked)}
                />
                <label htmlFor="hidden">
                  إخفاء السيارة من الموقع
                  <span>تبقى البيانات محفوظة في لوحة التحكم ويمكن إظهارها في أي وقت.</span>
                </label>
              </div>
            </div>
          </div>

          <div className="form-actions">
            <Link href="/admin" className="btn btn-outline">
              إلغاء
            </Link>
            <button type="submit" className="btn btn-primary" disabled={pending}>
              <CheckIcon size={18} />
              {pending ? 'جارٍ الحفظ...' : mode === 'create' ? 'إضافة السيارة' : 'حفظ التعديلات'}
            </button>
          </div>
        </div>
      </form>
    </>
  );
}
