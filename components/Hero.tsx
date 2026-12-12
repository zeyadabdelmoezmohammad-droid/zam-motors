import { CarIcon, ShieldIcon, SparkIcon } from './icons';

export function Hero({ availableCount }: { availableCount: number }) {
  return (
    <section className="hero">
      <div className="hero-glow hero-glow-one" />
      <div className="hero-glow hero-glow-two" />
      <div className="container hero-inner">
        <div className="hero-content">
          <span className="hero-eyebrow">
            <SparkIcon size={16} />
            سيارات مستعملة مفحوصة وجاهزة للنقل
          </span>
          <h1>
            عربيتك الجديدة
            <br />
            <span className="hero-accent">مستعملة بحالة الزيرو</span>
          </h1>
          <p className="hero-sub">
            تشكيلة مختارة بعناية من السيارات المستعملة، بأسعار واقعية وبيانات واضحة وصور حقيقية.
            تصفح المعرض، قارن المواصفات، وتواصل معنا مباشرة عبر واتساب.
          </p>
          <div className="hero-stats">
            <div className="hero-stat">
              <strong>{availableCount}</strong>
              <span>سيارة متاحة الآن</span>
            </div>
            <div className="hero-stat">
              <strong>100%</strong>
              <span>فحص على الطبيعة</span>
            </div>
            <div className="hero-stat">
              <strong>+15</strong>
              <span>سنة خبرة في السوق</span>
            </div>
          </div>
        </div>

        <div className="hero-art" aria-hidden>
          <div className="hero-art-badge">
            <ShieldIcon size={22} />
            <div>
              <strong>ضمان فحص شامل</strong>
              <span>لكل سيارة معروضة</span>
            </div>
          </div>
          <div className="hero-art-car">
            <CarIcon size={150} strokeWidth={0.9} />
          </div>
          <div className="hero-art-road" />
        </div>
      </div>
    </section>
  );
}
