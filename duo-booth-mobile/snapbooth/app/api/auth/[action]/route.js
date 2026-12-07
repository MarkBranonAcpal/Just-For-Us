import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/db';
import { setSession } from '@/lib/auth';
const err = (error, status = 400) => NextResponse.json({ error }, { status });
const norm = (s) => String(s || '').trim().toLowerCase();

export async function POST(req, { params }) {
  const b = await req.json().catch(() => ({}));
  const email = norm(b.email);
  switch (params.action) {
    case 'register': {
      if (!/^\S+@\S+\.\S+$/.test(email)) return err('Enter a valid email.');
      if (String(b.name || '').trim().length < 2) return err('Enter your name.');
      if (String(b.password || '').length < 6) return err('Password needs at least 6 characters.');
      if (!b.recoveryQ || !b.recoveryA) return err('Add a recovery question and answer.');
      if (await prisma.user.findUnique({ where: { email } })) return err('That email already has an account.');
      const u = await prisma.user.create({ data: {
        email, name: String(b.name).trim().slice(0, 40), passHash: await bcrypt.hash(b.password, 10),
        recoveryQ: String(b.recoveryQ).slice(0, 120), recoveryA: await bcrypt.hash(norm(b.recoveryA), 10),
      } });
      await setSession(u.id);
      return NextResponse.json({ ok: true });
    }
    case 'login': {
      const u = await prisma.user.findUnique({ where: { email } });
      if (!u || !(await bcrypt.compare(String(b.password || ''), u.passHash))) return err('Wrong email or password.', 401);
      if (u.banned) return err('This account is suspended.', 403);
      await setSession(u.id);
      return NextResponse.json({ ok: true });
    }
    case 'question': {
      const u = await prisma.user.findUnique({ where: { email } });
      return u ? NextResponse.json({ q: u.recoveryQ }) : err('No account with that email.', 404);
    }
    case 'forgot': {
      const u = await prisma.user.findUnique({ where: { email } });
      if (!u || !(await bcrypt.compare(norm(b.recoveryA), u.recoveryA))) return err('That answer is not right.', 401);
      if (String(b.password || '').length < 6) return err('Password needs at least 6 characters.');
      await prisma.user.update({ where: { id: u.id }, data: { passHash: await bcrypt.hash(b.password, 10) } });
      return NextResponse.json({ ok: true });
    }
    case 'logout':
      cookies().delete('token');
      return NextResponse.json({ ok: true });
  }
  return err('Unknown action', 404);
}
