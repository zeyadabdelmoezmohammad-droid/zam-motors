import Link from 'next/link';
import { LockIcon } from './icons';

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link href="/" className="brand" aria-label="Z@M MOTORS — سيارات مستعملة">
          <img src="/logo.png" alt="Z@M MOTORS" className="brand-logo" />
        </Link>

        <nav className="header-actions" aria-label="روابط سريعة">
          <a href="/#cars" className="header-link">
            تصفح السيارات
          </a>
          <Link href="/about" className="header-link">
            عن المعرض
          </Link>
          <Link href="/admin" className="btn btn-outline btn-sm">
            <LockIcon size={16} />
            لوحة التحكم
          </Link>
        </nav>
      </div>
    </header>
  );
}
