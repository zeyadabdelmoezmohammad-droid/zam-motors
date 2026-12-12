'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { CarIcon, ListIcon, LogoutIcon, PlusIcon, SettingsIcon } from '@/components/icons';

const links = [
  { href: '/admin', label: 'السيارات', icon: ListIcon },
  { href: '/admin/cars/new', label: 'إضافة سيارة', icon: PlusIcon },
  { href: '/admin/settings', label: 'الإعدادات', icon: SettingsIcon },
];

export function AdminNav({ username }: { username: string }) {
  const pathname = usePathname();
  const router = useRouter();

  const logout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.replace('/admin/login');
    router.refresh();
  };

  return (
    <header className="admin-header">
      <div className="container admin-header-inner">
        <Link href="/admin" className="brand" aria-label="Z@M MOTORS — لوحة التحكم">
          <img src="/logo.png" alt="Z@M MOTORS" className="admin-logo" />
          <span className="admin-brand-label">لوحة التحكم</span>
        </Link>

        <nav className="admin-nav" aria-label="أقسام لوحة التحكم">
          {links.map((link) => {
            const Icon = link.icon;
            const active =
              link.href === '/admin'
                ? pathname === '/admin'
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={active ? 'is-active' : ''}
                aria-label={link.label}
                title={link.label}
              >
                <Icon size={17} />
                <span>{link.label}</span>
              </Link>
            );
          })}
          <Link href="/" aria-label="عرض الموقع" title="عرض الموقع">
            <CarIcon size={17} />
            <span>عرض الموقع</span>
          </Link>
        </nav>

        <div className="admin-user">
          <span className="admin-user-chip" title={username}>
            <span className="admin-avatar">{username.slice(0, 1).toUpperCase()}</span>
            <span>{username}</span>
          </span>
          <button
            type="button"
            className="icon-btn danger"
            onClick={logout}
            title="تسجيل الخروج"
            aria-label="تسجيل الخروج"
          >
            <LogoutIcon size={17} />
          </button>
        </div>
      </div>
    </header>
  );
}
