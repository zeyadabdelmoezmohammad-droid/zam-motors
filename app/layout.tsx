import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import './globals.css';

export const metadata: Metadata = {
  title: 'Z@M MOTORS | سيارات مستعملة',
  description:
    'Z@M MOTORS — تشكيلة مختارة من السيارات المستعملة بحالة ممتازة وأسعار مناسبة. تصفح، فلتر، وتواصل معنا مباشرة عبر واتساب.',
  applicationName: 'Z@M MOTORS',
  keywords: ['سيارات مستعملة', 'معرض سيارات', 'Z@M MOTORS', 'سيارات للبيع', 'الغردقة'],
};

export const viewport: Viewport = {
  themeColor: '#0b1f36',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
