import { getSetting } from '@/lib/db';
import { getAdminSession } from '@/lib/auth';
import { AccountForm } from '@/components/admin/AccountForm';
import { SettingsForm } from '@/components/admin/SettingsForm';
import { InfoIcon, SettingsIcon } from '@/components/icons';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'الإعدادات — لوحة التحكم' };

export default async function AdminSettingsPage() {
  const whatsapp = await getSetting('whatsapp');
  const address = await getSetting('showroom_address', 'الغردقة، البحر الأحمر، مصر');
  const hours = await getSetting('showroom_hours', 'يومياً من 10 صباحاً حتى 10 مساءً');
  const mapLink = await getSetting('showroom_map', '');
  const session = await getAdminSession();
  const username = session?.u ?? (await getSetting('admin_username'));

  return (
    <>
      <div className="admin-page-head">
        <div>
          <h1>الإعدادات</h1>
          <p>إعدادات سريعة تُطبق على الموقع بالكامل فور الحفظ.</p>
        </div>
      </div>

      <SettingsForm whatsapp={whatsapp} address={address} hours={hours} mapLink={mapLink} />

      <AccountForm username={username} />

      <div className="admin-card settings-card" style={{ marginTop: 20 }}>
        <div className="admin-card-head">
          <h2>
            <SettingsIcon size={17} /> ملاحظات الأمان
          </h2>
        </div>
        <div style={{ padding: '16px 20px', display: 'flex', gap: 10, alignItems: 'flex-start' }}>
          <InfoIcon size={18} />
          <p className="field-hint" style={{ margin: 0 }}>
            تغيير اسم المستخدم أو كلمة المرور يتطلب كتابة كلمة المرور الحالية، ويُسجّل خروجك
            من أي جهاز آخر تلقائيًا. احتفظ ببيانات الدخول الجديدة في مكان آمن ولا تشاركها.
          </p>
        </div>
      </div>
    </>
  );
}
