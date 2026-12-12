import { NextResponse, type NextRequest } from 'next/server';
import { getAdminSession } from '@/lib/auth';
import { createCar, listCars } from '@/lib/db';
import { parseCarInput } from '@/lib/validate';

export async function GET() {
  return NextResponse.json({ cars: await listCars(false) });
}

export async function POST(request: NextRequest) {
  if (!(await getAdminSession())) {
    return NextResponse.json({ error: 'غير مصرح بالدخول' }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'بيانات غير صالحة' }, { status: 400 });
  }

  const parsed = parseCarInput(body);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  const car = await createCar(parsed.value);
  return NextResponse.json({ car }, { status: 201 });
}
