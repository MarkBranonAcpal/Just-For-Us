import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { prisma } from './db';
const key = () => new TextEncoder().encode(process.env.AUTH_SECRET || 'dev-secret-change-me');
export async function setSession(uid) {
  const t = await new SignJWT({ uid }).setProtectedHeader({ alg: 'HS256' }).setExpirationTime('30d').sign(key());
  cookies().set('token', t, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: 2592000 });
}
export async function getUser() {
  const t = cookies().get('token')?.value;
  if (!t) return null;
  try {
    const { payload } = await jwtVerify(t, key());
    const u = await prisma.user.findUnique({ where: { id: payload.uid } });
    return u && !u.banned ? u : null;
  } catch { return null; }
}
