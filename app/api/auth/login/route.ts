import { NextResponse, type NextRequest } from 'next/server';
import { createSessionToken, SESSION_COOKIE } from '@/lib/auth';
import { getSetting } from '@/lib/db';
import { verifyPassword } from '@/lib/password';

export async function POST(request: NextRequest) {
  let body: { username?: unknown; password?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'بيانات غير صالحة' }, { status: 400 });
  }

  const username = typeof body.username === 'string' ? body.username.trim() : '';
  const password = typeof body.password === 'string' ? body.password : '';
  const expectedUsername = await getSetting('admin_username');
  const passwordHash = await getSetting('admin_password_hash');

  const valid =
    username.length > 0 &&
    password.length > 0 &&
    username === expectedUsername &&
    verifyPassword(password, passwordHash);

  if (!valid) {
    await new Promise((resolve) => setTimeout(resolve, 350));
    return NextResponse.json(
      { error: 'اسم المستخدم أو كلمة المرور غير صحيحة' },
      { status: 401 }
    );
  }

  const proto =
    request.headers.get('x-forwarded-proto') ?? request.nextUrl.protocol.replace(':', '');
  const response = NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE, await createSessionToken(username), {
    httpOnly: true,
    sameSite: 'lax',
    secure: proto === 'https',
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
  });
  return response;
}
