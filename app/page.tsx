import { SiteHeader } from '@/components/SiteHeader';
import { Hero } from '@/components/Hero';
import { Showroom } from '@/components/showroom/Showroom';
import { SiteFooter } from '@/components/SiteFooter';
import { getSetting, listCars } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default function HomePage() {
  const cars = listCars(false);
  const whatsapp = getSetting('whatsapp');
  const address = getSetting('showroom_address', 'الغردقة، البحر الأحمر، مصر');
  const hours = getSetting('showroom_hours', 'يومياً من 10 صباحاً حتى 10 مساءً');
  const availableCount = cars.filter((car) => car.status === 'available').length;

  return (
    <>
      <SiteHeader />
      <main>
        <Hero availableCount={availableCount} />
        <Showroom cars={cars} whatsapp={whatsapp} />
      </main>
      <SiteFooter whatsapp={whatsapp} address={address} hours={hours} />
    </>
  );
}
