import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/db';
import { getUser } from '@/lib/auth';
export async function POST(req) {
  const me = await getUser();
  if (!me || me.role !== 'ADMIN') return NextResponse.json({ error: 'Admins only.' }, { status: 403 });
  const { action, id, password } = await req.json().catch(() => ({}));
  if (id === me.id && ['ban', 'delete-user', 'demote'].includes(action)) return NextResponse.json({ error: "You can't do that to yourself." }, { status: 400 });
  const u = (data) => prisma.user.update({ where: { id }, data });
  if (action === 'ban') await u({ banned: true });
  else if (action === 'unban') await u({ banned: false });
  else if (action === 'promote') await u({ role: 'ADMIN' });
  else if (action === 'demote') await u({ role: 'USER' });
  else if (action === 'reset' && String(password || '').length >= 6) await u({ passHash: await bcrypt.hash(password, 10) });
  else if (action === 'delete-user') await prisma.user.delete({ where: { id } });
  else if (action === 'delete-session') await prisma.session.delete({ where: { id } });
  else return NextResponse.json({ error: 'Bad request.' }, { status: 400 });
  return NextResponse.json({ ok: true });
}
