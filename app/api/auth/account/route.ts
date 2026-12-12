import crypto from 'node:crypto';
import { NextResponse, type NextRequest } from 'next/server';
import { createSessionToken, getAdminSession, SESSION_COOKIE } from '@/lib/auth';
import { getSetting, setSetting } from '@/lib/db';
import { hashPassword, verifyPassword } from '@/lib/password';

export async function PUT(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'غير مصرح بالدخول' }, { status: 401 });
  }

  let body: { currentPassword?: unknown; username?: unknown; newPassword?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'بيانات غير صالحة' }, { status: 400 });
  }

  const currentPassword = typeof body.currentPassword === 'string' ? body.currentPassword : '';
  const username = typeof body.username === 'string' ? body.username.trim() : '';
  const newPassword = typeof body.newPassword === 'string' ? body.newPassword : '';

  if (!verifyPassword(currentPassword, await getSetting('admin_password_hash'))) {
    await new Promise((resolve) => setTimeout(resolve, 350));
    return NextResponse.json({ error: 'كلمة المرور الحالية غير صحيحة' }, { status: 400 });
  }

  if (username.length < 2 || username.length > 40) {
    return NextResponse.json(
      { error: 'اسم المستخدم يجب أن يكون بين حرفين و40 حرفًا' },
      { status: 400 }
    );
  }

  const changingPassword = newPassword.length > 0;
  if (changingPassword && newPassword.length < 6) {
    return NextResponse.json(
      { error: 'كلمة المرور الجديدة يجب ألا تقل عن 6 أحرف' },
      { status: 400 }
    );
  }

  const currentUsername = await getSetting('admin_username');
  if (!changingPassword && username === currentUsername) {
    return NextResponse.json({ error: 'لم يتم تغيير أي بيانات' }, { status: 400 });
  }

  await setSetting('admin_username', username);
  if (changingPassword) {
    await setSetting('admin_password_hash', hashPassword(newPassword));
  }
  await setSetting('auth_secret', crypto.randomBytes(32).toString('hex'));

  const proto =
    request.headers.get('x-forwarded-proto') ?? request.nextUrl.protocol.replace(':', '');
  const response = NextResponse.json({ ok: true, username });
  response.cookies.set(SESSION_COOKIE, await createSessionToken(username), {
    httpOnly: true,
    sameSite: 'lax',
    secure: proto === 'https',
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
  });
  return response;
}
