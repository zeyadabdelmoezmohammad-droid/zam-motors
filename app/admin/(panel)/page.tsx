import Link from 'next/link';
import { listCars } from '@/lib/db';
import { CarsTable } from '@/components/admin/CarsTable';
import {
  CarIcon,
  CheckIcon,
  EyeIcon,
  PlusIcon,
  TagIcon,
} from '@/components/icons';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'السيارات — لوحة التحكم' };

export default async function AdminCarsPage() {
  const cars = await listCars(true);
  const available = cars.filter((car) => !car.hidden && car.status === 'available').length;
  const sold = cars.filter((car) => car.status === 'sold').length;
  const hidden = cars.filter((car) => car.hidden).length;

  return (
    <>
      <div className="admin-page-head">
        <div>
          <h1>إدارة السيارات</h1>
          <p>أضف سيارات جديدة، عدّل المواصفات والأسعار، حدّد السيارة كمُباعة، أو احذفها نهائيًا.</p>
        </div>
        <div className="admin-page-actions">
          <Link href="/" className="btn btn-outline" target="_blank">
            <EyeIcon size={17} />
            عرض الموقع
          </Link>
          <Link href="/admin/cars/new" className="btn btn-primary">
            <PlusIcon size={18} />
            إضافة سيارة
          </Link>
        </div>
      </div>

      <div className="admin-stats">
        <div className="stat-card">
          <span className="stat-icon navy">
            <CarIcon size={22} />
          </span>
          <div>
            <strong>{cars.length}</strong>
            <span>إجمالي السيارات</span>
          </div>
        </div>
        <div className="stat-card">
          <span className="stat-icon green">
            <CheckIcon size={22} />
          </span>
          <div>
            <strong>{available}</strong>
            <span>متاحة للبيع</span>
          </div>
        </div>
        <div className="stat-card">
          <span className="stat-icon red">
            <TagIcon size={22} />
          </span>
          <div>
            <strong>{sold}</strong>
            <span>تم بيعها</span>
          </div>
        </div>
        <div className="stat-card">
          <span className="stat-icon gray">
            <EyeIcon size={22} />
          </span>
          <div>
            <strong>{hidden}</strong>
            <span>مخفية من الموقع</span>
          </div>
        </div>
      </div>

      <CarsTable cars={cars} />
    </>
  );
}
