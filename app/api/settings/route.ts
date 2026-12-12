import { NextResponse, type NextRequest } from 'next/server';
import { getAdminSession } from '@/lib/auth';
import { getSetting, setSetting } from '@/lib/db';
import { normalizeWhatsApp } from '@/lib/utils';

async function currentSettings() {
  return {
    whatsapp: await getSetting('whatsapp'),
    address: await getSetting('showroom_address', 'الغردقة، البحر الأحمر، مصر'),
    hours: await getSetting('showroom_hours', 'يومياً من 10 صباحاً حتى 10 مساءً'),
    mapLink: await getSetting('showroom_map', ''),
  };
}

export async function GET() {
  return NextResponse.json(await currentSettings());
}

export async function PUT(request: NextRequest) {
  if (!(await getAdminSession())) {
    return NextResponse.json({ error: 'غير مصرح بالدخول' }, { status: 401 });
  }

  let body: {
    whatsapp?: unknown;
    address?: unknown;
    hours?: unknown;
    mapLink?: unknown;
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'بيانات غير صالحة' }, { status: 400 });
  }

  const raw = typeof body.whatsapp === 'string' ? body.whatsapp : '';
  const whatsapp = normalizeWhatsApp(raw);

  if (!/^\d{10,15}$/.test(whatsapp)) {
    return NextResponse.json(
      { error: 'رقم الواتساب غير صحيح. اكتبه مع كود الدولة، مثال: 201553456382' },
      { status: 400 }
    );
  }

  const address = typeof body.address === 'string' ? body.address.trim() : '';
  const hours = typeof body.hours === 'string' ? body.hours.trim() : '';
  const mapLink = typeof body.mapLink === 'string' ? body.mapLink.trim() : '';

  if (address.length > 160 || hours.length > 160 || mapLink.length > 500) {
    return NextResponse.json({ error: 'أحد الحقول أطول من المسموح' }, { status: 400 });
  }

  await setSetting('whatsapp', whatsapp);
  await setSetting('showroom_address', address);
  await setSetting('showroom_hours', hours);
  await setSetting('showroom_map', mapLink);

  return NextResponse.json(await currentSettings());
}
