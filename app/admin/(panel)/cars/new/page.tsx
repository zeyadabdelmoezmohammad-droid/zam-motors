import { CarForm } from '@/components/admin/CarForm';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'إضافة سيارة — لوحة التحكم' };

export default function NewCarPage() {
  return <CarForm mode="create" />;
}
