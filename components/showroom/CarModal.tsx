'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { Car } from '@/lib/types';
import {
  buildWhatsAppLink,
  carTitle,
  formatKm,
  formatPrice,
  transmissionLabels,
} from '@/lib/utils';
import {
  CalendarIcon,
  ChevronIcon,
  CloseIcon,
  EngineIcon,
  FuelIcon,
  GaugeIcon,
  GearIcon,
  HeartIcon,
  InfoIcon,
  PaletteIcon,
  ShareIcon,
  ShieldIcon,
  WhatsappIcon,
} from '@/components/icons';

interface CarModalProps {
  car: Car;
  whatsapp: string;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  onShare: () => void;
  onClose: () => void;
}

export function CarModal({
  car,
  whatsapp,
  isFavorite,
  onToggleFavorite,
  onShare,
  onClose,
}: CarModalProps) {
  const [activeImage, setActiveImage] = useState(0);
  const closeRef = useRef<HTMLButtonElement>(null);
  const touchStartX = useRef<number | null>(null);
  const title = carTitle(car);
  const sold = car.status === 'sold';
  const images = car.images.length > 0 ? car.images : ['/car-placeholder.svg'];
  const lastIndex = images.length - 1;

  const goNext = useCallback(
    () => setActiveImage((index) => (index >= lastIndex ? 0 : index + 1)),
    [lastIndex]
  );
  const goPrev = useCallback(
    () => setActiveImage((index) => (index <= 0 ? lastIndex : index - 1)),
    [lastIndex]
  );

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
      else if (event.key === 'ArrowLeft') goNext();
      else if (event.key === 'ArrowRight') goPrev();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose, goNext, goPrev]);

  const onTouchStart = (event: React.TouchEvent) => {
    touchStartX.current = event.touches[0].clientX;
  };

  const onTouchEnd = (event: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const delta = event.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) < 45) return;
    if (delta < 0) goNext();
    else goPrev();
  };

  const specs = [
    { icon: <CalendarIcon size={18} />, label: 'سنة الصنع', value: String(car.year) },
    { icon: <GaugeIcon size={18} />, label: 'عداد الكيلومترات', value: formatKm(car.kilometers) },
    {
      icon: <GearIcon size={18} />,
      label: 'ناقل الحركة',
      value: transmissionLabels[car.transmission],
    },
    { icon: <FuelIcon size={18} />, label: 'نوع الوقود', value: car.fuel },
    { icon: <PaletteIcon size={18} />, label: 'اللون', value: car.color || 'غير محدد' },
    { icon: <EngineIcon size={18} />, label: 'سعة المحرك', value: car.engine || 'غير محدد' },
    {
      icon: <ShieldIcon size={18} />,
      label: 'حالة الدهان',
      value: car.paint || 'غير محدد',
    },
    { icon: <InfoIcon size={18} />, label: 'الحالة', value: sold ? 'تم البيع' : 'متاحة الآن' },
  ];

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="car-modal-title"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          ref={closeRef}
          type="button"
          className="modal-close"
          onClick={onClose}
          aria-label="إغلاق نافذة التفاصيل"
        >
          <CloseIcon size={20} />
        </button>

        <div className="modal-gallery">
          <div
            className="modal-main"
            onTouchStart={onTouchStart}
            onTouchEnd={onTouchEnd}
          >
            <img src={images[activeImage]} alt={`${title} — صورة ${activeImage + 1}`} />
            {sold && <span className="ribbon ribbon-modal">مباع</span>}
            {images.length > 1 && (
              <>
                <button
                  type="button"
                  className="gallery-nav is-next"
                  onClick={goNext}
                  aria-label="الصورة التالية"
                >
                  <ChevronIcon size={20} />
                </button>
                <button
                  type="button"
                  className="gallery-nav is-prev"
                  onClick={goPrev}
                  aria-label="الصورة السابقة"
                >
                  <ChevronIcon size={20} />
                </button>
                <span className="gallery-counter" dir="ltr">
                  {activeImage + 1} / {images.length}
                </span>
              </>
            )}
          </div>
          {images.length > 1 && (
            <div className="modal-thumbs">
              {images.map((image, index) => (
                <button
                  key={`${image}-${index}`}
                  type="button"
                  className={`modal-thumb${index === activeImage ? ' is-active' : ''}`}
                  onClick={() => setActiveImage(index)}
                  aria-label={`عرض الصورة ${index + 1}`}
                >
                  <img src={image} alt="" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="modal-info">
          <div className="modal-head">
            <div className="modal-head-row">
              <span className={`badge badge-paint${sold ? ' badge-sold' : ''}`}>
                {sold ? 'تم البيع' : car.paint || 'متاحة الآن'}
              </span>
              <div className="modal-tools">
                <button
                  type="button"
                  className={`modal-tool${isFavorite ? ' is-active' : ''}`}
                  onClick={onToggleFavorite}
                  aria-pressed={isFavorite}
                  aria-label={
                    isFavorite ? `إزالة ${title} من المفضلة` : `إضافة ${title} إلى المفضلة`
                  }
                >
                  <HeartIcon size={18} filled={isFavorite} />
                </button>
                <button
                  type="button"
                  className="modal-tool"
                  onClick={onShare}
                  aria-label={`مشاركة ${title}`}
                >
                  <ShareIcon size={18} />
                </button>
              </div>
            </div>
            <h2 id="car-modal-title">{title}</h2>
            <p className="modal-sub">
              موديل {car.year} • {formatKm(car.kilometers)} • {transmissionLabels[car.transmission]}
            </p>
          </div>

          <div className="modal-price">
            <span>السعر</span>
            <strong>{formatPrice(car.price)}</strong>
          </div>

          <dl className="spec-grid">
            {specs.map((spec) => (
              <div className="spec-item" key={spec.label}>
                <dt>
                  {spec.icon}
                  {spec.label}
                </dt>
                <dd>{spec.value}</dd>
              </div>
            ))}
          </dl>

          {car.description && (
            <section className="modal-section">
              <h3>وصف السيارة</h3>
              <p>{car.description}</p>
            </section>
          )}

          {car.notes && (
            <div className="modal-note">
              <InfoIcon size={18} />
              <p>{car.notes}</p>
            </div>
          )}

          <a
            className="btn btn-whatsapp btn-lg modal-cta"
            href={buildWhatsAppLink(whatsapp, car)}
            target="_blank"
            rel="noopener noreferrer"
          >
            <WhatsappIcon size={21} />
            استفسر عن السيارة عبر واتساب
          </a>
          <p className="modal-fine">الأسعار قابلة للتفاوض عند المعاينة داخل المعرض.</p>
        </div>
      </div>
    </div>
  );
}
