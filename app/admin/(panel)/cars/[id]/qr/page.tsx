import type { Metadata } from 'next';
import Link from 'next/link';
import { headers } from 'next/headers';
import { notFound } from 'next/navigation';
import QRCode from 'qrcode';
import { getCar } from '@/lib/db';
import { carTitle, formatKm, formatPrice } from '@/lib/utils';
import { PrintButton } from '@/components/admin/PrintButton';
import { ChevronIcon, QrIcon } from '@/components/icons';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = { title: 'QR السيارة — لوحة التحكم' };

export default async function CarQrPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const car = await getCar(Number(id));
  if (!car) notFound();

  const headerList = await headers();
  const proto = headerList.get('x-forwarded-proto') ?? 'http';
  const host = headerList.get('host') ?? 'localhost:3000';
  const base = (process.env.SITE_URL || `${proto}://${host}`).replace(/\/+$/, '');
  const url = `${base}/?car=${car.id}`;

  const svg = await QRCode.toString(url, {
    type: 'svg',
    margin: 1,
    width: 320,
    color: { dark: '#0b1f36', light: '#ffffff' },
  });

  return (
    <div className="qr-page">
      <div className="qr-toolbar no-print">
        <Link href="/admin" className="btn btn-ghost btn-sm">
          <ChevronIcon size={16} />
          رجوع للوحة التحكم
        </Link>
        <PrintButton />
      </div>

      <div className="qr-label">
        <div className="qr-label-head">
          <img src="/logo.png" alt="Z@M MOTORS" />
          <span>
            امسح الكود بكاميرا الموبايل
            <small>تشاهد صور السيارة ومواصفاتها وسعرها</small>
          </span>
        </div>

        <div className="qr-label-car">
          <h1>{carTitle(car)}</h1>
          <p>
            موديل {car.year} • {formatKm(car.kilometers)}
          </p>
        </div>

        <div className="qr-code" dangerouslySetInnerHTML={{ __html: svg }} />

        <div className="qr-label-price">{formatPrice(car.price)}</div>

        <div className="qr-label-foot">
          <QrIcon size={14} />
          <span dir="ltr">{url.replace(/^https?:\/\//, '')}</span>
        </div>
      </div>

      <p className="qr-tip no-print">
        اطبع هذه الورقة وضعها مع السيارة داخل المعرض، أو بجانبها على لوحة العرض.
      </p>
    </div>
  );
}
