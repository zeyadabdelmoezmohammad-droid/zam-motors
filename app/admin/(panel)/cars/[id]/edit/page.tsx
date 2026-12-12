import { notFound } from 'next/navigation';
import { CarForm } from '@/components/admin/CarForm';
import { getCar } from '@/lib/db';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'تعديل سيارة — لوحة التحكم' };

export default async function EditCarPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const carId = Number(id);
  const car = Number.isInteger(carId) && carId > 0 ? await getCar(carId) : null;

  if (!car) notFound();

  return <CarForm mode="edit" car={car} />;
}
