import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getUser } from '@/lib/auth';
import { clean } from '@/lib/frames';
export const validShots = (s) => Array.isArray(s) && s.length === 4 && s.every((x) => typeof x === 'string' && x.startsWith('data:image/jpeg;base64,') && x.length < 400000);
export async function POST(req) {
  const u = await getUser();
  if (!u) return NextResponse.json({ error: 'Log in first.' }, { status: 401 });
  const b = await req.json().catch(() => ({}));
  if (!validShots(b.shots)) return NextResponse.json({ error: 'Need 4 photos.' }, { status: 400 });
  const alphabet = 'abcdefghjkmnpqrstuvwxyz23456789';
  const code = Array.from({ length: 7 }, () => alphabet[Math.floor(Math.random() * alphabet.length)]).join('');
  await prisma.session.create({ data: { code, creatorId: u.id, config: clean(b.config), shots: b.shots.map((data) => ({ by: 'a', data })) } });
  return NextResponse.json({ code });
}
