import Link from 'next/link';
import { formatWhatsApp } from '@/lib/utils';
import { ShareSiteButton } from './ShareSiteButton';
import { ClockIcon, MapPinIcon, PhoneIcon, WhatsappIcon } from './icons';

interface SiteFooterProps {
  whatsapp: string;
  address?: string;
  hours?: string;
}

export function SiteFooter({
  whatsapp,
  address = 'الغردقة، البحر الأحمر، مصر',
  hours = 'يومياً من 10 صباحاً حتى 10 مساءً',
}: SiteFooterProps) {
  const digits = whatsapp.replace(/\D/g, '');
  const displayPhone = formatWhatsApp(whatsapp);

  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <img src="/logo.png" alt="Z@M MOTORS" className="footer-logo" />
          <p>سيارات مختارة بعناية، بأسعار شفافة وتجربة شراء مريحة بدون مفاجآت.</p>
          <ShareSiteButton className="btn footer-share" />
        </div>

        <div className="footer-col">
          <h4>تواصل معنا</h4>
          <a href={`https://wa.me/${digits}`} target="_blank" rel="noopener noreferrer">
            <WhatsappIcon size={17} />
            واتساب المعرض
          </a>
          <span dir="ltr" className="footer-phone">
            <PhoneIcon size={17} />
            {displayPhone}
          </span>
          <span>
            <MapPinIcon size={17} />
            {address}
          </span>
          <span>
            <ClockIcon size={17} />
            {hours}
          </span>
        </div>

        <div className="footer-col">
          <h4>روابط سريعة</h4>
          <a href="/#cars">تصفح السيارات</a>
          <Link href="/about">عن المعرض</Link>
          <Link href="/admin">لوحة التحكم</Link>
        </div>
      </div>

      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} Z@M MOTORS — جميع الحقوق محفوظة.</span>
        <span>الأسعار قابلة للتفاوض عند المعاينة.</span>
      </div>
    </footer>
  );
}
