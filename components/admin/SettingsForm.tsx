'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import {
  CheckIcon,
  ClockIcon,
  MapPinIcon,
  PhoneIcon,
  WhatsappIcon,
} from '@/components/icons';
import { formatWhatsApp, normalizeWhatsApp } from '@/lib/utils';

interface SettingsFormProps {
  whatsapp: string;
  address: string;
  hours: string;
  mapLink: string;
}

export function SettingsForm({ whatsapp, address, hours, mapLink }: SettingsFormProps) {
  const router = useRouter();
  const [value, setValue] = useState(whatsapp);
  const [addressValue, setAddressValue] = useState(address);
  const [hoursValue, setHoursValue] = useState(hours);
  const [mapValue, setMapValue] = useState(mapLink);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const normalized = normalizeWhatsApp(value);
  const valid = /^\d{10,15}$/.test(normalized);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    setSuccess('');
    setPending(true);
    try {
      const response = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          whatsapp: value,
          address: addressValue,
          hours: hoursValue,
          mapLink: mapValue,
        }),
      });

      if (response.status === 401) {
        router.replace('/admin/login');
        return;
      }

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(data.error || 'تعذر حفظ الإعدادات، جرّب مرة أخرى');
        return;
      }

      setValue(data.whatsapp as string);
      setAddressValue(data.address as string);
      setHoursValue(data.hours as string);
      setMapValue(data.mapLink as string);
      setSuccess('تم حفظ الإعدادات بنجاح، وستظهر مباشرة على الموقع.');
      router.refresh();
    } catch {
      setError('تعذر الاتصال بالسيرفر، تأكد من اتصالك وأعد المحاولة');
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="admin-card settings-card">
      <div className="admin-card-head">
        <h2>بيانات المعرض</h2>
        <span className="muted-note">تظهر في الموقع وصفحة «عن المعرض»</span>
      </div>

      <form className="settings-form" onSubmit={submit} style={{ padding: 20 }}>
        {error && <div className="alert alert-error">{error}</div>}
        {success && (
          <div className="alert alert-success">
            <CheckIcon size={17} />
            {success}
          </div>
        )}

        <div className="field">
          <label htmlFor="whatsapp">رقم الواتساب</label>
          <div className="input-with-icon">
            <PhoneIcon size={18} />
            <input
              id="whatsapp"
              type="tel"
              dir="ltr"
              value={value}
              onChange={(event) => setValue(event.target.value)}
              placeholder="201553456382"
              required
            />
          </div>
          <p className="field-hint">
            اكتب الرقم مع كود الدولة. مثال: 201553456382، وإذا أدخلت 01553456382 سيتم تحويله
            تلقائياً إلى 201553456382.
          </p>
        </div>

        <div className="settings-preview">
          <div>
            <strong>الرقم الحالي على الموقع:</strong> {formatWhatsApp(whatsapp) || 'غير محدد'}
          </div>
          <div>
            <strong>الرقم بعد الحفظ:</strong>{' '}
            {valid ? formatWhatsApp(normalized) : 'أدخل رقماً صحيحاً (10 إلى 15 رقم مع كود الدولة)'}
          </div>
          {valid && (
            <div>
              <a
                href={`https://wa.me/${normalized}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <WhatsappIcon size={14} /> تجربة فتح محادثة واتساب
              </a>
            </div>
          )}
        </div>

        <div className="field">
          <label htmlFor="showroom-address">عنوان المعرض</label>
          <div className="input-with-icon">
            <MapPinIcon size={18} />
            <input
              id="showroom-address"
              type="text"
              value={addressValue}
              onChange={(event) => setAddressValue(event.target.value)}
              placeholder="مثال: الغردقة — البحر الأحمر"
              maxLength={160}
            />
          </div>
          <p className="field-hint">يظهر في الفوتر وصفحة «عن المعرض» وعلى الخريطة.</p>
        </div>

        <div className="field">
          <label htmlFor="showroom-hours">ساعات العمل</label>
          <div className="input-with-icon">
            <ClockIcon size={18} />
            <input
              id="showroom-hours"
              type="text"
              value={hoursValue}
              onChange={(event) => setHoursValue(event.target.value)}
              placeholder="مثال: يومياً من 10 صباحاً حتى 10 مساءً"
              maxLength={160}
            />
          </div>
        </div>

        <div className="field">
          <label htmlFor="showroom-map">رابط خرائط جوجل (اختياري)</label>
          <div className="input-with-icon">
            <MapPinIcon size={18} />
            <input
              id="showroom-map"
              type="text"
              dir="ltr"
              value={mapValue}
              onChange={(event) => setMapValue(event.target.value)}
              placeholder="https://maps.google.com/..."
              maxLength={500}
            />
          </div>
          <p className="field-hint">
            من تطبيق خرائط جوجل: شارك الموقع ← نسخ الرابط ← الصقه هنا لضبط مكان المعرض بدقة.
            ولو سبتها فاضية هتظهر الخريطة حسب العنوان المكتوب فوق.
          </p>
        </div>

        <div>
          <button type="submit" className="btn btn-primary" disabled={pending || !valid}>
            <CheckIcon size={18} />
            {pending ? 'جارٍ الحفظ...' : 'حفظ الإعدادات'}
          </button>
        </div>
      </form>
    </div>
  );
}
