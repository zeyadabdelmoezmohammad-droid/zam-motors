import crypto from 'node:crypto';
import { cookies } from 'next/headers';
import { getSetting } from './db';

export const SESSION_COOKIE = 'ah_admin_session';
const SESSION_TTL = 1000 * 60 * 60 * 24 * 7;

interface SessionPayload {
  u: string;
  exp: number;
}

async function sign(payload: string): Promise<string> {
  const secret = await getSetting('auth_secret');
  return crypto.createHmac('sha256', secret).update(payload).digest('base64url');
}

export async function createSessionToken(username: string): Promise<string> {
  const payload = Buffer.from(
    JSON.stringify({ u: username, exp: Date.now() + SESSION_TTL } satisfies SessionPayload)
  ).toString('base64url');
  return `${payload}.${await sign(payload)}`;
}

export async function verifySessionToken(token?: string | null): Promise<SessionPayload | null> {
  if (!token) return null;
  const [payload, signature] = token.split('.');
  if (!payload || !signature) return null;

  const expected = await sign(payload);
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
