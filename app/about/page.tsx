import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { ShareSiteButton } from '@/components/ShareSiteButton';
import { getSetting, listCars } from '@/lib/db';
import { buildMapEmbed, formatWhatsApp } from '@/lib/utils';
import {
  CarIcon,
  CheckIcon,
  ClockIcon,
  MapPinIcon,
  PhoneIcon,
  ShieldIcon,
  WhatsappIcon,
} from '@/components/icons';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'عن المعرض — Z@M MOTORS',
  description:
    'معرض Z@M MOTORS للسيارات المستعملة في الغردقة — تشكيلة مختارة، فحص شامل، وعنوان وساعات عمل واضحة.',
};

export default async function AboutPage() {
  const whatsapp = await getSetting('whatsapp');
  const address = await getSetting('showroom_address', 'الغردقة، البحر الأحمر، مصر');
  const hours = await getSetting('showroom_hours', 'يومياً من 10 صباحاً حتى 10 مساءً');
  const mapLink = await getSetting('showroom_map', '');
  const cars = await listCars(false);
  const availableCount = cars.filter((car) => car.status === 'available').length;
  const mapSrc = buildMapEmbed(address, mapLink);
  const waDigits = whatsapp.replace(/\D/g, '');
  const phone = formatWhatsApp(whatsapp);

  const visitMessage = encodeURIComponent(
    'السلام عليكم، عايز أعرف عنوان المعرض ومواعيد الزيارة للسيارات المعروضة.'
  );

  return (
    <>
      <SiteHeader />
      <main>
        <section className="about-hero">
          <div className="container">
            <span className="about-eyebrow">
              <MapPinIcon size={15} />
              {address}
            </span>
            <h1>
              معرض <span className="hero-accent">Z@M MOTORS</span>
            </h1>
            <p>
              سيارات مستعملة مختارة بعناية في الغردقة، مع فحص شامل لكل عربية، وأسعار واضحة
              وصور حقيقية. زورنا في المعرض أو كلّمنا واتساب في أي وقت.
            </p>
            <div className="about-cta">
              <a
                className="btn btn-whatsapp btn-lg"
                href={`https://wa.me/${waDigits}?text=${visitMessage}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <WhatsappIcon size={20} />
                تواصل واتساب
              </a>
              {phone && (
                <a className="btn btn-outline btn-lg" href={`tel:+${waDigits}`} dir="ltr">
                  <PhoneIcon size={18} />
                  {phone}
                </a>
              )}
              <ShareSiteButton className="btn btn-outline btn-lg" />
            </div>
          </div>
        </section>

        <section className="about-body">
          <div className="container about-grid">
            <div className="about-info">
              <div className="about-cards">
                <div className="about-card">
                  <span className="about-card-icon">
                    <MapPinIcon size={20} />
                  </span>
                  <div>
                    <h3>عنوان المعرض</h3>
                    <p>{address || 'غير محدد'}</p>
                  </div>
                </div>
                <div className="about-card">
                  <span className="about-card-icon">
                    <ClockIcon size={20} />
                  </span>
                  <div>
                    <h3>ساعات العمل</h3>
                    <p>{hours || 'غير محدد'}</p>
                  </div>
                </div>
                <div className="about-card">
                  <span className="about-card-icon">
                    <CarIcon size={20} />
                  </span>
                  <div>
                    <h3>السيارات المتاحة</h3>
                    <p>{availableCount} سيارة جاهزة للمعاينة الآن</p>
                  </div>
                </div>
              </div>

              <ul className="about-notes">
                <li>
                  <ShieldIcon size={18} />
                  فحص شامل لكل سيارة قبل عرضها على العملاء.
                </li>
                <li>
                  <CheckIcon size={18} />
                  بيانات موثقة بالصور والعداد والمواصفات الكاملة.
                </li>
                <li>
                  <CheckIcon size={18} />
                  تجربة قيادة ومعاينة على الطبيعة داخل المعرض.
                </li>
              </ul>

              <Link href="/#cars" className="btn btn-primary">
                <CarIcon size={18} />
                تصفح السيارات المتاحة
              </Link>
            </div>

            <div className="about-map">
              {mapSrc ? (
                <iframe
                  title="موقع Z@M MOTORS على خريطة جوجل"
                  src={mapSrc}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />
              ) : (
                <div className="about-map-empty">
                  <MapPinIcon size={34} />
                  <p>حدد عنوان المعرض من لوحة التحكم لعرض الخريطة هنا.</p>
                </div>
              )}
              <a
                className="about-map-link"
                href={
                  mapLink ||
                  `https://maps.google.com/?q=${encodeURIComponent(address || 'Z@M MOTORS')}`
                }
                target="_blank"
                rel="noopener noreferrer"
              >
                <MapPinIcon size={16} />
                افتح الموقع على خرائط جوجل
              </a>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter whatsapp={whatsapp} address={address} hours={hours} />
    </>
  );
}
