import crypto from 'node:crypto';
import { cookies } from 'next/headers';
import { getSetting } from './db';

export const SESSION_COOKIE = 'ah_admin_session';
const SESSION_TTL = 1000 * 60 * 60 * 24 * 7;

interface SessionPayload {
  u: string;
  exp: number;
}

function sign(payload: string): string {
  return crypto.createHmac('sha256', getSetting('auth_secret')).update(payload).digest('base64url');
}

export function createSessionToken(username: string): string {
  const payload = Buffer.from(
    JSON.stringify({ u: username, exp: Date.now() + SESSION_TTL } satisfies SessionPayload)
  ).toString('base64url');
  return `${payload}.${sign(payload)}`;
}

export function verifySessionToken(token?: string | null): SessionPayload | null {
  if (!token) return null;
  const [payload, signature] = token.split('.');
  if (!payload || !signature) return null;

  const expected = sign(payload);
  const given = Buffer.from(signature);
  const wanted = Buffer.from(expected);
  if (given.length !== wanted.length || !crypto.timingSafeEqual(given, wanted)) return null;

  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString()) as SessionPayload;
    if (typeof data.u !== 'string' || typeof data.exp !== 'number' || data.exp < Date.now()) {
      return null;
    }
    return data;
  } catch {
    return null;
  }
}

export async function getAdminSession(): Promise<SessionPayload | null> {
  const store = await cookies();
  return verifySessionToken(store.get(SESSION_COOKIE)?.value);
}

export async function isAdmin(): Promise<boolean> {
  return (await getAdminSession()) !== null;
}
