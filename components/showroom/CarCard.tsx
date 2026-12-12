'use client';

import { useState } from 'react';
import type { Car } from '@/lib/types';
import {
  buildWhatsAppLink,
  carTitle,
  formatKm,
  formatPrice,
  transmissionLabels,
} from '@/lib/utils';
import {
  EyeIcon,
  FuelIcon,
  GaugeIcon,
  GearIcon,
  HeartIcon,
  ShareIcon,
  WhatsappIcon,
} from '@/components/icons';

interface CarCardProps {
  car: Car;
  whatsapp: string;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  onShare: () => void;
  onDetails: () => void;
}

export function CarCard({
  car,
  whatsapp,
  isFavorite,
  onToggleFavorite,
  onShare,
  onDetails,
}: CarCardProps) {
  const [loaded, setLoaded] = useState(false);
  const title = carTitle(car);
  const sold = car.status === 'sold';
  const cover = car.images[0] || '/car-placeholder.svg';

  return (
    <article className={`car-card${sold ? ' is-sold' : ''}`}>
      <div className={`car-media${loaded ? ' is-ready' : ''}`}>
        <img
          src={cover}
          alt={`${title} موديل ${car.year}`}
          loading="lazy"
          onLoad={() => setLoaded(true)}
        />
        <span className={`badge badge-paint${sold ? ' badge-sold' : ''}`}>
          {sold ? 'تم البيع' : car.paint || 'متاح'}
        </span>
        <span className="badge badge-year">{car.year}</span>
        {sold && <span className="ribbon">مباع</span>}
        {car.images.length > 1 && (
          <span className="media-count">{car.images.length} صور</span>
        )}
        <button
          type="button"
          className={`fav-btn${isFavorite ? ' is-active' : ''}`}
          onClick={onToggleFavorite}
          aria-pressed={isFavorite}
          aria-label={
            isFavorite ? `إزالة ${title} من المفضلة` : `إضافة ${title} إلى المفضلة`
          }
        >
          <HeartIcon size={19} filled={isFavorite} />
        </button>
      </div>

      <div className="car-body">
        <div className="car-title-row">
          <h3>{title}</h3>
          <span className={`status-dot${sold ? ' is-sold' : ''}`}>
            {sold ? 'تم البيع' : 'متاحة الآن'}
          </span>
        </div>

        <div className="car-price">
          <span>السعر</span>
          <strong>{formatPrice(car.price)}</strong>
        </div>

        <ul className="car-specs">
          <li>
            <GaugeIcon size={17} />
            {formatKm(car.kilometers)}
          </li>
          <li>
            <GearIcon size={17} />
            {transmissionLabels[car.transmission]}
          </li>
          <li>
            <FuelIcon size={17} />
            {car.fuel}
          </li>
        </ul>

        <div className="car-actions">
          <a
            className="btn btn-whatsapp"
            href={buildWhatsAppLink(whatsapp, car)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`تواصل عبر واتساب بخصوص ${title} موديل ${car.year}`}
          >
            <WhatsappIcon size={19} />
            واتساب
          </a>
          <button type="button" className="btn btn-ghost" onClick={onDetails}>
            <EyeIcon size={18} />
            التفاصيل
          </button>
          <button
            type="button"
            className="btn-square"
            onClick={onShare}
            aria-label={`مشاركة ${title} موديل ${car.year}`}
          >
            <ShareIcon size={18} />
          </button>
        </div>
      </div>
    </article>
  );
}
