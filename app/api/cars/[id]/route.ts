import { NextResponse, type NextRequest } from 'next/server';
import { getAdminSession } from '@/lib/auth';
import { deleteCar, getCar, updateCar, updateCarFlags } from '@/lib/db';
import { parseCarInput } from '@/lib/validate';

type RouteContext = { params: Promise<{ id: string }> };

async function resolveId(context: RouteContext): Promise<number | null> {
  const { id } = await context.params;
  const parsed = Number(id);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
}

export async function GET(_request: NextRequest, context: RouteContext) {
  const id = await resolveId(context);
  const car = id ? await getCar(id) : null;
  if (!car) return NextResponse.json({ error: 'السيارة غير موجودة' }, { status: 404 });
  return NextResponse.json({ car });
}

export async function PUT(request: NextRequest, context: RouteContext) {
  if (!(await getAdminSession())) {
    return NextResponse.json({ error: 'غير مصرح بالدخول' }, { status: 401 });
  }

  const id = await resolveId(context);
  if (!id) return NextResponse.json({ error: 'السيارة غير موجودة' }, { status: 404 });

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

  const car = await updateCar(id, parsed.value);
  if (!car) return NextResponse.json({ error: 'السيارة غير موجودة' }, { status: 404 });
  return NextResponse.json({ car });
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  if (!(await getAdminSession())) {
    return NextResponse.json({ error: 'غير مصرح بالدخول' }, { status: 401 });
  }

  const id = await resolveId(context);
  if (!id) return NextResponse.json({ error: 'السيارة غير موجودة' }, { status: 404 });

  let body: { status?: unknown; hidden?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'بيانات غير صالحة' }, { status: 400 });
  }

  const status = body.status === 'sold' ? 'sold' : body.status === 'available' ? 'available' : undefined;
  const hidden = typeof body.hidden === 'boolean' ? body.hidden : undefined;

  const updated = await updateCarFlags(id, { status, hidden });
  if (!updated) return NextResponse.json({ error: 'السيارة غير موجودة' }, { status: 404 });
  return NextResponse.json({ car: await getCar(id) });
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  if (!(await getAdminSession())) {
    return NextResponse.json({ error: 'غير مصرح بالدخول' }, { status: 401 });
  }

  const id = await resolveId(context);
  if (!id) return NextResponse.json({ error: 'السيارة غير موجودة' }, { status: 404 });

  if (!(await deleteCar(id))) {
    return NextResponse.json({ error: 'السيارة غير موجودة' }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
